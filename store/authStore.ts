import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { Profile } from '../types/database';
import { getAuthRedirectUrl, parseAuthUrl } from '../lib/authDeepLink';

export const RGUKT_EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@rguktn\.ac\.in$/;

export function validateRguktnEmail(email: string): boolean {
  return RGUKT_EMAIL_REGEX.test(email.trim().toLowerCase());
}

export function generateVibeId(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `GANG#${randomNum}`;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  pendingEmail: string;
  resendCooldown: number;

  // Actions
  setPendingEmail: (email: string) => void;
  setError: (error: string | null) => void;
  decrementCooldown: () => void;
  resetCooldown: (seconds?: number) => void;
  sendOtp: (email: string) => Promise<{ success: boolean; error?: string }>;
  verifyOtp: (email: string, token: string) => Promise<{ success: boolean; error?: string }>;
  handleAuthCallback: (url: string) => Promise<{ success: boolean; error?: string; isExpired?: boolean }>;
  resendConfirmation: (email?: string) => Promise<{ success: boolean; error?: string }>;
  fetchProfile: (userId: string) => Promise<Profile | null>;
  createProfile: (data: {
    displayName: string;
    bio: string;
    interests: string[];
    avatarUrl?: string;
    academicYear?: string;
    department?: string;
  }) => Promise<{ success: boolean; profile?: Profile; error?: string }>;
  updateProfile: (data: Partial<Profile>) => Promise<{ success: boolean; profile?: Profile; error?: string }>;
  signOut: () => Promise<void>;
  initializeAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  profile: null,
  isLoading: false,
  isInitialized: false,
  error: null,
  pendingEmail: '',
  resendCooldown: 0,

  setPendingEmail: (email: string) => set({ pendingEmail: email.trim().toLowerCase() }),
  setError: (error: string | null) => set({ error }),

  decrementCooldown: () => {
    const current = get().resendCooldown;
    if (current > 0) {
      set({ resendCooldown: current - 1 });
    }
  },

  resetCooldown: (seconds = 60) => set({ resendCooldown: seconds }),

  sendOtp: async (email: string) => {
    if (get().isLoading) {
      return { success: false, error: 'Request in progress, please wait...' };
    }

    const cleanEmail = email.trim().toLowerCase();

    // Strict institutional validation: only @rguktn.ac.in
    if (!validateRguktnEmail(cleanEmail)) {
      const err = 'Strictly only @rguktn.ac.in emails are allowed.';
      set({ error: err });
      return { success: false, error: err };
    }

    // Cooldown check for repeated requests
    if (get().resendCooldown > 0 && get().pendingEmail === cleanEmail) {
      const cooldownMsg = `Please wait ${get().resendCooldown}s before requesting a new code.`;
      set({ error: cooldownMsg });
      return { success: false, error: cooldownMsg };
    }

    if (!isSupabaseConfigured()) {
      const err = 'Supabase credentials are not configured in your environment.';
      set({ error: err });
      return { success: false, error: err };
    }

    set({ isLoading: true, error: null });

    try {
      // Dynamic HTTPS verification bridge redirect to solve Android Chrome 302 blocking
      const redirectUrl = getAuthRedirectUrl();

      const { error } = await supabase.auth.signInWithOtp({
        email: cleanEmail,
        options: {
          emailRedirectTo: redirectUrl,
          shouldCreateUser: true,
        },
      });

      if (error) {
        set({ isLoading: false, error: error.message });
        return { success: false, error: error.message };
      }

      set({
        isLoading: false,
        pendingEmail: cleanEmail,
        resendCooldown: 60,
        error: null,
      });
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send verification link';
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  resendConfirmation: async (email?: string) => {
    if (get().resendCooldown > 0) {
      const cooldownMsg = `Please wait ${get().resendCooldown}s before requesting a new link.`;
      return { success: false, error: cooldownMsg };
    }

    const target = email || get().pendingEmail;
    if (!target) {
      return { success: false, error: 'No email address specified to resend confirmation.' };
    }
    return get().sendOtp(target);
  },

  verifyOtp: async (email: string, token: string) => {
    if (get().isLoading) {
      return { success: false, error: 'Verification in progress, please wait...' };
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanToken = token.trim();

    if (!cleanToken || cleanToken.length !== 6 || !/^\d{6}$/.test(cleanToken)) {
      const err = 'Please enter a valid 6-digit verification code.';
      set({ error: err });
      return { success: false, error: err };
    }

    if (!isSupabaseConfigured()) {
      const err = 'Supabase credentials are not configured in your environment.';
      set({ error: err });
      return { success: false, error: err };
    }

    set({ isLoading: true, error: null });

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: cleanEmail,
        token: cleanToken,
        type: 'email',
      });

      if (error || !data.user) {
        let errorMsg = error?.message || 'Invalid or expired verification code.';
        const lower = errorMsg.toLowerCase();
        if (lower.includes('expired')) {
          errorMsg = 'This 6-digit code has expired. Please tap "Resend Code" to get a fresh code.';
        } else if (
          lower.includes('invalid') ||
          lower.includes('incorrect') ||
          lower.includes('token')
        ) {
          errorMsg = 'Incorrect 6-digit code. Please check your email and try again.';
        }
        set({ isLoading: false, error: errorMsg });
        return { success: false, error: errorMsg };
      }

      set({
        user: data.user,
        session: data.session,
        pendingEmail: cleanEmail,
        isLoading: false,
        error: null,
      });

      await get().fetchProfile(data.user.id);
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Verification failed';
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  handleAuthCallback: async (urlStr: string) => {
    // If user already authenticated and this is not an error callback, return success
    if (get().session?.user && !urlStr.includes('error=')) {
      return { success: true };
    }

    set({ isLoading: true, error: null });

    if (!isSupabaseConfigured()) {
      const err = 'Supabase is not configured.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    try {
      const parsed = parseAuthUrl(urlStr);

      if (parsed.type === 'error') {
        const errorMsg = parsed.errorDescription || 'Authentication failed or link is invalid.';
        set({ isLoading: false, error: errorMsg });
        return { success: false, error: errorMsg, isExpired: parsed.isExpired };
      }

      if (parsed.type === 'tokens' && parsed.accessToken && parsed.refreshToken) {
        const { data, error } = await supabase.auth.setSession({
          access_token: parsed.accessToken,
          refresh_token: parsed.refreshToken,
        });

        if (error || !data.user) {
          const errorMsg = error?.message || 'Failed to establish session from confirmation tokens.';
          set({ isLoading: false, error: errorMsg });
          return { success: false, error: errorMsg };
        }

        set({
          user: data.user,
          session: data.session,
          pendingEmail: data.user.email || get().pendingEmail,
          isLoading: false,
          error: null,
        });

        await get().fetchProfile(data.user.id);
        return { success: true };
      }

      if (parsed.type === 'code' && parsed.code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(parsed.code);

        if (error || !data.user) {
          const errorMsg = error?.message || 'Failed to exchange auth code for session.';
          set({ isLoading: false, error: errorMsg });
          return { success: false, error: errorMsg };
        }

        set({
          user: data.user,
          session: data.session,
          pendingEmail: data.user.email || get().pendingEmail,
          isLoading: false,
          error: null,
        });

        await get().fetchProfile(data.user.id);
        return { success: true };
      }

      // Check if session was already picked up by Supabase client
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        set({
          user: session.user,
          session,
          pendingEmail: session.user.email || get().pendingEmail,
          isLoading: false,
          error: null,
        });
        await get().fetchProfile(session.user.id);
        return { success: true };
      }

      const unknownErr = 'Invalid or unrecognized confirmation link parameters.';
      set({ isLoading: false, error: unknownErr });
      return { success: false, error: unknownErr };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error processing confirmation link';
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  fetchProfile: async (userId: string) => {
    if (!isSupabaseConfigured()) {
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('Error fetching profile:', error.message);
        return null;
      }

      if (data) {
        set({ profile: data as Profile });
        return data as Profile;
      }
      return null;
    } catch (err) {
      console.warn('Unexpected error in fetchProfile:', err);
      return null;
    }
  },

  createProfile: async ({
    displayName,
    bio,
    interests,
    avatarUrl,
    academicYear = '1st Year',
    department = 'General',
  }) => {
    set({ isLoading: true, error: null });
    const user = get().user;
    const email = get().pendingEmail || user?.email || '';

    if (!displayName.trim() || displayName.length < 2 || displayName.length > 30) {
      const err = 'Display name must be between 2 and 30 characters.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    if (interests.length < 3) {
      const err = 'Please select at least 3 interests.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    if (!isSupabaseConfigured() || !user) {
      const err = 'You must have an authenticated session to create a profile.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    const vibeId = generateVibeId();
    const newProfile: Profile = {
      id: user.id,
      vibe_id: vibeId,
      university_email: email,
      university_name: 'RGUKT Nuzvid',
      display_name: displayName.trim(),
      academic_year: academicYear,
      department: department,
      bio: bio.trim(),
      avatar_url: avatarUrl || '',
      interests,
      two_step_enabled: false,
      account_visibility: 'CAMPUS_ONLY',
      is_verified: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      const { data, error } = await supabase
        .from('profiles')
        .upsert(newProfile)
        .select()
        .single();

      if (error) {
        set({ isLoading: false, error: error.message });
        return { success: false, error: error.message };
      }

      set({ profile: data as Profile, isLoading: false, error: null });
      return { success: true, profile: data as Profile };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save profile';
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  updateProfile: async (data: Partial<Profile>) => {
    set({ isLoading: true, error: null });
    const current = get().profile;
    if (!current?.id) {
      const err = 'No active profile found to update.';
      set({ isLoading: false, error: err });
      return { success: false, error: err };
    }

    const updated: Profile = {
      ...current,
      ...data,
      updated_at: new Date().toISOString(),
    };

    try {
      if (isSupabaseConfigured()) {
        const { error } = await supabase.from('profiles').update(data).eq('id', updated.id);
        if (error) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
      }
      set({ profile: updated, isLoading: false });
      return { success: true, profile: updated };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update profile';
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  signOut: async () => {
    set({ isLoading: true });
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
    set({
      user: null,
      session: null,
      profile: null,
      pendingEmail: '',
      isLoading: false,
      error: null,
    });
  },

  initializeAuth: async () => {
    if (!isSupabaseConfigured()) {
      set({ isInitialized: true });
      return;
    }

    try {
      // 1. Check if app was opened via deep link confirmation URL
      const initialUrl = await Linking.getInitialURL();
      if (
        initialUrl &&
        (initialUrl.includes('access_token=') ||
          initialUrl.includes('code=') ||
          initialUrl.includes('error='))
      ) {
        await get().handleAuthCallback(initialUrl);
      }

      // 2. Listen for deep link events while the app is active / backgrounded
      Linking.addEventListener('url', async ({ url }) => {
        if (
          url &&
          (url.includes('access_token=') || url.includes('code=') || url.includes('error='))
        ) {
          await get().handleAuthCallback(url);
        }
      });

      // 3. Check existing persisted session
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        set({ session, user: session.user });
        await get().fetchProfile(session.user.id);
      }

      // 4. Listen to Supabase auth state changes
      supabase.auth.onAuthStateChange(async (_event, newSession) => {
        set({ session: newSession, user: newSession?.user || null });
        if (newSession?.user) {
          await get().fetchProfile(newSession.user.id);
        } else {
          set({ profile: null });
        }
      });
    } catch (err) {
      console.warn('Error during initializeAuth:', err);
    } finally {
      set({ isInitialized: true });
    }
  },
}));
