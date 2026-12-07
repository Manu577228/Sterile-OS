export type TransactionErrorCode = 'STALE_REVISION' | 'INVALID_TRANSITION';

export class TransactionError extends Error {
  constructor(
    public readonly code: TransactionErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'TransactionError';
  }
}
