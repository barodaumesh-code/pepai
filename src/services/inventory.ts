import { supabase } from './supabase';
import { Compound, Vial, VialWithCompound } from '../types/inventory';
import * as FileSystem from 'expo-file-system';
import { decode } from 'base64-arraybuffer';

export async function listCompounds(userId: string): Promise<Compound[]> {
  const { data, error } = await supabase
    .from('compounds')
    .select('*')
    .eq('user_id', userId)
    .order('display_order', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

/**
 * Persists a new shelf order after a drag-to-reorder action. Takes the
 * full ordered list of compound IDs and writes a sequential
 * display_order to each — simplest reliable approach for a modest
 * number of compounds (typical use case here).
 */
export async function updateCompoundOrder(orderedCompoundIds: string[]): Promise<void> {
  await Promise.all(
    orderedCompoundIds.map((id, index) =>
      supabase.from('compounds').update({ display_order: index }).eq('id', id)
    )
  );
}

export async function createCompound(
  userId: string,
  input: { name: string; category?: string; notes?: string }
): Promise<Compound> {
  const { data, error } = await supabase
    .from('compounds')
    .insert({ user_id: userId, ...input })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCompound(id: string): Promise<void> {
  const { error } = await supabase.from('compounds').delete().eq('id', id);
  if (error) throw error;
}

export async function listVialsWithCompound(userId: string): Promise<VialWithCompound[]> {
  const { data, error } = await supabase
    .from('vials')
    .select('*, compound:compounds(*)')
    .eq('user_id', userId)
    .order('display_order', { foreignTable: 'compounds', ascending: true });
  if (error) throw error;
  return (data as VialWithCompound[]) ?? [];
}

export async function createVial(
  userId: string,
  input: {
    compound_id: string;
    concentration_value?: number;
    concentration_unit?: string;
    quantity_remaining?: number;
    expiration_date?: string;
    photo_url?: string;
  }
): Promise<Vial> {
  const { data, error } = await supabase
    .from('vials')
    .insert({ user_id: userId, ...input })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateVialQuantity(vialId: string, newQuantity: number): Promise<void> {
  const { error } = await supabase
    .from('vials')
    .update({ quantity_remaining: newQuantity })
    .eq('id', vialId);
  if (error) throw error;
}

export async function deleteVial(id: string): Promise<void> {
  const { error } = await supabase.from('vials').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Uploads a local photo URI (from expo-image-picker) to the user's folder
 * in the 'vial-photos' bucket, and returns the storage path to save on the vial.
 */
export async function uploadVialPhoto(userId: string, localUri: string): Promise<string> {
  const base64 = await FileSystem.readAsStringAsync(localUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const fileExt = localUri.split('.').pop() ?? 'jpg';
  const path = `${userId}/${Date.now()}.${fileExt}`;

  const { error } = await supabase.storage
    .from('vial-photos')
    .upload(path, decode(base64), { contentType: `image/${fileExt}` });
  if (error) throw error;

  return path;
}

export async function getVialPhotoUrl(path: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from('vial-photos')
    .createSignedUrl(path, 60 * 60); // 1 hour signed URL
  if (error) return null;
  return data.signedUrl;
}
