import { intersection, literal, partial, record, string, type, TypeOf } from 'io-ts';
import { stringArray } from '../../common/utility-types';
import { ErrorCodes } from './error-codes';

const validationInfo = type({
  general: stringArray,
  byKey: record(string, stringArray),
});

export const validationError = intersection([
  type({
    status: literal(ErrorCodes.InvalidInput),
    errors: validationInfo,
  }),
  partial({ message: string }),
]);

export type ValidationInfo = TypeOf<typeof validationInfo>;
export type ValidationError = TypeOf<typeof validationError>;
