import { apiConfig } from './config';
import { ApiError, type HealthResponse } from './types';

const REQUEST_TIMEOUT_MS = 5_000;
const HEALTH_ENDPOINT = '/api/v1/health';

interface RequestOptions {
  readonly signal?: AbortSignal;
}

function isHealthResponse(value: unknown): value is HealthResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const response = value as Record<string, unknown>;

  if (response.success !== true) {
    return false;
  }

  if (typeof response.data !== 'object' || response.data === null) {
    return false;
  }

  const data = response.data as Record<string, unknown>;

  return data.service === 'devron-api' && data.status === 'ok';
}

function getAbortError(
  timedOut: boolean,
  externallyCancelled: boolean,
  externalSignal?: AbortSignal,
): ApiError | undefined {
  if (timedOut) {
    return new ApiError({
      code: 'TIMEOUT',
      message: 'The API request exceeded the five-second timeout.',
    });
  }

  if (externallyCancelled || externalSignal?.aborted) {
    return new ApiError({
      code: 'REQUEST_CANCELLED',
      message: 'The API request was cancelled.',
    });
  }

  return undefined;
}

function isJsonContentType(contentType: string | null): boolean {
  if (!contentType) {
    return false;
  }

  const mediaType = contentType.split(';', 1)[0]?.trim().toLowerCase();

  return (
    mediaType === 'application/json' ||
    (mediaType?.startsWith('application/') === true && mediaType.endsWith('+json'))
  );
}

export async function checkApiHealth(options: RequestOptions = {}): Promise<HealthResponse> {
  const baseUrl = apiConfig.baseUrl;

  if (!baseUrl) {
    throw new ApiError({
      code: 'CONFIGURATION_ERROR',
      message: 'The API base URL is not configured.',
    });
  }

  const { signal: externalSignal } = options;

  if (externalSignal?.aborted) {
    throw new ApiError({
      code: 'REQUEST_CANCELLED',
      message: 'The API request was cancelled before it started.',
    });
  }

  const controller = new AbortController();

  let timedOut = false;
  let externallyCancelled = false;

  const handleExternalAbort = (): void => {
    externallyCancelled = true;
    controller.abort();
  };

  externalSignal?.addEventListener('abort', handleExternalAbort, {
    once: true,
  });

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    const endpointUrl = new URL(HEALTH_ENDPOINT, baseUrl);

    const response = await fetch(endpointUrl, {
      method: 'GET',
      credentials: 'omit',
      redirect: 'error',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (response.status !== 200) {
      throw new ApiError({
        code: 'HTTP_ERROR',
        message: `The API returned HTTP ${response.status}.`,
        status: response.status,
      });
    }

    if (!isJsonContentType(response.headers.get('content-type'))) {
      throw new ApiError({
        code: 'INVALID_RESPONSE',
        message: 'The API returned an unsupported content type.',
        status: response.status,
      });
    }

    let payload: unknown;

    try {
      payload = await response.json();
    } catch {
      const abortError = getAbortError(timedOut, externallyCancelled, externalSignal);

      if (abortError) {
        throw abortError;
      }

      throw new ApiError({
        code: 'INVALID_RESPONSE',
        message: 'The API returned malformed JSON.',
        status: response.status,
      });
    }

    if (!isHealthResponse(payload)) {
      throw new ApiError({
        code: 'INVALID_RESPONSE',
        message: 'The API returned an invalid health response.',
        status: response.status,
      });
    }

    return payload;
  } catch (error: unknown) {
    if (error instanceof ApiError) {
      throw error;
    }

    const abortError = getAbortError(timedOut, externallyCancelled, externalSignal);

    if (abortError) {
      throw abortError;
    }

    throw new ApiError({
      code: 'NETWORK_ERROR',
      message: 'Unable to communicate with the API server.',
    });
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', handleExternalAbort);
  }
}
