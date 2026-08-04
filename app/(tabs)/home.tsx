import { View, Text, StyleSheet, Pressable, ScrollView, Image } from 'react-native';
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useAuthStore } from '../../src/hooks/useAuthStore';
import { useRealtimeSync } from '../../src/hooks/useRealtimeSync';
import { listVialsWithCompound, getVialPhotoUrl } from '../../src/services/inventory';
import { VialIcon } from '../../src/components/VialIcon';
import { VialWithCompound } from '../../src/types/inventory';

function daysSince(iso: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24)));
}

function initials(email?: string | null): string {
  if (!email) return '?';
  const name = email.split('@')[0];
  return name.slice(0, 2).toUpperCase();
}

type VialCardData = VialWithCompound & { resolvedPhotoUrl?: string | null };

export default function Home() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [vials, setVials] = useState<VialCardData[]>([]);
  const [filter, setFilter] = useState<string>('All');

  const load = useCallback(async () => {
    if (!user) return;
    const data = await listVialsWithCompound(user.id);
    const top = data.slice(0, 4);
    const withPhotos = await Promise.all(
      top.map(async (v) => ({
        ...v,
        resolvedPhotoUrl: v.photo_url ? await getVialPhotoUrl(v.photo_url) : null,
      }))
    );
    setVials(withPhotos);
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  // Live cross-device sync — e.g. a vial edited on the web app updates
  // this screen immediately, without switching away and back.
  useRealtimeSync('vials', user?.id, load);

  const categories = ['All', ...new Set(vials.map((v) => v.compound?.category).filter(Boolean))] as string[];
  const filteredVials =
    filter === 'All' ? vials : vials.filter((v) => v.compound?.category === filter);

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(user?.email)}</Text>
        </View>
        <View>
          <Text style={[styles.welcomeSub, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
            WELCOME BACK
          </Text>
          <Text style={[styles.welcomeName, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
            {user?.email?.split('@')[0] ?? 'there'}
          </Text>
        </View>
        <Pressable
          style={[styles.iconBtn, theme.shadow]}
          onPress={() => router.push('/(tabs)/settings')}
        >
          <Feather name="bell" size={16} color={theme.colors.ink} />
        </Pressable>
      </View>

      <Text style={[styles.bigHeading, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Your Stack,{'\n'}Your Schedule
      </Text>

      <Pressable
        style={[styles.searchBar, theme.shadow]}
        onPress={() => router.push('/(tabs)/inventory')}
      >
        <Feather name="search" size={15} color={theme.colors.textMuted} />
        <Text style={{ color: theme.colors.textMuted, fontFamily: theme.fonts.semibold, fontSize: 13 }}>
          Search compounds
        </Text>
      </Pressable>

      {categories.length > 1 && (
        <View style={styles.pillRow}>
          {categories.map((cat) => {
            const active = filter === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setFilter(cat)}
                style={[
                  styles.filterPill,
                  active
                    ? { backgroundColor: theme.colors.ink }
                    : { backgroundColor: '#fff' },
                  theme.shadow,
                ]}
              >
                <Text
                  style={{
                    color: active ? '#fff' : theme.colors.ink,
                    fontFamily: theme.fonts.bold,
                    fontSize: 12.5,
                  }}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {filteredVials.length === 0 ? (
        <Pressable
          style={[styles.emptyCard, theme.shadow]}
          onPress={() => router.push('/(tabs)/inventory/add-compound')}
        >
          <Feather name="plus-circle" size={20} color={theme.colors.primary} />
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, marginTop: 8 }}>
            Add your first compound
          </Text>
        </Pressable>
      ) : (
        filteredVials.map((v, i) => {
          const isMint = i % 2 === 0;
          const deepColor = isMint ? theme.colors.primaryDeep : theme.colors.secondaryDeep;
          return (
            <View
              key={v.id}
              style={[
                styles.productCard,
                { backgroundColor: isMint ? theme.colors.primary : theme.colors.secondary },
                theme.shadow,
              ]}
            >
              <View style={styles.productTopRow}>
                <Text
                  numberOfLines={2}
                  style={[styles.productTitle, { color: deepColor, fontFamily: theme.fonts.extrabold }]}
                >
                  {v.compound?.name}
                </Text>
                <View style={styles.statChip}>
                  <Feather name="droplet" size={12} color="#111" />
                  <Text style={styles.statChipText}>
                    {v.quantity_remaining ?? '—'} {v.concentration_unit ?? ''}
                  </Text>
                </View>
              </View>

              {/* Real photo bled to the card edge when the user has uploaded one — */}
              {/* never a stock/generic photo, since this is the user's own vial */}
              {v.resolvedPhotoUrl ? (
                <Image source={{ uri: v.resolvedPhotoUrl }} style={styles.bledPhoto} resizeMode="cover" />
              ) : (
                <View style={styles.artPlaceholder}>
                  <VialIcon size={54} liquidColor={deepColor} />
                </View>
              )}

              <View style={styles.cardFooterRow}>
                <View>
                  <Text style={[styles.usageLabel, { color: deepColor }]}>DAYS ACTIVE</Text>
                  <Text style={[styles.usageValue, { color: deepColor, fontFamily: theme.fonts.extrabold }]}>
                    {daysSince(v.created_at)} days
                  </Text>
                </View>

                <Pressable
                  style={styles.swipePill}
                  onPress={() => router.push('/(tabs)/log/log-dose')}
                >
                  <View style={styles.swipeKnob}>
                    <Feather name="lock" size={12} color="#111" />
                  </View>
                  <Text style={[styles.swipeText, { fontFamily: theme.fonts.bold }]}>
                    Log Dose
                  </Text>
                  <Feather name="chevrons-right" size={14} color="rgba(255,255,255,0.9)" />
                </Pressable>
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 110, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#33B78C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  welcomeSub: { fontSize: 11, fontWeight: '700' },
  welcomeName: { fontSize: 14, marginTop: 1, textTransform: 'capitalize' },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  bigHeading: { fontSize: 23, lineHeight: 27, letterSpacing: -0.3 },
  searchBar: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  pillRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  filterPill: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20 },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 26,
    padding: 30,
    alignItems: 'center',
  },
  productCard: {
    borderRadius: 26,
    padding: 18,
    minHeight: 220,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  productTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 2 },
  productTitle: { fontSize: 17, maxWidth: '60%', lineHeight: 21 },
  statChip: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statChipText: { fontSize: 11, fontWeight: '800', color: '#111' },
  bledPhoto: {
    position: 'absolute',
    right: -10,
    bottom: 50,
    width: 170,
    height: 110,
    borderRadius: 14,
    opacity: 0.95,
  },
  artPlaceholder: {
    position: 'absolute',
    right: 10,
    bottom: 50,
    width: 130,
    height: 90,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    zIndex: 2,
  },
  usageLabel: { fontSize: 9.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, opacity: 0.7 },
  usageValue: { fontSize: 14, marginTop: 2 },
  swipePill: {
    backgroundColor: 'rgba(17,17,17,0.35)',
    borderRadius: 22,
    paddingVertical: 8,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  swipeKnob: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swipeText: { color: '#fff', fontSize: 12 },
});
