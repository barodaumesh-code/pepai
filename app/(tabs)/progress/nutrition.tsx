import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import {
  getTodayNutrition,
  adjustProtein,
  adjustCalories,
  adjustWater,
  NutritionDaily,
} from '../../../src/services/nutrition';

const PROTEIN_GOAL = 120;
const CALORIE_GOAL = 2000;
const WATER_GOAL = 100;

export default function Nutrition() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [data, setData] = useState<NutritionDaily | null>(null);

  const load = useCallback(() => {
    if (!user) return;
    getTodayNutrition(user.id).then(setData);
  }, [user]);

  useFocusEffect(load);

  async function handleAdjust(fn: (userId: string, delta: number) => Promise<NutritionDaily>, delta: number) {
    if (!user) return;
    try {
      const updated = await fn(user.id, delta);
      setData(updated);
    } catch (err: any) {
      Alert.alert('Failed to update', err.message ?? 'Something went wrong');
    }
  }

  if (!data) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.textMuted }}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>Nutrition</Text>
      <Text style={{ color: theme.colors.textMuted, fontSize: 12, fontFamily: theme.fonts.semibold, marginTop: -6 }}>
        Today · resets each day
      </Text>

      <View style={styles.grid}>
        <View style={[styles.card, theme.shadow]}>
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 13 }}>Protein</Text>
          <Text style={{ color: theme.colors.primaryDeep, fontFamily: theme.fonts.extrabold, fontSize: 26, marginTop: 8 }}>
            {data.protein_g}
            <Text style={{ fontSize: 13, color: theme.colors.textMuted }}> /{PROTEIN_GOAL}g</Text>
          </Text>
          <View style={styles.stepperRow}>
            <Pressable onPress={() => handleAdjust(adjustProtein, -5)} style={[styles.stepBtn, theme.shadow]}>
              <Feather name="minus" size={14} color={theme.colors.ink} />
            </Pressable>
            <Text style={{ color: theme.colors.textMuted, fontFamily: theme.fonts.bold, fontSize: 12 }}>5g</Text>
            <Pressable onPress={() => handleAdjust(adjustProtein, 5)} style={[styles.stepBtn, theme.shadow]}>
              <Feather name="plus" size={14} color={theme.colors.ink} />
            </Pressable>
          </View>
        </View>

        <View style={[styles.card, theme.shadow]}>
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 13 }}>Calories</Text>
          <Text style={{ color: theme.colors.primaryDeep, fontFamily: theme.fonts.extrabold, fontSize: 26, marginTop: 8 }}>
            {data.calories}
            <Text style={{ fontSize: 13, color: theme.colors.textMuted }}> /{CALORIE_GOAL}kcal</Text>
          </Text>
          <View style={styles.stepperRow}>
            <Pressable onPress={() => handleAdjust(adjustCalories, -100)} style={[styles.stepBtn, theme.shadow]}>
              <Feather name="minus" size={14} color={theme.colors.ink} />
            </Pressable>
            <Text style={{ color: theme.colors.textMuted, fontFamily: theme.fonts.bold, fontSize: 12 }}>100</Text>
            <Pressable onPress={() => handleAdjust(adjustCalories, 100)} style={[styles.stepBtn, theme.shadow]}>
              <Feather name="plus" size={14} color={theme.colors.ink} />
            </Pressable>
          </View>
        </View>
      </View>

      <View style={[styles.card, theme.shadow, { width: '100%' }]}>
        <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 13 }}>Water</Text>
        <Text style={{ color: theme.colors.primaryDeep, fontFamily: theme.fonts.extrabold, fontSize: 26, marginTop: 8 }}>
          {data.water_oz}
          <Text style={{ fontSize: 13, color: theme.colors.textMuted }}> /{WATER_GOAL}oz</Text>
        </Text>
        <View style={styles.stepperRow}>
          <Pressable onPress={() => handleAdjust(adjustWater, -8)} style={[styles.stepBtn, theme.shadow]}>
            <Feather name="minus" size={14} color={theme.colors.ink} />
          </Pressable>
          <Text style={{ color: theme.colors.textMuted, fontFamily: theme.fonts.bold, fontSize: 12 }}>8oz glass</Text>
          <Pressable onPress={() => handleAdjust(adjustWater, 8)} style={[styles.stepBtn, theme.shadow]}>
            <Feather name="plus" size={14} color={theme.colors.ink} />
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingTop: 20, paddingBottom: 40, gap: 12 },
  title: { fontSize: 19 },
  grid: { flexDirection: 'row', gap: 12 },
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 18, padding: 16 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  stepBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
});
