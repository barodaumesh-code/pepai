import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { listWeightEntries, listSymptomLogs } from '../../../src/services/progress';
import { exportAndShareReport, exportAndShareCsv } from '../../../src/services/reportExport';
import { requirePro } from '../../../src/services/gating';
import { WeightEntry, SymptomLog } from '../../../src/types/progress';

const SYMPTOM_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  fatigue: 'moon',
  tired: 'moon',
  nausea: 'activity',
  headache: 'activity',
};

function iconForSymptom(symptom: string): keyof typeof Feather.glyphMap {
  const key = Object.keys(SYMPTOM_ICONS).find((k) => symptom.toLowerCase().includes(k));
  return key ? SYMPTOM_ICONS[key] : 'activity';
}

export default function ProgressHome() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [symptoms, setSymptoms] = useState<SymptomLog[]>([]);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const [w, s] = await Promise.all([listWeightEntries(user.id), listSymptomLogs(user.id)]);
    setWeights(w);
    setSymptoms(s.slice(0, 5));
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleExport() {
    if (!user) return;
    if (!requirePro('PDF export')) return;
    setExporting(true);
    try {
      await exportAndShareReport(user.id, 30);
    } catch (err: any) {
      Alert.alert('Export failed', err.message ?? 'Something went wrong');
    } finally {
      setExporting(false);
    }
  }

  async function handleExportCsv() {
    if (!user) return;
    if (!requirePro('CSV export')) return;
    setExporting(true);
    try {
      await exportAndShareCsv(user.id, 30);
    } catch (err: any) {
      Alert.alert('Export failed', err.message ?? 'Something went wrong');
    } finally {
      setExporting(false);
    }
  }

  // Last 8 entries for the bar chart, normalized to the min/max in that window
  const recentWeights = weights.slice(-8);
  const values = recentWeights.map((w) => w.weight_value);
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const range = max - min || 1;

  const delta =
    recentWeights.length >= 2
      ? recentWeights[recentWeights.length - 1].weight_value - recentWeights[0].weight_value
      : null;

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.pageTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Progress
      </Text>

      <View style={[styles.chartCard, theme.shadow]}>
        <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold }]}>
          WEIGHT · LAST {recentWeights.length || 0} ENTRIES
        </Text>

        {recentWeights.length >= 2 ? (
          <>
            <View style={styles.chartArea}>
              {recentWeights.map((w, i) => {
                const heightPct = 25 + ((w.weight_value - min) / range) * 75;
                return (
                  <View key={w.id} style={styles.chartBarWrap}>
                    <View
                      style={[
                        styles.chartBar,
                        { height: `${heightPct}%`, backgroundColor: theme.colors.primary },
                      ]}
                    />
                  </View>
                );
              })}
            </View>
            <Text
              style={[
                styles.deltaValue,
                { color: theme.colors.primaryDeep, fontFamily: theme.fonts.extrabold },
              ]}
            >
              {delta !== null ? `${delta > 0 ? '+' : ''}${delta.toFixed(1)}${recentWeights[0].weight_unit}` : '—'}
            </Text>
            <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.semibold }}>
              Since {new Date(recentWeights[0].recorded_at).toLocaleDateString()}
            </Text>
          </>
        ) : (
          <Pressable onPress={() => router.push('/(tabs)/progress/log-weight')}>
            <Text style={{ color: theme.colors.textMuted, paddingVertical: 20, textAlign: 'center' }}>
              Log at least 2 weight entries to see a trend.
            </Text>
          </Pressable>
        )}
      </View>

      <View style={styles.actionsRow}>
        <Pressable
          style={[styles.actionPill, { backgroundColor: theme.colors.ink }]}
          onPress={() => router.push('/(tabs)/progress/log-weight')}
        >
          <Feather name="plus" size={13} color="#fff" />
          <Text style={[styles.actionPillText, { fontFamily: theme.fonts.bold }]}>Weight</Text>
        </Pressable>
        <Pressable
          style={[styles.actionPill, { backgroundColor: '#fff' }, theme.shadow]}
          onPress={() => router.push('/(tabs)/progress/log-symptom')}
        >
          <Feather name="plus" size={13} color={theme.colors.ink} />
          <Text style={[styles.actionPillText, { color: theme.colors.ink, fontFamily: theme.fonts.bold }]}>
            Symptom
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={[styles.wideCard, theme.shadow]}
        onPress={() => {
          if (requirePro('Sleep tracking & Health sync')) {
            router.push('/(tabs)/progress/sleep');
          }
        }}
      >
        <View style={[styles.listIcon, { backgroundColor: '#EAF7F1' }]}>
          <Feather name="moon" size={17} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.listTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
            Sleep Tracking
          </Text>
          <Text style={[styles.listSub, { color: theme.colors.textMuted }]}>
            MANUAL LOG + APPLE HEALTH SYNC
          </Text>
        </View>
        <Feather name="lock" size={13} color={theme.colors.textMuted} />
      </Pressable>

      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold, marginTop: 8 }]}>
        FITNESS & BODY
      </Text>

      <Pressable style={[styles.wideCard, theme.shadow]} onPress={() => router.push('/(tabs)/progress/nutrition')}>
        <View style={[styles.listIcon, { backgroundColor: '#FDEFD6' }]}>
          <Feather name="coffee" size={17} color="#B4790B" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.listTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>Nutrition</Text>
          <Text style={[styles.listSub, { color: theme.colors.textMuted }]}>PROTEIN · CALORIES · WATER</Text>
        </View>
        <Feather name="chevron-right" size={15} color={theme.colors.textMuted} />
      </Pressable>

      <Pressable style={[styles.wideCard, theme.shadow]} onPress={() => router.push('/(tabs)/progress/workout')}>
        <View style={[styles.listIcon, { backgroundColor: '#EAF7F1' }]}>
          <Feather name="activity" size={17} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.listTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>Workout Tracker</Text>
          <Text style={[styles.listSub, { color: theme.colors.textMuted }]}>MUSCLE GROUP ROTATION</Text>
        </View>
        <Feather name="chevron-right" size={15} color={theme.colors.textMuted} />
      </Pressable>

      <Pressable style={[styles.wideCard, theme.shadow]} onPress={() => router.push('/(tabs)/progress/photos')}>
        <View style={[styles.listIcon, { backgroundColor: '#EAF7F1' }]}>
          <Feather name="camera" size={17} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.listTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>Progress Photos</Text>
          <Text style={[styles.listSub, { color: theme.colors.textMuted }]}>PRIVATE TO YOUR ACCOUNT</Text>
        </View>
        <Feather name="chevron-right" size={15} color={theme.colors.textMuted} />
      </Pressable>

      <Pressable style={[styles.wideCard, theme.shadow]} onPress={() => router.push('/(tabs)/progress/log-symptom')}>
        <View style={[styles.listIcon, { backgroundColor: '#FDEFD6' }]}>
          <Feather name="alert-circle" size={17} color="#B4790B" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.listTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>Side Effects</Text>
          <Text style={[styles.listSub, { color: theme.colors.textMuted }]}>SAME AS SYMPTOM LOG, BELOW</Text>
        </View>
        <Feather name="chevron-right" size={15} color={theme.colors.textMuted} />
      </Pressable>

      <Pressable style={[styles.wideCard, theme.shadow]} onPress={handleExport} disabled={exporting}>
        <View style={[styles.listIcon, { backgroundColor: '#FDEFD6' }]}>
          <Feather name="file-text" size={17} color="#B4790B" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.listTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
            {exporting ? 'Preparing report...' : 'Export Report (PDF)'}
          </Text>
          <Text style={[styles.listSub, { color: theme.colors.textMuted }]}>
            LAST 30 DAYS · FOR YOUR RECORDS OR A PROVIDER
          </Text>
        </View>
        <Feather name="lock" size={13} color={theme.colors.textMuted} />
      </Pressable>

      <Pressable style={[styles.wideCard, theme.shadow]} onPress={handleExportCsv} disabled={exporting}>
        <View style={[styles.listIcon, { backgroundColor: '#EAF7F1' }]}>
          <Feather name="grid" size={17} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.listTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
            {exporting ? 'Preparing export...' : 'Export CSV (Spreadsheet)'}
          </Text>
          <Text style={[styles.listSub, { color: theme.colors.textMuted }]}>
            LAST 30 DAYS · OPENS IN EXCEL, NUMBERS, SHEETS
          </Text>
        </View>
        <Feather name="lock" size={13} color={theme.colors.textMuted} />
      </Pressable>

      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold }]}>
        RECENT SYMPTOMS
      </Text>
      {symptoms.length === 0 ? (
        <Text style={{ color: theme.colors.textMuted, fontSize: 13 }}>No symptoms logged.</Text>
      ) : (
        symptoms.map((s) => (
          <View key={s.id} style={[styles.listCard, theme.shadow]}>
            <View style={[styles.listIcon, { backgroundColor: '#EAF7F1' }]}>
              <Feather name={iconForSymptom(s.symptom)} size={17} color={theme.colors.primary} />
            </View>
            <View>
              <Text style={[styles.listTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
                {s.symptom}
              </Text>
              <Text style={[styles.listSub, { color: theme.colors.textMuted }]}>
                SEVERITY {s.severity}/5 · {new Date(s.recorded_at).toLocaleDateString().toUpperCase()}
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 110, gap: 12 },
  pageTitle: { fontSize: 19 },
  chartCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16 },
  sectionLabel: { fontSize: 10.5, letterSpacing: 0.7, marginTop: 4 },
  chartArea: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 90, marginTop: 10 },
  chartBarWrap: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  chartBar: { width: '100%', borderRadius: 5 },
  deltaValue: { fontSize: 16, marginTop: 10 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  actionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 18,
  },
  actionPillText: { color: '#fff', fontSize: 12.5 },
  wideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 12,
  },
  listIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  listTitle: { fontSize: 13 },
  listSub: { fontSize: 10.5, fontWeight: '700', marginTop: 2, letterSpacing: 0.3 },
});
