import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { supabase } from './supabase';

export type ScannedVialData = {
  name: string | null;
  concentration_value: number | null;
  concentration_unit: string | null;
  expiration_date: string | null;
};

/**
 * Opens the camera, lets the user photograph a vial label, sends it to
 * the vial-scan Edge Function, and returns whatever fields Claude could
 * read off the label. Returns null if the user cancels the photo.
 * Callers must treat the result as a starting point for the user to
 * review/edit — never auto-save it.
 */
export async function scanVialLabel(): Promise<ScannedVialData | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Camera permission is needed to scan a label.');
  }

  const result = await ImagePicker.launchCameraAsync({
    quality: 0.6,
    base64: false,
  });

  if (result.canceled) return null;

  const uri = result.assets[0].uri;
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  const { data, error } = await supabase.functions.invoke('vial-scan', {
    body: { imageBase64: base64, mediaType: 'image/jpeg' },
  });

  if (error) throw error;
  if (!data?.extracted) {
    throw new Error("Couldn't read that label clearly — try a closer, well-lit photo.");
  }

  return data.extracted as ScannedVialData;
}
