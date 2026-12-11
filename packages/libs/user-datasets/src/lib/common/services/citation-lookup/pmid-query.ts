import { endpoint as ServicePath } from '../../../window-context';
import { CitationLookupResult } from './CitationLookupResult';
import { CitationQueryContext, newCitationQueryFactory } from './query-base';

const URL_ROOT = ServicePath + '/pubmed/citation';

const PMID_PATTERN = /^\d+$/;

const extractPMID = (haystack: string): string => haystack.trim();

const resemblesPMID = (value: string): boolean => PMID_PATTERN.test(value);

const runLookup = async ({
  queryString,
  fetch,
}: CitationQueryContext): Promise<CitationLookupResult> => {
  const url = URL_ROOT + '?pmid=' + encodeURIComponent(queryString);

  try {
    const response = await fetch(url);

    if (response.status !== 200) {
      return {
        status: 'error',
        error: new Error(
          'unexpected response status from ncbi: ' + response.status
        ),
      };
    }

    return { status: 'success', citation: await response.text() };
  } catch (e: any) {
    return {
      status: 'error',
      error: e instanceof Error ? e : new Error(String(e)),
    };
  }
};

export const PubMedIDs = {
  extractPMID,
  resemblesPMID,
  newQuery: newCitationQueryFactory(runLookup),
} as const;
