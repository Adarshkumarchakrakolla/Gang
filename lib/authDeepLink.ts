import * as Linking from 'expo-linking';

export interface ParsedAuthResult {
  type: 'tokens' | 'code' | 'error' | 'empty' | 'unknown';
  accessToken?: string;
  refreshToken?: string;
  code?: string;
  errorCode?: string;
  errorDescription?: string;
  isExpired?: boolean;
}

/**
 * Validates whether a target deep link is an authorized GANG destination.
 * Rejects external web URLs, javascript:, or mismatched paths for security.
 */
export function isValidAppTarget(targetStr: string): boolean {
  if (!targetStr || typeof targetStr !== 'string') return false;
  const trimmed = targetStr.trim();

  // Standalone builds custom scheme
  if (
    trimmed === 'gang://auth/confirm' ||
    trimmed === 'gang:///auth/confirm' ||
    trimmed === 'gang://auth/confirm/' ||
    trimmed === 'gang:///auth/confirm/'
  ) {
    return true;
  }

  // Expo Go development scheme: exp:// or exps://
  // Host: IP, localhost, or Expo direct tunnel (e.g. u.exp.direct)
  // Path: must strictly end with /auth/confirm or /--/auth/confirm (optional trailing slash)
  const expRegex = /^exps?:\/\/[a-zA-Z0-9.-]+(?::\d+)?(?:\/--)?\/auth\/confirm\/?$/;
  return expRegex.test(trimmed);
}

/**
 * Returns the raw application deep link for the auth confirmation route.
 * In Expo Go, this produces: exp://<host>:8081/--/auth/confirm
 * In standalone builds, this produces: gang://auth/confirm
 */
export function getExpoDeepLink(): string {
  try {
    const url = Linking.createURL('auth/confirm');
    if (isValidAppTarget(url)) {
      return url;
    }
    return 'gang://auth/confirm';
  } catch {
    return 'gang://auth/confirm';
  }
}

/**
 * Returns the HTTPS Verification Bridge URL hosted on GitHub Pages.
 * Dynamically appends the current runtime Expo Go / standalone deep link as ?target=...
 *
 * Example:
 * https://<username>.github.io/gang/verification-bridge/?target=exp%3A%2F%2F192.168.1.15%3A8081%2F--%2Fauth%2Fconfirm
 */
export function getBridgeRedirectUrl(): string {
  const bridgeBase =
    (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_AUTH_BRIDGE_URL?.trim()) ||
    'https://adarshkumarchakrakolla.github.io/Gang/verification-bridge/';

  let cleanBase = bridgeBase.trim();
  if (!cleanBase.endsWith('/') && !cleanBase.includes('?')) {
    cleanBase += '/';
  }

  const targetDeepLink = getExpoDeepLink();
  const separator = cleanBase.includes('?') ? '&' : '?';
  return `${cleanBase}${separator}target=${encodeURIComponent(targetDeepLink)}`;
}

/**
 * Returns the URL to be passed as emailRedirectTo in Supabase Auth.
 * Uses the free HTTPS Verification Bridge so Android Chrome does not block
 * HTTP 302 redirects to custom URI schemes (exp:// or gang://).
 */
export function getAuthRedirectUrl(): string {
  return getBridgeRedirectUrl();
}

/**
 * Parses incoming deep links from Supabase confirmation emails or the verification bridge.
 * Handles hash fragments (#access_token=...), query params (?code=...),
 * and Supabase error codes (#error=access_denied&error_code=otp_expired).
 * Safe against tokens appearing in either query or hash fragment.
 */
export function parseAuthUrl(urlStr: string): ParsedAuthResult {
  if (!urlStr || typeof urlStr !== 'string') {
    return { type: 'empty' };
  }

  let url: URL;
  try {
    url = new URL(urlStr);
  } catch {
    // For non-HTTP custom schemes (e.g. gang://auth/confirm or exp://)
    const normalized = urlStr.replace(/^[a-zA-Z0-9_-]+:\/\//, 'http://dummy/');
    try {
      url = new URL(normalized);
    } catch {
      return { type: 'unknown' };
    }
  }

  // 1. Check query parameters
  const searchParams = url.searchParams;

  // 2. Check hash fragments
  let hashParams = new URLSearchParams();
  if (url.hash && url.hash.startsWith('#')) {
    hashParams = new URLSearchParams(url.hash.substring(1));
  }

  // Support both hash and query parameter placement for all auth indicators
  const queryError = searchParams.get('error_description') || searchParams.get('error');
  const queryErrorCode = searchParams.get('error_code');
  const hashError = hashParams.get('error_description') || hashParams.get('error');
  const hashErrorCode = hashParams.get('error_code');

  const errorDesc = hashError || queryError;
  const errorCode = hashErrorCode || queryErrorCode || 'auth_error';

  if (errorDesc) {
    const cleanErrorDesc = decodeURIComponent(errorDesc.replace(/\+/g, ' '));
    const isExpired =
      errorCode === 'otp_expired' ||
      cleanErrorDesc.toLowerCase().includes('expired') ||
      cleanErrorDesc.toLowerCase().includes('invalid');

    return {
      type: 'error',
      errorCode,
      errorDescription: cleanErrorDesc,
      isExpired,
    };
  }

  const accessToken = hashParams.get('access_token') || searchParams.get('access_token');
  const refreshToken = hashParams.get('refresh_token') || searchParams.get('refresh_token');

  if (accessToken && refreshToken) {
    return {
      type: 'tokens',
      accessToken,
      refreshToken,
    };
  }

  const code = searchParams.get('code') || hashParams.get('code');
  if (code) {
    return {
      type: 'code',
      code,
    };
  }

  return { type: 'unknown' };
}
