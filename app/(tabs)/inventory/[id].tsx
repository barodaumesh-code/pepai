import { View, Text, StyleSheet, Pressable, Alert, Image, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import {
  listVialsWithCompound,
  deleteVial,
  getVialPhotoUrl,
} from '../../../src/services/inventory';
import { VialWithCompound } from '../../../src/types/inventory';

// Rough visual "percent remaining" for the battery-style pill — this is
// a display estimate only (assumes a typical vial holds ~10 doses worth
// at the logged quantity unit), not a precise inventory calculation.
function estimatePercentRemaining(qty: number | null): number {
  if (qty === null) return 100;
  return Math.max(4, Math.min(100, Math.round((qty / 10) * 100)));
}

export default function VialDetail() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [vial, setVial] = useState<VialWithCompound | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !id) return;
    listVialsWithCompound(user.id).then(async (all) => {
      const found = all.find((v) => v.id === id) ?? null;
      setVial(found);
      if (found?.photo_url) {
        const url = await getVialPhotoUrl(found.photo_url);
        setPhotoUrl(url);
      }
    });
  }, [user, id]);

  async function handleDelete() {
    if (!vial) return;
    Alert.alert('Delete vial?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteVial(vial.id);
          router.replace('/(tabs)/inventory');
        },
      },
    ]);
  }

  if (!vial) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.textMuted }}>Loading...</Text>
      </View>
    );
  }

  const percentRemaining = estimatePercentRemaining(vial.quantity_remaining);
  const isLow = vial.quantity_remaining !== null && vial.quantity_remaining <= 2;

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.topBar}>
        <Pressable style={[styles.iconBtn, theme.shadow]} onPress={() => router.back()}>
          <Feather name="chevron-left" size={16} color={theme.colors.ink} />
        </Pressable>
        <Pressable style={[styles.iconBtn, theme.shadow]} onPress={handleDelete}>
          <Feather name="trash-2" size={15} color={theme.colors.danger} />
        </Pressable>
      </View>

      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text
            style={[styles.compoundName, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}
          >
            {vial.compound?.name}
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: 11.5, fontFamily: theme.fonts.semibold, marginTop: 6, lineHeight: 17 }}>
            {vial.concentration_value ?? '—'} {vial.concentration_unit ?? ''}
            {vial.compound?.category ? ` · ${vial.compound.category}` : ''}
          </Text>
        </View>

        <View style={styles.batteryWrap}>
          <Text style={[styles.batteryLabel, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
            {percentRemaining}%
          </Text>
          <View style={[styles.battery, theme.shadow]}>
            <View
              style={[
                styles.batteryFill,
                {
                  height: `${percentRemaining}%`,
                  backgroundColor: isLow ? theme.colors.danger : theme.colors.primary,
                },
              ]}
            />
          </View>
        </View>
      </View>

      <View style={[styles.artPanel, { backgroundColor: '#F0FBF6' }, theme.shadow]}>
        {photoUrl ? (
          <Image source={{ uri: photoUrl }} style={styles.photo} />
        ) : (
          <Feather name="droplet" size={48} color={theme.colors.primary} style={{ opacity: 0.5 }} />
        )}
        <View style={[styles.badge, isLow ? { backgroundColor: '#FDEFD6' } : { backgroundColor: '#E4F7EE' }]}>
          <Text style={{ fontSize: 9, fontFamily: theme.fonts.extrabold, color: isLow ? '#B4790B' : '#1B8F63' }}>
            {isLow ? 'LOW' : 'STOCKED'}
          </Text>
        </View>
      </View>

      {vial.expiration_date && (
        <Text style={{ color: theme.colors.textMuted, fontSize: 12, fontFamily: theme.fonts.semibold }}>
          Expires {vial.expiration_date}
        </Text>
      )}
      {vial.compound?.notes && (
        <Text style={{ color: theme.colors.textMuted, fontSize: 12, fontFamily: theme.fonts.semibold }}>
          {vial.compound.notes}
        </Text>
      )}

      <View style={styles.actionRow}>
        <Pressable
          style={[styles.squareBtn, theme.shadow]}
          onPress={() => router.push('/(tabs)/calculators/reconstitution')}
        >
          <View style={styles.sbTop}>
            <View style={[styles.sbIconCircle, { backgroundColor: '#EAF7F1' }]}>
              <Feather name="layers" size={14} color={theme.colors.primary} />
            </View>
            <Feather name="arrow-up-right" size={12} color={theme.colors.textMuted} />
          </View>
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 12 }}>
            Reconstitute
          </Text>
        </Pressable>

        <Pressable
          style={[styles.squareBtn, theme.shadow]}
          onPress={() => router.push('/(tabs)/log/log-dose')}
        >
          <View style={styles.sbTop}>
            <View style={[styles.sbIconCircle, { backgroundColor: '#EAF7F1' }]}>
              <Feather name="droplet" size={14} color={theme.colors.primary} />
            </View>
            <Feather name="arrow-up-right" size={12} color={theme.colors.textMuted} />
          </View>
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 12 }}>
            Log Dose
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 110, gap: 16 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between' },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRow: { flexDirection: 'row', gap: 14 },
  compoundName: { fontSize: 19, lineHeight: 23 },
  batteryWrap: { alignItems: 'center', paddingTop: 10 },
  batteryLabel: { fontSize: 10, marginBottom: 4 },
  battery: {
    width: 26,
    height: 100,
    borderRadius: 13,
    backgroundColor: '#fff',
    justifyContent: 'flex-end',
    padding: 3,
    overflow: 'hidden',
  },
  batteryFill: { width: '100%', borderRadius: 10 },
  artPanel: {
    height: 190,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  photo: { width: '100%', height: '100%', borderRadius: 22 },
  badge: {
    position: 'absolute',
    top: 14,
    right: 14,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  actionRow: { flexDirection: 'row', gap: 10 },
  squareBtn: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  sbTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sbIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
