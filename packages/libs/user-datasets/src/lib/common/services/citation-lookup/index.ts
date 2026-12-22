import { PublicationType, PublicationTypes } from '@veupathdb/vdi-client';
import { CitationLookupResult } from './CitationLookupResult';

import { DocumentObjectIdentifiers } from './doi-query';
import { PubMedIDs } from './pmid-query';
import { CitationQuery } from './query-base';

export type { CitationLookupResult } from './CitationLookupResult';

let activeQuery: CitationQuery | null = null;

export const lookupCitation = async (
  id: string,
  type: PublicationType
): Promise<CitationLookupResult> => {
  if (activeQuery) {
    activeQuery.abort();
  }

  const query = (activeQuery =
    type === PublicationTypes.PubMedID
      ? PubMedIDs.newQuery(id)
      : DocumentObjectIdentifiers.newQuery(id));

  const result = await query.start();

  if (activeQuery === query) {
    activeQuery = null;
  }

  return result;
};

export const resemblesPublicationId = (
  id: string,
  type: PublicationType
): boolean =>
  type === 'pmid'
    ? PubMedIDs.resemblesPMID(id)
    : DocumentObjectIdentifiers.resemblesDOI(id);

export const extractPublicationId = (
  id: string,
  type: PublicationType
): string | null =>
  type === 'pmid'
    ? PubMedIDs.extractPMID(id)
    : DocumentObjectIdentifiers.extractDOI(id);
