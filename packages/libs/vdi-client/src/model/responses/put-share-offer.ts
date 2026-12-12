import * as io from 'io-ts';
import { errorUnion } from './container-core/service-error-union';

export type PutShareOfferResponse = io.TypeOf<typeof putShareOfferResponse>;
export const putShareOfferResponse = io.union([ io.undefined, errorUnion ]);
