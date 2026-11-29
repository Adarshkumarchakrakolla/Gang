import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Custom storage adapter for Supabase session persistence using Expo SecureStore.
 */
const ExpoSecureStoreAdapter = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') {
          return localStorage.getItem(key);
        }
        return null;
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
      await SecureStore.setItemAsync(key, value);
    } catch {
      // Storage errors are handled gracefully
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
