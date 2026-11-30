/**
 * GANG Network Error Classifier & Sanitizer
 * RGUKT IIIT Nuzvid (@rguktn.ac.in)
 * 
 * Translates low-level network failures, Android UnknownHostException,
 * timeouts, and Supabase Auth errors into user-friendly campus messages.
 * Never leaks raw hostnames, stack traces, or internal URLs to students.
 */

export type NetworkErrorCategory = 
  | 'DNS_FAILURE'
  | 'OFFLINE'
  | 'TIMEOUT'
  | 'RATE_LIMITED'
  | 'INVALID_OTP'
  | 'EXPIRED_OTP'
  | 'DOMAIN_RESTRICTION'
  | 'UNAUTHORIZED'
  | 'SERVER_ERROR'
  | 'UNKNOWN';

export interface ClassifiedError {
  category: NetworkErrorCategory;
  userMessage: string;
  isTransient: boolean;
  isNetworkIssue: boolean;
}

export function classifyNetworkError(error: unknown): ClassifiedError {
  if (!error) {
    return {
      category: 'UNKNOWN',
      userMessage: 'An unexpected error occurred. Please try again.',
      isTransient: false,
      isNetworkIssue: false,
    };
  }

  const rawMessage = error instanceof Error 
    ? error.message 
    : typeof error === 'string' 
    ? error 
    : JSON.stringify(error);

  const lower = rawMessage.toLowerCase();

  // 1. DNS Resolution & Host Failure (e.g. UnknownHostException on Android)
  if (
    lower.includes('unknownhostexception') ||
    lower.includes('no address associated with hostname') ||
    lower.includes('unable to resolve host') ||
    lower.includes('enotfound') ||
    lower.includes('eai_again') ||
    lower.includes('dns')
  ) {
    return {
      category: 'DNS_FAILURE',
      userMessage: 'Unable to reach campus servers. Please check your mobile data or Wi-Fi connection and try again.',
      isTransient: true,
      isNetworkIssue: true,
    };
  }

  // 2. Offline / Socket Connection Refused / Network Dropped
  if (
    lower.includes('network request failed') ||
    lower.includes('failed to connect') ||
    lower.includes('connection refused') ||
    lower.includes('econnrefused') ||
    lower.includes('econnreset') ||
    lower.includes('enetunreach') ||
    lower.includes('offline')
  ) {
    return {
      category: 'OFFLINE',
      userMessage: 'No internet connection. Please verify your mobile data or hotspot connection and retry.',
      isTransient: true,
      isNetworkIssue: true,
    };
  }

  // 3. Timeout Errors
  if (
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('etimedout') ||
    lower.includes('aborterror')
  ) {
    return {
      category: 'TIMEOUT',
      userMessage: 'Server response timed out. Please check your connection speed and try again.',
      isTransient: true,
      isNetworkIssue: true,
    };
  }

  // 4. Rate Limiting (HTTP 429 / Supabase rate limits)
  if (
    lower.includes('rate limit') ||
    lower.includes('too many requests') ||
    lower.includes('over_email_send_rate_limit') ||
    lower.includes('429')
  ) {
    return {
      category: 'RATE_LIMITED',
      userMessage: 'Too many requests in a short period. Please wait 60 seconds before requesting another code.',
      isTransient: true,
      isNetworkIssue: false,
    };
  }

  // 5. Expired OTP Token
  if (
    lower.includes('token has expired') ||
    lower.includes('otp has expired') ||
    lower.includes('expired')
  ) {
    return {
      category: 'EXPIRED_OTP',
      userMessage: 'This 6-digit verification code has expired. Tap "Resend Code" to get a fresh code.',
      isTransient: false,
      isNetworkIssue: false,
    };
  }

  // 6. Invalid / Incorrect OTP Token
  if (
    lower.includes('invalid token') ||
    lower.includes('token is invalid') ||
    lower.includes('incorrect') ||
    lower.includes('bad token') ||
    (lower.includes('token') && lower.includes('invalid'))
  ) {
    return {
      category: 'INVALID_OTP',
      userMessage: 'Invalid 6-digit code. Please verify the code sent to your @rguktn.ac.in email.',
      isTransient: false,
      isNetworkIssue: false,
    };
  }

  // 7. Domain Restriction
  if (lower.includes('rguktn.ac.in') || lower.includes('domain')) {
    return {
      category: 'DOMAIN_RESTRICTION',
      userMessage: 'Access restricted: Strictly only @rguktn.ac.in institutional emails are permitted.',
      isTransient: false,
      isNetworkIssue: false,
    };
  }

  // 8. General 5xx Server Errors
  if (lower.includes('500') || lower.includes('502') || lower.includes('503') || lower.includes('504')) {
    return {
      category: 'SERVER_ERROR',
      userMessage: 'Campus server is temporarily unavailable. Please retry in a few moments.',
      isTransient: true,
      isNetworkIssue: true,
    };
  }

  // Fallback for general errors
  return {
    category: 'UNKNOWN',
    userMessage: rawMessage.length < 120 && !rawMessage.includes('http') && !rawMessage.includes('supabase')
      ? rawMessage
      : 'Something went wrong. Please check your connection and try again.',
    isTransient: false,
    isNetworkIssue: false,
  };
}

export function getFriendlyErrorMessage(error: unknown, fallbackMessage = 'An unexpected error occurred.'): string {
  if (!error) return fallbackMessage;
  const classified = classifyNetworkError(error);
  return classified.userMessage || fallbackMessage;
}

export function isNetworkOrDnsError(error: unknown): boolean {
  if (!error) return false;
  const classified = classifyNetworkError(error);
  return classified.isNetworkIssue;
}
