import { ifDefined } from './ergonomics';

export class IllegalStateError extends Error {
  override readonly name = 'IllegalStateError';

  constructor(message: string, cause?: unknown) {
    super(
      'illegal state: ' + message,
      ifDefined(cause, (_) => ({ cause }))
    );
  }
}

export const wrapError = (e: unknown): Error =>
  e instanceof Error ? e : new Error(String(e));
