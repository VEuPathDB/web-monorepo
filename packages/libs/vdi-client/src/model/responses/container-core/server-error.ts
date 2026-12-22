import { intersection, literal, partial, string, type, TypeOf } from 'io-ts';
import { ErrorCodes } from './error-codes';

export const serverError = intersection([
  type({
    status: literal(ErrorCodes.InternalServerError),
    requestId: string,
  }),
  partial({ message: string }),
]);

export type ServerError = TypeOf<typeof serverError>;
