import { boolean, partial, TypeOf } from 'io-ts';

export type MetadataContentFlags = TypeOf<typeof metaContentFlags>;
export const metaContentFlags = partial({
  hasDatasetCharacteristics: boolean,
  hasDataDisclaimer: boolean,
  hasDatasetSources: boolean,
  hasOrganismData: boolean,
  hasPublications: boolean,
});

