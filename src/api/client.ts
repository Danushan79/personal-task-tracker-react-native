import { API_BASE_URL, API_TIMEOUT_MS } from '@/constants/config';
import type { AuthTokens } from '@/types/api';

export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/** A concrete, typed query-params object — e.g. `ListTasksParams`. */
export type QueryParams = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** Query string parameters; undefined and null values are dropped. */
  params?: QueryParams;
  /** Skip the Authorization header and the 401 refresh flow — used by the auth endpoints themselves. */
  skipAuth?: boolean;
}

function buildUrl(path: string, params?: RequestOptions['params']): string {
  const url = new URL(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`);

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  }

  return url.toString();
}

// Set by AuthProvider on sign-in/restore/refresh — the client is not a hook, so this
// cannot live in React state (ai/ARCHITECTURE.md "Auth and the API client").
let accessToken: string | null = null;
let refreshToken: string | null = null;
let onTokensRefreshed: ((tokens: AuthTokens) => void) | null = null;
let onRefreshFailed: (() => void) | null = null;

export function setAuthTokens(tokens: AuthTokens | null): void {
  accessToken = tokens?.accessToken ?? null;
  refreshToken = tokens?.refreshToken ?? null;
}

export function setAuthHandlers(handlers: {
  onTokensRefreshed: (tokens: AuthTokens) => void;
  onRefreshFailed: () => void;
}): void {
  onTokensRefreshed = handlers.onTokensRefreshed;
  onRefreshFailed = handlers.onRefreshFailed;
}

/**
 * Thin fetch wrapper: JSON in, JSON out, timeouts, and backend error envelopes
 * ({ status, message, details }) surfaced as ApiError.
 */
async function rawRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, params, headers, signal, skipAuth, ...rest } = options;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  signal?.addEventListener('abort', () => controller.abort());

  try {
    // FormData (multipart uploads) must not be JSON-stringified, and fetch needs to set its
    // own Content-Type so the multipart boundary is included.
    const isFormData = body instanceof FormData;

    const response = await fetch(buildUrl(path, params), {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body === undefined || isFormData ? {} : { 'Content-Type': 'application/json' }),
        'X-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone,
        ...(accessToken && !skipAuth ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers,
      },
      ...(body === undefined ? {} : { body: isFormData ? (body as FormData) : JSON.stringify(body) }),
    });

    const isJson = response.headers.get('content-type')?.includes('application/json') ?? false;
    const payload: unknown = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const envelope = payload as { message?: string; details?: unknown };
      throw new ApiError(
        response.status,
        envelope?.message ?? `Request failed with status ${response.status}`,
        envelope?.details,
      );
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError(408, 'Request timed out');
    }
    throw new ApiError(0, 'Network request failed. Is the API running?');
  } finally {
    clearTimeout(timeout);
  }
}

// Single-flight refresh: concurrent 401s must share one refresh call, or rotation
// (ai/API_CONTRACT.md §2) revokes the whole token family when a stale one is replayed.
let refreshPromise: Promise<string> | null = null;

function refreshOnce(): Promise<string> {
  refreshPromise ??= doRefresh().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

async function doRefresh(): Promise<string> {
  if (!refreshToken) {
    onRefreshFailed?.();
    throw new ApiError(401, 'No refresh token');
  }

  try {
    const tokens = await rawRequest<AuthTokens>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
      skipAuth: true,
    });
    setAuthTokens(tokens);
    onTokensRefreshed?.(tokens);
    return tokens.accessToken;
  } catch (error) {
    setAuthTokens(null);
    onRefreshFailed?.();
    throw error;
  }
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  try {
    return await rawRequest<T>(path, options);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && !options.skipAuth && refreshToken) {
      const refreshed = await refreshOnce().catch(() => null);
      if (refreshed) {
        return rawRequest<T>(path, options);
      }
    }
    throw error;
  }
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PUT', body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'DELETE' }),
};
