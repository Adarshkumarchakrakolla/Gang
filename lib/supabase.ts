import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { validateSupabaseConfig } from './supabaseConfig';
import { resilientFetch } from './resilientFetch';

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

export const supabaseConfig = validateSupabaseConfig();

export const isSupabaseConfigured = (): boolean => {
  return supabaseConfig.isConfigured;
};

if (!isSupabaseConfigured()) {
  console.warn(
    '⚠️ [GANG CONFIGURATION NOTICE] Supabase credentials need verification:\n' +
    (supabaseConfig.errorMessage || 'Please check EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env.')
  );
}

export const supabase = createClient(supabaseConfig.url, supabaseConfig.anonKey, {
  auth: {
    storage: ExpoSecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  global: {
    fetch: resilientFetch,
  },
});
