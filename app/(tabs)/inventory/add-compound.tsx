import { View, Text, TextInput, StyleSheet, Pressable, Alert, FlatList } from 'react-native';
import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { createCompound } from '../../../src/services/inventory';
import { scanVialLabel } from '../../../src/services/vialScan';
import { requirePro } from '../../../src/services/gating';
import {
  COMPOUND_CATALOG,
  COMPOUND_CATEGORIES,
  CompoundCategory,
} from '../../../src/constants/compoundCatalog';

type Mode = 'catalog' | 'custom';

export default function AddCompound() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [mode, setMode] = useState<Mode>('catalog');

  // Catalog picker state
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<CompoundCategory | 'All'>('All');
  const [selectedCatalogName, setSelectedCatalogName] = useState<string | null>(null);

  // Custom / manual entry state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scannedExtras, setScannedExtras] = useState<{
    concentration_value: number | null;
    concentration_unit: string | null;
    expiration_date: string | null;
  } | null>(null);

  const filteredCatalog = useMemo(() => {
    return COMPOUND_CATALOG.filter((c) => {
      const matchesCategory = activeCategory === 'All' || c.category === activeCategory;
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  async function handleScan() {
    if (!requirePro('Vial label scanning')) return;
    setScanning(true);
    try {
      const scanned = await scanVialLabel();
      if (!scanned) return; // user cancelled
      setMode('custom');
      if (scanned.name) setName(scanned.name);
      setScannedExtras({
        concentration_value: scanned.concentration_value,
        concentration_unit: scanned.concentration_unit,
        expiration_date: scanned.expiration_date,
      });
      Alert.alert(
        'Label scanned',
        'Review the name below, then continue — any concentration/expiration details found will carry over to the next step for you to confirm.'
      );
    } catch (err: any) {
      Alert.alert('Scan failed', err.message ?? 'Something went wrong');
    } finally {
      setScanning(false);
    }
  }

  async function handleSave() {
    if (!user) return;

    const finalName = mode === 'catalog' ? selectedCatalogName : name.trim();
    const finalCategory =
      mode === 'catalog'
        ? COMPOUND_CATALOG.find((c) => c.name === selectedCatalogName)?.category
        : category.trim() || undefined;

    if (!finalName) {
      Alert.alert('Pick or enter a name', mode === 'catalog' ? 'Select a compound from the list, or switch to Custom.' : 'Give this compound a name first.');
      return;
    }

    setSaving(true);
    try {
      const compound = await createCompound(user.id, {
        name: finalName,
        category: finalCategory,
        notes: mode === 'custom' ? notes.trim() || undefined : undefined,
      });

      const params = new URLSearchParams({ compoundId: compound.id });
      if (scannedExtras?.concentration_value != null) {
        params.set('concentrationValue', String(scannedExtras.concentration_value));
      }
      if (scannedExtras?.concentration_unit) {
        params.set('concentrationUnit', scannedExtras.concentration_unit);
      }
      if (scannedExtras?.expiration_date) {
        params.set('expirationDate', scannedExtras.expiration_date);
      }
      router.replace(`/(tabs)/inventory/add-vial?${params.toString()}`);
    } catch (err: any) {
      Alert.alert('Failed to save', err.message ?? 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Add a compound
      </Text>

      <View style={styles.searchRow}>
        <View style={[styles.searchBar, theme.shadow]}>
          <Feather name="search" size={14} color={theme.colors.textMuted} />
          <TextInput
            placeholder="Search compounds"
            placeholderTextColor={theme.colors.textMuted}
            value={search}
            onChangeText={(v) => {
              setSearch(v);
              setMode('catalog');
            }}
            style={{ flex: 1, color: theme.colors.ink, fontSize: 13, fontFamily: theme.fonts.semibold }}
          />
        </View>
        <Pressable
          style={[styles.customPill, mode === 'custom' && { backgroundColor: theme.colors.ink }, theme.shadow]}
          onPress={() => setMode('custom')}
        >
          <Feather name="plus" size={13} color={mode === 'custom' ? '#fff' : theme.colors.ink} />
          <Text
            style={{
              color: mode === 'custom' ? '#fff' : theme.colors.ink,
              fontFamily: theme.fonts.bold,
              fontSize: 12.5,
            }}
          >
            Custom
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={[styles.scanButton, theme.shadow]}
        onPress={handleScan}
        disabled={scanning}
      >
        <Text style={{ color: theme.colors.primaryDeep, fontFamily: theme.fonts.bold }}>
          {scanning ? (
            'Reading label...'
          ) : (
            <>
              <Feather name="camera" size={14} color={theme.colors.primaryDeep} /> Scan Vial Label{' '}
              <Feather name="lock" size={12} color={theme.colors.primaryDeep} />
            </>
          )}
        </Text>
      </Pressable>

      {mode === 'catalog' ? (
        <>
          <View style={styles.categoryRow}>
            {(['All', ...COMPOUND_CATEGORIES] as const).map((cat) => (
              <Pressable
                key={cat}
                onPress={() => setActiveCategory(cat)}
                style={[
                  styles.categoryPill,
                  activeCategory === cat
                    ? { backgroundColor: theme.colors.ink }
                    : { backgroundColor: '#fff' },
                  theme.shadow,
                ]}
              >
                <Text
                  style={{
                    color: activeCategory === cat ? '#fff' : theme.colors.ink,
                    fontFamily: theme.fonts.bold,
                    fontSize: 12,
                  }}
                >
                  {cat}
                </Text>
              </Pressable>
            ))}
          </View>

          <FlatList
            data={filteredCatalog}
            keyExtractor={(item) => item.name}
            style={{ flexGrow: 0, maxHeight: 320 }}
            contentContainerStyle={{ gap: 10 }}
            ListEmptyComponent={
              <Text style={{ color: theme.colors.textMuted, textAlign: 'center', marginTop: 20, fontFamily: theme.fonts.semibold }}>
                No matches — try Custom to add it manually.
              </Text>
            }
            renderItem={({ item }) => {
              const selected = selectedCatalogName === item.name;
              return (
                <Pressable
                  style={[
                    styles.catalogRow,
                    theme.shadow,
                    selected && { borderWidth: 2, borderColor: theme.colors.primary },
                  ]}
                  onPress={() => setSelectedCatalogName(item.name)}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 14 }}>
                      {item.name}
                    </Text>
                    <Text style={{ color: theme.colors.textMuted, fontSize: 11.5, marginTop: 2, fontFamily: theme.fonts.semibold }}>
                      {item.category}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.checkCircle,
                      selected ? { backgroundColor: theme.colors.primary } : { backgroundColor: '#fff' },
                      theme.shadow,
                    ]}
                  >
                    {selected && <Feather name="check" size={13} color="#093225" />}
                  </View>
                </Pressable>
              );
            }}
          />
        </>
      ) : (
        <>
          <TextInput
            placeholder="Name (e.g. what's on the label)"
            placeholderTextColor={theme.colors.textMuted}
            value={name}
            onChangeText={setName}
            style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
          />
          <TextInput
            placeholder="Category (optional)"
            placeholderTextColor={theme.colors.textMuted}
            value={category}
            onChangeText={setCategory}
            style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
          />
          <TextInput
            placeholder="Notes (optional)"
            placeholderTextColor={theme.colors.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            style={[styles.input, styles.notesInput, theme.shadow, { color: theme.colors.ink }]}
          />
        </>
      )}

      <Pressable
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>
          {saving ? 'Saving...' : 'Next: Add Vial Details'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, paddingTop: 20 },
  title: { fontSize: 19, marginBottom: 2 },
  searchRow: { flexDirection: 'row', gap: 8 },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  customPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  scanButton: { backgroundColor: '#EAF7F1', borderRadius: 16, padding: 13, alignItems: 'center' },
  categoryRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  categoryPill: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 18 },
  catalogRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14 },
  notesInput: { minHeight: 70, textAlignVertical: 'top' },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 4 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
});
