/**
 * GANG Resilient Fetch Client
 * RGUKT IIIT Nuzvid (@rguktn.ac.in)
 * 
 * Provides automated retry with exponential backoff and jitter for transient network failures,
 * Android UnknownHostException DNS hiccups, socket disconnects, and mobile hotspot fluctuations.
 */

import { classifyNetworkError } from './networkErrors';

interface ResilientFetchOptions {
  maxRetries?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  timeoutMs?: number;
}

const DEFAULT_OPTIONS: Required<ResilientFetchOptions> = {
  maxRetries: 3,
  initialDelayMs: 400,
  maxDelayMs: 2500,
  timeoutMs: 18000,
};

function isRetryableError(error: unknown): boolean {
  if (!error) return false;
  const classified = classifyNetworkError(error);
  return classified.isTransient || classified.isNetworkIssue;
}

function isRetryableStatusCode(status: number): boolean {
  return [408, 429, 500, 502, 503, 504, 520, 521, 522, 524].includes(status);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function resilientFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
  options?: ResilientFetchOptions
): Promise<Response> {
  const config = { ...DEFAULT_OPTIONS, ...options };
  let lastError: unknown = null;

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    // Timeout setup via AbortController
    const controller = new AbortController();
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    if (config.timeoutMs > 0) {
      timeoutId = setTimeout(() => {
        controller.abort(new Error('Network request timed out'));
      }, config.timeoutMs);
    }

    // Link caller signal if provided
    if (init?.signal) {
      if (init.signal.aborted) {
        if (timeoutId) clearTimeout(timeoutId);
        controller.abort(init.signal.reason);
      } else {
        init.signal.addEventListener('abort', () => {
          if (timeoutId) clearTimeout(timeoutId);
          controller.abort(init.signal?.reason);
        });
      }
    }

    const mergedInit: RequestInit = {
      ...init,
      signal: controller.signal,
    };

    try {
      const response = await fetch(input, mergedInit);
      if (timeoutId) clearTimeout(timeoutId);

      // If response is a retryable server error and we have attempts left, retry
      if (isRetryableStatusCode(response.status) && attempt < config.maxRetries) {
        lastError = new Error(`Server returned temporary status ${response.status}`);
        const backoff = Math.min(
          config.maxDelayMs,
          config.initialDelayMs * Math.pow(2, attempt) + Math.random() * 200
        );
        await delay(backoff);
        continue;
      }

      return response;
    } catch (err: unknown) {
      if (timeoutId) clearTimeout(timeoutId);
      lastError = err;

      // If caller aborted explicitly, do not retry
      if (init?.signal?.aborted) {
        throw err;
      }

      const shouldRetry = isRetryableError(err) && attempt < config.maxRetries;

      if (shouldRetry) {
        const backoff = Math.min(
          config.maxDelayMs,
          config.initialDelayMs * Math.pow(2, attempt) + Math.random() * 200
        );
        await delay(backoff);
        continue;
      }

      break;
    }
  }

  // If all attempts failed, throw a sanitized error
  const classified = classifyNetworkError(lastError);
  const cleanError = new Error(classified.userMessage);
  (cleanError as any).category = classified.category;
  (cleanError as any).isNetworkIssue = classified.isNetworkIssue;
  (cleanError as any).originalError = lastError;

  throw cleanError;
}
