import { intersection, partial, readonlyArray, string, type, TypeOf } from 'io-ts';

const described = partial({ description: string });

export type BioprojectId = TypeOf<typeof bioprojectId>;
const bioprojectId = intersection([ type({ id: string }), described ]);

export type Hyperlink = TypeOf<typeof datasetHyperlink>;
const datasetHyperlink = intersection([ type({ url: string }), described ]);

export type DOI = TypeOf<typeof doiReference>;
const doiReference = intersection([ type({ doi: string }), described ]);

export type ExternalIdentifiers = TypeOf<typeof externalIdentifiers>;
export const externalIdentifiers = partial({
  dois: readonlyArray(doiReference),
  hyperlinks: readonlyArray(datasetHyperlink),
  bioprojectIds: readonlyArray(bioprojectId),
});

