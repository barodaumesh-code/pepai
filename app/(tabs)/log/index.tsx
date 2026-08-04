import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { useState, useCallback } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { useRealtimeSync } from '../../../src/hooks/useRealtimeSync';
import { listDoseLogs } from '../../../src/services/schedule';
import { listProtocols, logProtocolDoses } from '../../../src/services/protocol';
import { DoseLogWithCompound } from '../../../src/types/schedule';
import { ProtocolWithCompounds } from '../../../src/types/protocol';
import { siteLabel } from '../../../src/constants/injectionSites';

const CADENCE_LABEL: Record<string, string> = {
  daily: 'Every day',
  every_other_day: 'Every other day',
  custom_days: 'Custom interval',
};

export default function LogHome() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [logs, setLogs] = useState<DoseLogWithCompound[]>([]);
  const [protocols, setProtocols] = useState<ProtocolWithCompounds[]>([]);
  const [loggingProtocolId, setLoggingProtocolId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    const [logData, protocolData] = await Promise.all([
      listDoseLogs(user.id),
      listProtocols(user.id),
    ]);
    setLogs(logData);
    setProtocols(protocolData);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  // Live cross-device sync — a dose logged or protocol created on the
  // web app (or another device) shows up here immediately.
  useRealtimeSync('dose_logs', user?.id, load);
  useRealtimeSync('protocols', user?.id, load);

  async function handleLogProtocol(protocol: ProtocolWithCompounds) {
    if (!user) return;
    setLoggingProtocolId(protocol.id);
    try {
      const count = await logProtocolDoses(user.id, protocol);
      if (count === 0) {
        Alert.alert(
          'No vials on hand',
          "None of this stack's compounds have a vial in your inventory yet — add one first."
        );
      } else {
        Alert.alert('Logged', `Logged ${count} of ${protocol.compounds.length} dose(s) in "${protocol.name}".`);
        load();
      }
    } catch (err: any) {
      Alert.alert('Failed to log', err.message ?? 'Something went wrong');
    } finally {
      setLoggingProtocolId(null);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={logs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 110, gap: 10 }}
        ListHeaderComponent={
          <View style={{ paddingHorizontal: 16, gap: 12 }}>
            <Text style={[styles.pageTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
              Log
            </Text>

            <View style={styles.actionsRow}>
              <Pressable
                style={[styles.actionButton, { backgroundColor: theme.colors.ink }]}
                onPress={() => router.push('/(tabs)/log/log-dose')}
              >
                <Feather name="plus" size={14} color="#fff" />
                <Text style={[styles.actionText, { fontFamily: theme.fonts.bold }]}>Log a Dose</Text>
              </Pressable>
              <Pressable
                style={[styles.actionButton, { backgroundColor: '#fff' }, theme.shadow]}
                onPress={() => router.push('/(tabs)/log/schedules')}
              >
                <Feather name="bell" size={14} color={theme.colors.ink} />
                <Text style={[styles.actionText, { color: theme.colors.ink, fontFamily: theme.fonts.bold }]}>
                  Schedules
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold }]}>
              PROTOCOLS
            </Text>

            {protocols.length === 0 ? (
              <Text style={{ color: theme.colors.textMuted, fontSize: 12.5, fontFamily: theme.fonts.semibold }}>
                No stacks yet — group a few compounds into one reminder.
              </Text>
            ) : (
              protocols.map((p) => (
                <View key={p.id} style={[styles.protocolCard, theme.shadow]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 14 }}>
                      {p.name}
                    </Text>
                    <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.bold, marginTop: 2 }}>
                      {CADENCE_LABEL[p.cadence] ?? p.cadence} · {p.time_of_day?.slice(0, 5)}
                    </Text>
                    <Text style={{ color: theme.colors.textMuted, fontSize: 11, marginTop: 2, fontFamily: theme.fonts.semibold }}>
                      {p.compounds.map((c) => c.name).join(', ') || 'No compounds linked'}
                    </Text>
                  </View>
                  <Pressable
                    style={[styles.logStackBtn, { backgroundColor: theme.colors.primary }]}
                    onPress={() => handleLogProtocol(p)}
                    disabled={loggingProtocolId === p.id}
                  >
                    <Text style={{ color: '#093225', fontFamily: theme.fonts.extrabold, fontSize: 11.5 }}>
                      {loggingProtocolId === p.id ? '...' : 'Log Stack'}
                    </Text>
                  </Pressable>
                </View>
              ))
            )}

            <Pressable
              style={[styles.addProtocolBtn, theme.shadow]}
              onPress={() => router.push('/(tabs)/log/create-protocol')}
            >
              <Feather name="plus" size={13} color={theme.colors.ink} />
              <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, fontSize: 12.5 }}>
                Add Protocol
              </Text>
            </Pressable>

            <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold, marginTop: 8 }]}>
              DOSE HISTORY
            </Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={{ color: theme.colors.textMuted, textAlign: 'center', marginTop: 20, fontFamily: theme.fonts.semibold }}>
            No doses logged yet.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, theme.shadow, { marginHorizontal: 16 }]}>
            <View style={[styles.cardIcon, { backgroundColor: '#EAF7F1' }]}>
              <Feather name="droplet" size={16} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.compoundName, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
                {item.compound?.name}
              </Text>
              <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.bold, marginTop: 2 }}>
                {item.amount ?? '—'} {item.unit ?? ''}
                {item.injection_site ? ` · ${siteLabel(item.injection_site).toUpperCase()}` : ''}
              </Text>
              <Text style={{ color: theme.colors.textMuted, fontSize: 10.5, marginTop: 1, fontFamily: theme.fonts.semibold }}>
                {new Date(item.logged_at).toLocaleString()}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  pageTitle: { fontSize: 19, paddingTop: 16 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 13,
    borderRadius: 16,
  },
  actionText: { color: '#fff', fontSize: 12.5 },
  sectionLabel: { fontSize: 10.5, letterSpacing: 0.6 },
  protocolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
  },
  logStackBtn: { paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14 },
  addProtocolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 12,
  },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', padding: 13, borderRadius: 16 },
  cardIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  compoundName: { fontSize: 13.5 },
});
