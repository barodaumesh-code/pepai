import { View, Text, TextInput, StyleSheet, Pressable, Alert, Image } from 'react-native';
import { useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { createVial, uploadVialPhoto } from '../../../src/services/inventory';

export default function AddVial() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const { compoundId, concentrationValue, concentrationUnit, expirationDate } =
    useLocalSearchParams<{
      compoundId: string;
      concentrationValue?: string;
      concentrationUnit?: string;
      expirationDate?: string;
    }>();

  const [concentrationValueInput, setConcentrationValue] = useState(concentrationValue ?? '');
  const [concentrationUnitInput, setConcentrationUnit] = useState(concentrationUnit ?? 'mg');
  const [quantity, setQuantity] = useState('');
  const [expirationDateInput, setExpirationDate] = useState(expirationDate ?? '');
  const [localPhotoUri, setLocalPhotoUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function pickPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Photo library access is needed to attach a vial photo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled) {
      setLocalPhotoUri(result.assets[0].uri);
    }
  }

  async function handleSave() {
    if (!user || !compoundId) return;
    setSaving(true);
    try {
      let photo_url: string | undefined;
      if (localPhotoUri) {
        photo_url = await uploadVialPhoto(user.id, localPhotoUri);
      }

      await createVial(user.id, {
        compound_id: compoundId,
        concentration_value: concentrationValueInput ? Number(concentrationValueInput) : undefined,
        concentration_unit: concentrationUnitInput || undefined,
        quantity_remaining: quantity ? Number(quantity) : undefined,
        expiration_date: expirationDateInput || undefined,
        photo_url,
      });

      router.replace(
        `/(tabs)/log/create-schedule?preselectCompoundId=${compoundId}&fromAddVial=true`
      );
    } catch (err: any) {
      Alert.alert('Failed to save vial', err.message ?? 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Vial details
      </Text>
      <Text style={[styles.helper, { color: theme.colors.textMuted, fontFamily: theme.fonts.semibold }]}>
        Enter what's on your label — these values are just for your own tracking.
      </Text>
      {(concentrationValue || expirationDate) && (
        <View style={styles.scanNoteCard}>
          <Text style={{ color: theme.colors.secondaryDeep, fontSize: 11.5, fontFamily: theme.fonts.semibold }}>
            Pre-filled from your scanned photo — double-check and edit anything below before
            saving.
          </Text>
        </View>
      )}

      <View style={styles.row}>
        <TextInput
          placeholder="Concentration"
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="decimal-pad"
          value={concentrationValueInput}
          onChangeText={setConcentrationValue}
          style={[styles.input, styles.flex1, theme.shadow, { color: theme.colors.ink }]}
        />
        <TextInput
          placeholder="Unit (mg/mcg/IU)"
          placeholderTextColor={theme.colors.textMuted}
          value={concentrationUnitInput}
          onChangeText={setConcentrationUnit}
          style={[styles.input, styles.flex1, theme.shadow, { color: theme.colors.ink }]}
        />
      </View>

      <TextInput
        placeholder="Quantity remaining (in your logging unit)"
        placeholderTextColor={theme.colors.textMuted}
        keyboardType="decimal-pad"
        value={quantity}
        onChangeText={setQuantity}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />

      <TextInput
        placeholder="Expiration date (YYYY-MM-DD)"
        placeholderTextColor={theme.colors.textMuted}
        value={expirationDateInput}
        onChangeText={setExpirationDate}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />

      <Pressable style={[styles.photoButton, theme.shadow]} onPress={pickPhoto}>
        {localPhotoUri ? (
          <Image source={{ uri: localPhotoUri }} style={styles.photoPreview} />
        ) : (
          <Text style={{ color: theme.colors.primaryDeep, fontFamily: theme.fonts.bold }}>
            + Attach photo (optional)
          </Text>
        )}
      </Pressable>

      <Pressable
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>
          {saving ? 'Saving...' : 'Save Vial'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, paddingTop: 20 },
  title: { fontSize: 19 },
  helper: { fontSize: 12, marginBottom: 2, lineHeight: 17 },
  scanNoteCard: { backgroundColor: '#FDF6E3', borderRadius: 12, padding: 10 },
  row: { flexDirection: 'row', gap: 10 },
  flex1: { flex: 1 },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14 },
  photoButton: {
    backgroundColor: '#EAF7F1',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPreview: { width: 100, height: 100, borderRadius: 10 },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 4 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
});
