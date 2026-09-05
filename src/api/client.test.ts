import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { api, ApiError, setAuthHandlers, setAuthTokens } from '@/api/client';

// client.ts pulls in constants/config.ts, which imports expo-constants + react-native.
// Stubbing the module keeps this test on pure logic — Vitest's plain Node environment
// can't parse react-native's Flow source (ai/TESTING.md: "no native mocking is needed"
// because nothing RN-touching is actually evaluated). vi.mock calls are hoisted above
// imports by Vitest's transform, so ordering here is just for readability.
vi.mock('@/constants/config', () => ({
  API_BASE_URL: 'https://api.test',
  API_TIMEOUT_MS: 5000,
}));

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

describe('client 401 -> refresh -> retry-once', () => {
  let refreshCalls: number;
  let refreshFailedCalls: number;

  beforeEach(() => {
    refreshCalls = 0;
    refreshFailedCalls = 0;
    setAuthTokens({ accessToken: 'expired', refreshToken: 'refresh-1' });
    setAuthHandlers({
      onTokensRefreshed: () => {},
      onRefreshFailed: () => {
        refreshFailedCalls += 1;
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    setAuthTokens(null);
  });

  it('six concurrent 401s trigger exactly one refresh call, and all six succeed', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('/auth/refresh')) {
        refreshCalls += 1;
        return jsonResponse(200, { accessToken: 'fresh', refreshToken: 'refresh-2' });
      }
      const authHeader = new Headers(init?.headers).get('Authorization');
      if (authHeader === 'Bearer fresh') {
        return jsonResponse(200, { ok: true, url });
      }
      return jsonResponse(401, { message: 'Access token expired' });
    });
    vi.stubGlobal('fetch', fetchMock);

    const results = await Promise.all(Array.from({ length: 6 }, (_, i) => api.get(`/thing-${i}`)));

    expect(refreshCalls).toBe(1);
    expect(results).toHaveLength(6);
    expect(refreshFailedCalls).toBe(0);
  });

  it('does not refresh at all for a request that never 401s', async () => {
    const fetchMock = vi.fn(async () => jsonResponse(200, { ok: true }));
    vi.stubGlobal('fetch', fetchMock);

    await api.get('/thing');

    expect(refreshCalls).toBe(0);
  });

  it('a failed refresh signs the user out and rejects the original request, with no infinite loop', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/auth/refresh')) {
        refreshCalls += 1;
        // Reuse-detection style failure — the presented refresh token is no longer valid.
        return jsonResponse(401, { message: 'Refresh token revoked' });
      }
      return jsonResponse(401, { message: 'Access token expired' });
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(api.get('/thing')).rejects.toBeInstanceOf(ApiError);

    expect(refreshCalls).toBe(1);
    expect(refreshFailedCalls).toBe(1);
    // One 401 on the original request, one refresh attempt — never a retry loop.
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('skips the refresh flow entirely for auth endpoints (skipAuth)', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/auth/login')) {
        return jsonResponse(401, { message: 'Invalid email or password' });
      }
      if (url.includes('/auth/refresh')) {
        refreshCalls += 1;
      }
      return jsonResponse(200, {});
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(api.post('/auth/login', { email: 'a@b.com', password: 'x' }, { skipAuth: true })).rejects.toThrow();

    expect(refreshCalls).toBe(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
