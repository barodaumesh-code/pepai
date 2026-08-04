import { supabase } from './supabase';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';

export type ProgressPhoto = {
  id: string;
  user_id: string;
  photo_path: string;
  taken_at: string;
};

export async function listProgressPhotos(userId: string): Promise<ProgressPhoto[]> {
  const { data, error } = await supabase
    .from('progress_photos')
    .select('*')
    .eq('user_id', userId)
    .order('taken_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getProgressPhotoUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from('progress-photos').createSignedUrl(path, 60 * 60);
  if (error) return null;
  return data.signedUrl;
}

/**
 * Opens the photo library, uploads the selected photo to the private
 * progress-photos bucket, and records it. Same privacy model as vial
 * photos — private bucket, signed URLs, accessible only to the user.
 */
export async function addProgressPhoto(userId: string): Promise<boolean> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new Error('Photo library access is needed to add a progress photo.');

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.7,
  });
  if (result.canceled) return false;

  const uri = result.assets[0].uri;
  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  const path = `${userId}/${Date.now()}.jpg`;

  const { error: uploadError } = await supabase.storage
    .from('progress-photos')
    .upload(path, decode(base64), { contentType: 'image/jpeg' });
  if (uploadError) throw uploadError;

  const { error: insertError } = await supabase.from('progress_photos').insert({ user_id: userId, photo_path: path });
  if (insertError) throw insertError;

  return true;
}
