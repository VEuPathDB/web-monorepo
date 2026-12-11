import { Nullable, requireValue, using } from '../../../util';
import IllegalStateError from '../../../util/IllegalStateError';
import { CitationLookupResult } from './CitationLookupResult';
import { CitationQueryContext, newCitationQueryFactory } from './query-base';

const DOI_URL_ROOT =
  'https://citation.doi.org/format?style=modern-language-association';

const DOI_EXTRACTION_PATTERN = /^(?:.+?\/)?(10\.\d{2,}\/.{2,}?)\/?$/;

const extractDOI = (haystack: string): Nullable<string> =>
  using(DOI_EXTRACTION_PATTERN.exec(haystack), (match) => {
    if (match == null) return null;

    if (match.length !== 2)
      throw new IllegalStateError(
        'doi regex search returned an unexpected number of results'
      );

    return match[1];
  });

const resemblesDOI = (value: string): boolean =>
  DOI_EXTRACTION_PATTERN.test(value);

const runLookupQuery = async ({
  queryString,
  fetch,
}: CitationQueryContext): Promise<CitationLookupResult> => {
  const url =
    DOI_URL_ROOT +
    '&doi=' +
    encodeURIComponent(
      requireValue(
        extractDOI(queryString),
        () =>
          new Error(
            'attempted to fetch citation for invalid doi string: ' + queryString
          )
      )
    );

  try {
    const response = await fetch(url);

    if (response.status === 404) {
      return { status: 'not-found' };
    }

    if (response.status < 200 || response.status > 299) {
      return {
        status: 'error',
        error: new Error(
          'unexpected response status from doi.org: ' + response.status
        ),
      };
    }

    return {
      status: 'success',
      citation: await response.text(),
    };
  } catch (e: any) {
    return {
      status: 'error',
      error: e instanceof Error ? e : new Error(String(e)),
    };
  }
};

export const DocumentObjectIdentifiers = {
  extractDOI,
  resemblesDOI,
  newQuery: newCitationQueryFactory(runLookupQuery),
} as const;
