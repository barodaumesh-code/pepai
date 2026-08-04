import { View, Text, TextInput, StyleSheet, Pressable, Alert, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import Svg, { Defs, RadialGradient, Stop, Rect, Ellipse, Circle } from 'react-native-svg';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { listVialsWithCompound } from '../../../src/services/inventory';
import { logDose, listDoseLogs } from '../../../src/services/schedule';
import {
  getSiteRotationHistory,
  suggestNextSite,
  SiteRotationInfo,
} from '../../../src/services/injectionSites';
import { VialWithCompound } from '../../../src/types/inventory';
import { InjectionSiteKey, INJECTION_SITES, siteLabel } from '../../../src/constants/injectionSites';

const SITE_POSITIONS: Record<InjectionSiteKey, { x: number; y: number }> = {
  arm_left: { x: 30, y: 90 },
  arm_right: { x: 110, y: 90 },
  abdomen_left: { x: 55, y: 140 },
  abdomen_right: { x: 85, y: 140 },
  glute_left: { x: 52, y: 175 },
  glute_right: { x: 88, y: 175 },
  thigh_left: { x: 52, y: 220 },
  thigh_right: { x: 88, y: 220 },
};

function computeStreak(logDates: string[]): number {
  const daySet = new Set(logDates.map((d) => new Date(d).toDateString()));
  let streak = 0;
  const cursor = new Date();
  while (daySet.has(cursor.toDateString())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function computeWeekAdherence(logDates: string[]): number {
  const daySet = new Set(logDates.map((d) => new Date(d).toDateString()));
  let hits = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    if (daySet.has(d.toDateString())) hits += 1;
  }
  return Math.round((hits / 7) * 100);
}

export default function LogDose() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [vials, setVials] = useState<VialWithCompound[]>([]);
  const [selectedVial, setSelectedVial] = useState<VialWithCompound | null>(null);
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const [siteHistory, setSiteHistory] = useState<SiteRotationInfo[]>([]);
  const [suggestedSite, setSuggestedSite] = useState<InjectionSiteKey | null>(null);
  const [selectedSite, setSelectedSite] = useState<InjectionSiteKey | null>(null);

  const [streak, setStreak] = useState(0);
  const [adherence, setAdherence] = useState(0);

  useEffect(() => {
    if (!user) return;
    listVialsWithCompound(user.id).then(setVials);
    listDoseLogs(user.id).then((logs) => {
      const dates = logs.map((l) => l.logged_at);
      setStreak(computeStreak(dates));
      setAdherence(computeWeekAdherence(dates));
    });
  }, [user]);

  useEffect(() => {
    if (!user || !selectedVial) return;
    getSiteRotationHistory(user.id, selectedVial.compound_id).then((history) => {
      setSiteHistory(history);
      const suggestion = suggestNextSite(history);
      setSuggestedSite(suggestion);
      setSelectedSite(suggestion);
    });
  }, [user, selectedVial]);

  async function handleLog() {
    if (!user || !selectedVial) {
      Alert.alert('Pick a vial', 'Select which vial this dose is coming from.');
      return;
    }
    setSaving(true);
    try {
      await logDose(user.id, {
        compound_id: selectedVial.compound_id,
        vial_id: selectedVial.id,
        amount: amount ? Number(amount) : undefined,
        unit: selectedVial.concentration_unit ?? undefined,
        injection_site: selectedSite ?? undefined,
        currentVialQuantity: selectedVial.quantity_remaining ?? undefined,
      });
      router.replace('/(tabs)/log');
    } catch (err: any) {
      Alert.alert('Failed to log dose', err.message ?? 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  function colorForSite(site: InjectionSiteKey): string {
    if (selectedSite === site) return '#5BD8AC';
    if (suggestedSite === site) return '#5BD8AC';
    return '#242a32';
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0D0F13' }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Dark nav-style hero, matching wireframe screen 04 exactly */}
        <View style={styles.navHero}>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <RadialGradient id="mint" cx="30%" cy="0%" r="55%">
                <Stop offset="0%" stopColor="#5BD8AC" stopOpacity={0.35} />
                <Stop offset="100%" stopColor="#5BD8AC" stopOpacity={0} />
              </RadialGradient>
              <RadialGradient id="mustard" cx="90%" cy="30%" r="55%">
                <Stop offset="0%" stopColor="#F0C247" stopOpacity={0.2} />
                <Stop offset="100%" stopColor="#F0C247" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="#0D0F13" />
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#mint)" />
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#mustard)" />
          </Svg>

          <View style={styles.readoutRow}>
            <View style={styles.readoutGlass}>
              <Text style={[styles.readoutValue, { fontFamily: theme.fonts.extrabold }]}>{streak}</Text>
              <Text style={styles.readoutLabel}>DAY STREAK</Text>
            </View>
            <View style={styles.readoutGlass}>
              <Text style={[styles.readoutValue, { fontFamily: theme.fonts.extrabold }]}>{adherence}%</Text>
              <Text style={styles.readoutLabel}>THIS WEEK</Text>
            </View>
          </View>

          {suggestedSite && (
            <View style={styles.alertBanner}>
              <View style={styles.alertDot} />
              <Text style={[styles.alertText, { fontFamily: theme.fonts.bold }]}>
                Suggested site{'\n'}{siteLabel(suggestedSite)}, based on rotation history
              </Text>
              <Feather name="chevron-down" size={14} color="#08281F" />
            </View>
          )}
        </View>

        <View style={styles.screenPad}>
          <Text style={[styles.sectionTitle, { fontFamily: theme.fonts.extrabold }]}>Which vial?</Text>
          {vials.map((v) => (
            <Pressable
              key={v.id}
              style={[
                styles.vialGlassCard,
                selectedVial?.id === v.id && styles.vialGlassCardActive,
              ]}
              onPress={() => setSelectedVial(v)}
            >
              <Text style={[styles.vialName, { fontFamily: theme.fonts.bold }]}>
                {v.compound?.name}
              </Text>
              <Text style={styles.vialSub}>
                {v.quantity_remaining ?? '—'} {v.concentration_unit ?? ''} remaining
              </Text>
            </Pressable>
          ))}

          <TextInput
            placeholder="Amount for this dose"
            placeholderTextColor="rgba(255,255,255,0.4)"
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
            style={styles.input}
          />

          {selectedVial && (
            <>
              <Text style={[styles.sectionTitle, { fontFamily: theme.fonts.extrabold }]}>Choose site</Text>

              <View style={styles.bodymapWrap}>
                <View style={styles.bodymapGlow} />
                <Svg width={140} height={230} viewBox="0 0 140 260">
                  <Ellipse cx="70" cy="24" rx="18" ry="21" fill="#20252d" opacity={0.8} />
                  <Ellipse cx="70" cy="120" rx="36" ry="70" fill="#20252d" opacity={0.8} />
                  <Ellipse cx="30" cy="112" rx="11" ry="42" fill="#20252d" opacity={0.8} />
                  <Ellipse cx="110" cy="112" rx="11" ry="42" fill="#20252d" opacity={0.8} />
                  <Ellipse cx="52" cy="220" rx="13" ry="42" fill="#20252d" opacity={0.8} />
                  <Ellipse cx="88" cy="220" rx="13" ry="42" fill="#20252d" opacity={0.8} />

                  {INJECTION_SITES.map(({ key }) => {
                    const pos = SITE_POSITIONS[key];
                    return (
                      <Circle
                        key={key}
                        cx={pos.x}
                        cy={pos.y}
                        r={10}
                        fill={colorForSite(key)}
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth={selectedSite === key ? 2 : 1}
                      />
                    );
                  })}
                </Svg>

                {/* Invisible tap targets over the SVG dots */}
                <View style={StyleSheet.absoluteFill}>
                  {INJECTION_SITES.map(({ key, label }) => {
                    const pos = SITE_POSITIONS[key];
                    return (
                      <Pressable
                        key={key}
                        onPress={() => setSelectedSite(key)}
                        hitSlop={10}
                        accessibilityLabel={label}
                        style={{
                          position: 'absolute',
                          left: pos.x - 15,
                          top: pos.y + 5,
                          width: 30,
                          height: 30,
                        }}
                      />
                    );
                  })}
                </View>
              </View>

              <View style={styles.legendRowWrap}>
                <View style={styles.legendRow}>
                  <View style={[styles.legendDot, { backgroundColor: '#5BD8AC' }]} />
                  <Text style={styles.legendText}>Suggested</Text>
                </View>
              </View>

              <Pressable
                style={[styles.btnPrimaryMint, saving && { opacity: 0.6 }]}
                onPress={handleLog}
                disabled={saving}
              >
                <Text style={[styles.btnPrimaryText, { fontFamily: theme.fonts.extrabold }]}>
                  {saving ? 'Logging...' : `Log Dose · ${siteLabel(selectedSite)}`}
                </Text>
              </Pressable>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  navHero: {
    height: 230,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 18,
  },
  readoutRow: { flexDirection: 'row', gap: 10, zIndex: 2 },
  readoutGlass: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 16,
    padding: 12,
  },
  readoutValue: { fontSize: 19, color: '#fff', lineHeight: 22 },
  readoutLabel: { fontSize: 9.5, color: 'rgba(255,255,255,0.6)', marginTop: 6, fontWeight: '700', letterSpacing: 0.5 },
  alertBanner: {
    marginTop: 10,
    backgroundColor: '#5BD8AC',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    zIndex: 2,
  },
  alertDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#08281F' },
  alertText: { fontSize: 11.5, color: '#08281F', flex: 1, lineHeight: 16 },
  screenPad: { padding: 16, gap: 12 },
  sectionTitle: { fontSize: 15, color: '#fff', marginTop: 6 },
  vialGlassCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    padding: 14,
  },
  vialGlassCardActive: { borderColor: '#5BD8AC', borderWidth: 2 },
  vialName: { color: '#fff', fontSize: 14 },
  vialSub: { color: 'rgba(255,255,255,0.5)', fontSize: 11.5, marginTop: 2 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    padding: 14,
    color: '#fff',
    fontSize: 14,
  },
  bodymapWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  bodymapGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(91,216,172,0.12)',
  },
  legendRowWrap: { flexDirection: 'row', justifyContent: 'center' },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: '700' },
  btnPrimaryMint: {
    backgroundColor: '#5BD8AC',
    borderRadius: 20,
    padding: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  btnPrimaryText: { color: '#093225', fontSize: 13 },
});
