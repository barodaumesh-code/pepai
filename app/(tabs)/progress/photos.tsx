import { View, Text, StyleSheet, Pressable, FlatList, Image, Alert } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { listProgressPhotos, addProgressPhoto, getProgressPhotoUrl, ProgressPhoto } from '../../../src/services/progressPhotos';

type PhotoWithUrl = ProgressPhoto & { url: string | null };

export default function ProgressPhotos() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [photos, setPhotos] = useState<PhotoWithUrl[]>([]);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const list = await listProgressPhotos(user.id);
    const withUrls = await Promise.all(
      list.map(async (p) => ({ ...p, url: await getProgressPhotoUrl(p.photo_path) }))
    );
    setPhotos(withUrls);
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function handleAdd() {
    if (!user) return;
    setUploading(true);
    try {
      const added = await addProgressPhoto(user.id);
      if (added) load();
    } catch (err: any) {
      Alert.alert('Failed to add photo', err.message ?? 'Something went wrong');
    } finally {
      setUploading(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Progress Photos
      </Text>

      <Pressable style={[styles.addBtn, theme.shadow]} onPress={handleAdd} disabled={uploading}>
        <Feather name="camera" size={14} color={theme.colors.ink} />
        <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, fontSize: 13 }}>
          {uploading ? 'Uploading...' : 'Add Photo'}
        </Text>
      </Pressable>

      <FlatList
        data={photos}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 10 }}
        contentContainerStyle={{ gap: 10, paddingTop: 12, paddingBottom: 40 }}
        ListEmptyComponent={
          <Text style={{ color: theme.colors.textMuted, textAlign: 'center', marginTop: 30, fontFamily: theme.fonts.semibold }}>
            No progress photos yet — private to your account only.
          </Text>
        }
        renderItem={({ item }) =>
          item.url ? (
            <View style={[styles.photoCard, theme.shadow]}>
              <Image source={{ uri: item.url }} style={styles.photo} />
              <Text style={{ color: theme.colors.textMuted, fontSize: 10, fontFamily: theme.fonts.semibold, marginTop: 4 }}>
                {new Date(item.taken_at).toLocaleDateString()}
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 20 },
  title: { fontSize: 19, marginBottom: 12 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 13,
  },
  photoCard: { flex: 1, backgroundColor: '#fff', borderRadius: 14, padding: 8 },
  photo: { width: '100%', aspectRatio: 0.8, borderRadius: 10 },
});
