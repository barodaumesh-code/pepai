import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { getProfile, updateProfile } from '../../../src/services/profile';

export default function Personalization() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');
  const [doseUnit, setDoseUnit] = useState<'mg' | 'mcg'>('mg');

  useEffect(() => {
    if (!user) return;
    getProfile(user.id).then((p) => {
      if (p?.default_weight_unit) setWeightUnit(p.default_weight_unit as 'kg' | 'lb');
      if (p?.default_dose_unit) setDoseUnit(p.default_dose_unit as 'mg' | 'mcg');
    });
  }, [user]);

  async function handleSetWeightUnit(u: 'kg' | 'lb') {
    setWeightUnit(u);
    if (user) await updateProfile(user.id, { default_weight_unit: u }).catch(() => {});
  }

  async function handleSetDoseUnit(u: 'mg' | 'mcg') {
    setDoseUnit(u);
    if (user) await updateProfile(user.id, { default_dose_unit: u }).catch(() => {});
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()}>
          <Feather name="chevron-left" size={20} color={theme.colors.ink} />
        </Pressable>
        <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 16 }}>
          Personalization
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.bold, marginTop: 16 }}>
        DEFAULT WEIGHT UNIT
      </Text>
      <View style={styles.row}>
        {(['kg', 'lb'] as const).map((u) => (
          <Pressable
            key={u}
            onPress={() => handleSetWeightUnit(u)}
            style={[styles.toggle, weightUnit === u ? { backgroundColor: theme.colors.ink } : { backgroundColor: '#fff' }, theme.shadow]}
          >
            <Text style={{ color: weightUnit === u ? '#fff' : theme.colors.ink, fontFamily: theme.fonts.bold }}>{u}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.bold, marginTop: 20 }}>
        DEFAULT DOSE UNIT
      </Text>
      <View style={styles.row}>
        {(['mg', 'mcg'] as const).map((u) => (
          <Pressable
            key={u}
            onPress={() => handleSetDoseUnit(u)}
            style={[styles.toggle, doseUnit === u ? { backgroundColor: theme.colors.ink } : { backgroundColor: '#fff' }, theme.shadow]}
          >
            <Text style={{ color: doseUnit === u ? '#fff' : theme.colors.ink, fontFamily: theme.fonts.bold }}>{u}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={{ color: theme.colors.textMuted, fontSize: 11.5, fontFamily: theme.fonts.semibold, marginTop: 10 }}>
        This sets your default — you can still pick a different unit on any individual entry.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 20 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', gap: 8, marginTop: 8 },
  toggle: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12 },
});
