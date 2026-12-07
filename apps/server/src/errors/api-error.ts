export type ApiErrorCode =
  | 'INVALID_IDEMPOTENCY_KEY'
  | 'IDEMPOTENCY_CONFLICT'
  | 'IDEMPOTENCY_CAPACITY_REACHED'
  | 'INVALID_COMMAND'
  | 'INVALID_SESSION'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'STALE_REVISION'
  | 'INVALID_TRANSITION'
  | 'SESSION_NOT_FOUND'
  | 'SIMULATION_DISABLED'
  | 'INTERNAL_ERROR';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorResponse(error: ApiError) {
  return {
    error: error.message,
    code: error.code,
  };
}
