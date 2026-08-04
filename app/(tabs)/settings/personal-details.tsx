import { View, Text, TextInput, StyleSheet, Pressable, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { getProfile, updateProfile } from '../../../src/services/profile';

export default function PersonalDetails() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [displayName, setDisplayName] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getProfile(user.id).then((p) => setDisplayName(p?.display_name ?? ''));
  }, [user]);

  async function handleSave() {
    if (!user) return;
    setSaving(true);
    try {
      await updateProfile(user.id, { display_name: displayName.trim() || null });
      router.back();
    } catch (err: any) {
      Alert.alert('Failed to save', err.message ?? 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()}>
          <Feather name="chevron-left" size={20} color={theme.colors.ink} />
        </Pressable>
        <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 16 }}>
          Personal Details
        </Text>
        <View style={{ width: 20 }} />
      </View>

      <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.bold, marginTop: 16 }}>
        DISPLAY NAME
      </Text>
      <TextInput
        placeholder="Your name"
        placeholderTextColor={theme.colors.textMuted}
        value={displayName}
        onChangeText={setDisplayName}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />
      <Text style={{ color: theme.colors.textMuted, fontSize: 11.5, fontFamily: theme.fonts.semibold, marginTop: 4 }}>
        Shown on your Home screen greeting instead of your email prefix. Email address itself
        can't be changed here — that's tied to your Supabase account.
      </Text>

      <Pressable style={[styles.button, { backgroundColor: theme.colors.primary }]} onPress={handleSave} disabled={saving}>
        <Text style={{ color: '#093225', textAlign: 'center', fontFamily: theme.fonts.extrabold, fontSize: 14 }}>
          {saving ? 'Saving...' : 'Save'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 20 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14, marginTop: 8 },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 20 },
});
