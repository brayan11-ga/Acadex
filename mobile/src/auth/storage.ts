import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { z } from 'zod';

const key = 'acadex.session.v1';
const available = Platform.OS === 'android';
const savedSession = z.object({ origin: z.string(), token: z.string().min(1) });

export async function readSession() {
  if (!available) return null;

  const raw = await SecureStore.getItemAsync(key);
  if (raw === null) return null;

  try {
    return savedSession.parse(JSON.parse(raw));
  } catch {
    await SecureStore.deleteItemAsync(key);
    return null;
  }
}

export async function saveSession(origin: string, token: string) {
  if (available) await SecureStore.setItemAsync(key, JSON.stringify({ origin, token }));
}

export async function deleteSession() {
  if (available) await SecureStore.deleteItemAsync(key);
}