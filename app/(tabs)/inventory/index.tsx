import { View, Text, StyleSheet, FlatList, Pressable, RefreshControl } from 'react-native';
import { useEffect, useState, useCallback } from 'react';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { useRealtimeSync } from '../../../src/hooks/useRealtimeSync';
import { listVialsWithCompound } from '../../../src/services/inventory';
import { VialWithCompound } from '../../../src/types/inventory';
import { VialIcon } from '../../../src/components/VialIcon';

const LOW_STOCK_THRESHOLD = 2; // doses remaining before we flag it

export default function Inventory() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [vials, setVials] = useState<VialWithCompound[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const data = await listVialsWithCompound(user.id);
    setVials(data);
  }, [user]);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  // Live cross-device sync: if a vial or compound changes on another
  // device/platform (e.g. logged a dose on web, decrementing quantity),
  // this screen updates immediately without needing to reload.
  useRealtimeSync('vials', user?.id, load);
  useRealtimeSync('compounds', user?.id, load);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.headerRow}>
        <Text
          style={[
            styles.pageTitle,
            { color: theme.colors.ink, fontFamily: theme.fonts.extrabold },
          ]}
        >
          Inventory
        </Text>
        {vials.length > 1 && (
          <Pressable
            style={[styles.arrangeBtn, theme.shadow]}
            onPress={() => router.push('/(tabs)/inventory/arrange')}
          >
            <Feather name="sliders" size={13} color={theme.colors.ink} />
            <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, fontSize: 12 }}>
              Arrange
            </Text>
          </Pressable>
        )}
      </View>

      <FlatList
        data={vials}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 110, gap: 12 }}
        ListEmptyComponent={
          !loading ? (
            <Text style={{ color: theme.colors.textMuted, textAlign: 'center', marginTop: 40 }}>
              No vials yet. Add a compound to get started.
            </Text>
          ) : null
        }
        renderItem={({ item }) => {
          const isLow =
            item.quantity_remaining !== null && item.quantity_remaining <= LOW_STOCK_THRESHOLD;
          return (
            <Pressable
              style={[styles.card, { backgroundColor: theme.colors.card }, theme.shadow]}
              onPress={() => router.push(`/(tabs)/inventory/${item.id}`)}
            >
              <View style={styles.iconWrap}>
                <VialIcon size={26} liquidColor={isLow ? theme.colors.danger : theme.colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.compoundName,
                    { color: theme.colors.ink, fontFamily: theme.fonts.bold },
                  ]}
                >
                  {item.compound?.name}
                </Text>
                <Text
                  style={{ color: theme.colors.textMuted, fontSize: 10.5, fontFamily: theme.fonts.bold, marginTop: 2, letterSpacing: 0.3 }}
                >
                  {item.concentration_value ?? '—'} {item.concentration_unit ?? ''} ·{' '}
                  {item.quantity_remaining ?? '—'} REMAINING
                </Text>
              </View>
              <View
                style={[
                  styles.badge,
                  isLow ? { backgroundColor: '#FDEFD6' } : { backgroundColor: '#E4F7EE' },
                ]}
              >
                <Text
                  style={{
                    fontSize: 9,
                    fontFamily: theme.fonts.extrabold,
                    color: isLow ? '#B4790B' : '#1B8F63',
                  }}
                >
                  {isLow ? 'LOW' : 'STOCKED'}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />

      <Pressable
        style={[styles.fab, { backgroundColor: theme.colors.ink }]}
        onPress={() => router.push('/(tabs)/inventory/add-compound')}
      >
        <Feather name="plus" size={16} color="#fff" />
        <Text style={[styles.fabText, { fontFamily: theme.fonts.bold }]}>Add Compound</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  pageTitle: { fontSize: 19 },
  arrangeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
  },
  iconWrap: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compoundName: { fontSize: 15 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    left: 20,
    paddingVertical: 15,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 6,
  },
  fabText: { color: '#fff', fontSize: 14 },
});
