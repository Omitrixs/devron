export interface HealthResponse {
  readonly success: true;
  readonly data: {
    readonly service: 'devron-api';
    readonly status: 'ok';
  };
}

export type ApiErrorCode =
  | 'CONFIGURATION_ERROR'
  | 'TIMEOUT'
  | 'REQUEST_CANCELLED'
  | 'NETWORK_ERROR'
  | 'HTTP_ERROR'
  | 'INVALID_RESPONSE';

export interface ApiErrorDetails {
  readonly code: ApiErrorCode;
  readonly message: string;
  readonly status?: number;
}

export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly status?: number;

  constructor(details: ApiErrorDetails) {
    super(details.message);

    this.name = 'ApiError';
    this.code = details.code;

    if (details.status !== undefined) {
      this.status = details.status;
    }
  }
}
