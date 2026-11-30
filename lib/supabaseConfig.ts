/**
 * GANG Centralized Supabase Configuration & Validator
 * RGUKT IIIT Nuzvid (@rguktn.ac.in)
 * 
 * Validates, cleans, and sanitizes environment variables for Supabase connectivity.
 * Removes invisible zero-width spaces, trailing slashes, and whitespace.
 */

export interface SupabaseConfigStatus {
  isConfigured: boolean;
  url: string;
  anonKey: string;
  projectRef: string;
  errorMessage?: string;
}

const ZERO_WIDTH_REGEX = /[\u200B-\u200D\uFEFF]/g;

function sanitizeString(val: string | undefined): string {
  if (!val) return '';
  return val.replace(ZERO_WIDTH_REGEX, '').trim();
}

function extractProjectRef(url: string): string {
  try {
    const parsed = new URL(url);
    const hostParts = parsed.hostname.split('.');
    if (hostParts.length >= 3 && hostParts[1] === 'supabase' && hostParts[2] === 'co') {
      return hostParts[0];
    }
    return parsed.hostname;
  } catch {
    return 'unknown';
  }
}

export function validateSupabaseConfig(): SupabaseConfigStatus {
  const rawUrl = sanitizeString(process.env.EXPO_PUBLIC_SUPABASE_URL);
  const rawKey = sanitizeString(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);

  // Check existence
  if (!rawUrl || !rawKey) {
    return {
      isConfigured: false,
      url: 'https://unconfigured-gang.invalid',
      anonKey: 'unconfigured-key',
      projectRef: 'unconfigured',
      errorMessage: 'Supabase URL or Anon Key is missing from your environment (.env file).',
    };
  }

  // Check for placeholders
  if (rawUrl.includes('placeholder.supabase.co') || rawKey.includes('placeholder-anon-key')) {
    return {
      isConfigured: false,
      url: rawUrl,
      anonKey: rawKey,
      projectRef: extractProjectRef(rawUrl),
      errorMessage: 'Supabase credentials in .env are still set to placeholder values.',
    };
  }

  // Sanitize trailing slash
  const cleanUrl = rawUrl.replace(/\/+$/, '');

  // Validate URL scheme and structure
  if (!cleanUrl.startsWith('https://') && !cleanUrl.startsWith('http://localhost') && !cleanUrl.startsWith('http://127.0.0.1')) {
    return {
      isConfigured: false,
      url: cleanUrl,
      anonKey: rawKey,
      projectRef: extractProjectRef(cleanUrl),
      errorMessage: 'Invalid Supabase URL scheme: URL must begin with https://',
    };
  }

  const projectRef = extractProjectRef(cleanUrl);

  return {
    isConfigured: true,
    url: cleanUrl,
    anonKey: rawKey,
    projectRef,
  };
}

export const supabaseConfig = validateSupabaseConfig();
