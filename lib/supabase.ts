import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Custom storage adapter for Supabase session persistence using Expo SecureStore.
 * Includes automatic chunking for payloads exceeding Android SecureStore's 2048-byte limit.
 */
const CHUNK_SIZE = 1800;

const ExpoSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') {
          return localStorage.getItem(key);
        }
        return null;
      }
      const isChunked = await SecureStore.getItemAsync(`${key}_chunked`);
      if (isChunked === 'true') {
        const countStr = await SecureStore.getItemAsync(`${key}_count`);
        const count = countStr ? parseInt(countStr, 10) : 0;
        let fullValue = '';
        for (let i = 0; i < count; i++) {
          const chunk = await SecureStore.getItemAsync(`${key}_chunk_${i}`);
          if (chunk) fullValue += chunk;
        }
        return fullValue || null;
      }
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(key, value);
        }
        return;
      }
      if (value.length > CHUNK_SIZE) {
        const count = Math.ceil(value.length / CHUNK_SIZE);
        await SecureStore.setItemAsync(`${key}_chunked`, 'true');
        await SecureStore.setItemAsync(`${key}_count`, count.toString());
        for (let i = 0; i < count; i++) {
          const chunk = value.substring(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
          await SecureStore.setItemAsync(`${key}_chunk_${i}`, chunk);
        }
        await SecureStore.deleteItemAsync(key).catch(() => {});
      } else {
        await SecureStore.setItemAsync(key, value);
        await SecureStore.deleteItemAsync(`${key}_chunked`).catch(() => {});
        await SecureStore.deleteItemAsync(`${key}_count`).catch(() => {});
      }
    } catch (e) {
      console.warn('[ExpoSecureStoreAdapter] setItem error:', e);
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(key);
        }
        return;
      }
      const isChunked = await SecureStore.getItemAsync(`${key}_chunked`);
      if (isChunked === 'true') {
        const countStr = await SecureStore.getItemAsync(`${key}_count`);
        const count = countStr ? parseInt(countStr, 10) : 0;
        for (let i = 0; i < count; i++) {
          await SecureStore.deleteItemAsync(`${key}_chunk_${i}`).catch(() => {});
        }
        await SecureStore.deleteItemAsync(`${key}_chunked`).catch(() => {});
        await SecureStore.deleteItemAsync(`${key}_count`).catch(() => {});
      }
      await SecureStore.deleteItemAsync(key);
    } catch {
      // Storage errors are handled gracefully
    }
  },
};

const rawSupabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const rawSupabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

const isPlaceholderUrl = !rawSupabaseUrl || rawSupabaseUrl.includes('placeholder.supabase.co');
const isPlaceholderKey = !rawSupabaseAnonKey || rawSupabaseAnonKey === 'placeholder-anon-key';

export const isSupabaseConfigured = (): boolean => {
  return !isPlaceholderUrl && !isPlaceholderKey && Boolean(rawSupabaseUrl && rawSupabaseAnonKey);
};

if (!isSupabaseConfigured()) {
  console.error(
    '❌ [GANG CONFIGURATION ERROR] Supabase credentials are not configured!\n' +
    'Please verify that EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY are set in your root .env file.\n' +
    'Live database operations will remain disabled until valid credentials are provided.'
  );
}

const supabaseUrl = isSupabaseConfigured() ? (rawSupabaseUrl as string) : 'https://unconfigured-gang.invalid';
const supabaseAnonKey = isSupabaseConfigured() ? (rawSupabaseAnonKey as string) : 'unconfigured-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
