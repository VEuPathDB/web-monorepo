import * as io from 'io-ts';
import { errorUnion } from './container-core/service-error-union';

export type PutShareReceiptResponse = io.TypeOf<typeof putShareReceiptResponse>;
export const putShareReceiptResponse = io.union([ io.undefined, errorUnion ]);
