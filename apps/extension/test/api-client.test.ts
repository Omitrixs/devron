import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { checkApiHealth } from '../src/services/api/client';
import { ApiError } from '../src/services/api/types';

const mockApiConfig = vi.hoisted(() => ({
  baseUrl: 'https://api.example.test' as string | undefined,
}));

vi.mock('../src/services/api/config', () => ({
  apiConfig: mockApiConfig,
}));

const API_BASE_URL = 'https://api.example.test';
const HEALTH_URL = `${API_BASE_URL}/api/v1/health`;

const HEALTH_RESPONSE = {
  success: true,
  data: {
    service: 'devron-api',
    status: 'ok',
  },
} as const;

function createHealthResponse(body: unknown = HEALTH_RESPONSE, init: ResponseInit = {}): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    ...init,
  });
}

async function captureApiError(
  request: Promise<unknown>,
  expectedCode: ApiError['code'],
): Promise<ApiError> {
  let caughtError: unknown;

  try {
    await request;
  } catch (error: unknown) {
    caughtError = error;
  }

  expect(caughtError).toBeInstanceOf(ApiError);
  expect(caughtError).toMatchObject({
    code: expectedCode,
  });

  return caughtError as ApiError;
}

describe('checkApiHealth', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    mockApiConfig.baseUrl = API_BASE_URL;
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe('configuration', () => {
    it('rejects a missing API base URL without making a request', async () => {
      mockApiConfig.baseUrl = undefined;

      await captureApiError(checkApiHealth(), 'CONFIGURATION_ERROR');

      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe('successful requests', () => {
    it('returns a valid health response', async () => {
      fetchMock.mockResolvedValue(createHealthResponse());

      await expect(checkApiHealth()).resolves.toEqual(HEALTH_RESPONSE);
    });

    it('requests the correct endpoint using secure request options', async () => {
      fetchMock.mockResolvedValue(createHealthResponse());

      await checkApiHealth();

      expect(fetchMock).toHaveBeenCalledOnce();

      const [input, init] = fetchMock.mock.calls[0] ?? [];

      expect(input).toEqual(new URL(HEALTH_URL));
      expect(init).toMatchObject({
        method: 'GET',
        credentials: 'omit',
        redirect: 'error',
        headers: {
          Accept: 'application/json',
        },
      });
      expect(init?.signal).toBeInstanceOf(AbortSignal);
    });
  });

  describe('HTTP errors', () => {
    it.each([201, 204, 400, 401, 403, 404, 500, 503])(
      'rejects HTTP %i responses',
      async (status) => {
        fetchMock.mockResolvedValue(
          new Response(null, {
            status,
          }),
        );

        const error = await captureApiError(checkApiHealth(), 'HTTP_ERROR');

        expect(error.status).toBe(status);
      },
    );
  });

  describe('content type validation', () => {
    it.each([
      ['missing content type', null],
      ['plain text', 'text/plain'],
      ['HTML', 'text/html'],
      ['generic binary data', 'application/octet-stream'],
    ])('rejects %s', async (_label, contentType) => {
      fetchMock.mockResolvedValue(
        new Response(JSON.stringify(HEALTH_RESPONSE), {
          status: 200,
          headers: contentType ? { 'Content-Type': contentType } : {},
        }),
      );

      const error = await captureApiError(checkApiHealth(), 'INVALID_RESPONSE');

      expect(error.status).toBe(200);
    });

    it.each(['application/json', 'application/json; charset=utf-8', 'application/problem+json'])(
      'accepts JSON content type %s',
      async (contentType) => {
        fetchMock.mockResolvedValue(
          createHealthResponse(HEALTH_RESPONSE, {
            headers: {
              'Content-Type': contentType,
            },
          }),
        );

        await expect(checkApiHealth()).resolves.toEqual(HEALTH_RESPONSE);
      },
    );
  });

  describe('JSON parsing and response validation', () => {
    it('rejects malformed JSON', async () => {
      fetchMock.mockResolvedValue(
        new Response('{invalid-json', {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
          },
        }),
      );

      await captureApiError(checkApiHealth(), 'INVALID_RESPONSE');
    });

    it.each([
      ['incorrect success flag', { ...HEALTH_RESPONSE, success: false }],
      [
        'incorrect service',
        {
          ...HEALTH_RESPONSE,
          data: {
            ...HEALTH_RESPONSE.data,
            service: 'another-service',
          },
        },
      ],
      [
        'incorrect status',
        {
          ...HEALTH_RESPONSE,
          data: {
            ...HEALTH_RESPONSE.data,
            status: 'degraded',
          },
        },
      ],
      ['missing data', { success: true }],
      ['null response', null],
      ['array response', []],
      ['primitive response', 'healthy'],
    ])('rejects %s', async (_label, body) => {
      fetchMock.mockResolvedValue(createHealthResponse(body));

      await captureApiError(checkApiHealth(), 'INVALID_RESPONSE');
    });
  });

  describe('network errors', () => {
    it('normalizes fetch failures', async () => {
      fetchMock.mockRejectedValue(new TypeError('Network unavailable'));

      await captureApiError(checkApiHealth(), 'NETWORK_ERROR');
    });

    it('normalizes redirect failures as network errors', async () => {
      fetchMock.mockRejectedValue(new TypeError('Redirect was rejected'));

      await captureApiError(checkApiHealth(), 'NETWORK_ERROR');
    });
  });

  describe('request cancellation', () => {
    it('rejects a request when the signal is already aborted', async () => {
      const controller = new AbortController();
      controller.abort();

      await captureApiError(
        checkApiHealth({
          signal: controller.signal,
        }),
        'REQUEST_CANCELLED',
      );

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('distinguishes external cancellation from a network failure', async () => {
      const controller = new AbortController();

      fetchMock.mockImplementation(
        (_input, init) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener(
              'abort',
              () => reject(new DOMException('Aborted', 'AbortError')),
              { once: true },
            );
          }),
      );

      const request = checkApiHealth({
        signal: controller.signal,
      });

      const errorPromise = captureApiError(request, 'REQUEST_CANCELLED');

      controller.abort();

      await errorPromise;
    });

    it('supports external cancellation during response body parsing', async () => {
      const controller = new AbortController();

      let markBodyParsingStarted: (() => void) | undefined;

      const bodyParsingStarted = new Promise<void>((resolve) => {
        markBodyParsingStarted = resolve;
      });

      fetchMock.mockImplementation((_input, init) => {
        const response = createHealthResponse();

        vi.spyOn(response, 'json').mockImplementation(
          () =>
            new Promise<unknown>((_resolve, reject) => {
              markBodyParsingStarted?.();

              init?.signal?.addEventListener(
                'abort',
                () => reject(new DOMException('Aborted', 'AbortError')),
                { once: true },
              );
            }),
        );

        return Promise.resolve(response);
      });

      const request = checkApiHealth({
        signal: controller.signal,
      });

      const errorPromise = captureApiError(request, 'REQUEST_CANCELLED');

      await bodyParsingStarted;
      controller.abort();

      await errorPromise;
    });
  });

  describe('timeouts', () => {
    it('rejects requests that exceed five seconds', async () => {
      vi.useFakeTimers();

      fetchMock.mockImplementation(
        (_input, init) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener(
              'abort',
              () => reject(new DOMException('Aborted', 'AbortError')),
              { once: true },
            );
          }),
      );

      const request = checkApiHealth();
      const errorPromise = captureApiError(request, 'TIMEOUT');

      await vi.advanceTimersByTimeAsync(5_000);

      await errorPromise;
    });

    it('times out when response body parsing exceeds five seconds', async () => {
      vi.useFakeTimers();

      let markBodyParsingStarted: (() => void) | undefined;

      const bodyParsingStarted = new Promise<void>((resolve) => {
        markBodyParsingStarted = resolve;
      });

      fetchMock.mockImplementation((_input, init) => {
        const response = createHealthResponse();

        vi.spyOn(response, 'json').mockImplementation(
          () =>
            new Promise<unknown>((_resolve, reject) => {
              markBodyParsingStarted?.();

              init?.signal?.addEventListener(
                'abort',
                () => reject(new DOMException('Aborted', 'AbortError')),
                { once: true },
              );
            }),
        );

        return Promise.resolve(response);
      });

      const request = checkApiHealth();
      const errorPromise = captureApiError(request, 'TIMEOUT');

      await bodyParsingStarted;
      await vi.advanceTimersByTimeAsync(5_000);

      await errorPromise;
    });
  });

  describe('resource cleanup', () => {
    it('removes the external abort listener after a successful request', async () => {
      const controller = new AbortController();

      const removeEventListenerSpy = vi.spyOn(controller.signal, 'removeEventListener');

      fetchMock.mockResolvedValue(createHealthResponse());

      await checkApiHealth({
        signal: controller.signal,
      });

      expect(removeEventListenerSpy).toHaveBeenCalledWith('abort', expect.any(Function));
    });

    it('clears the exact timeout created for the request', async () => {
      const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
      const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');

      fetchMock.mockResolvedValue(createHealthResponse());

      await checkApiHealth();

      expect(setTimeoutSpy).toHaveBeenCalledOnce();
      expect(clearTimeoutSpy).toHaveBeenCalledOnce();

      const timeoutHandle = setTimeoutSpy.mock.results[0]?.value;

      expect(timeoutHandle).toBeDefined();
      expect(clearTimeoutSpy).toHaveBeenCalledWith(timeoutHandle);
    });
  });
});
