import { AsyncFunc, Func, Nullable, using } from '../../../util';
import IllegalStateError from '../../../util/IllegalStateError';
import { CitationLookupResult } from './CitationLookupResult';

export type CitationQuery = {
  start(): Promise<CitationLookupResult>;
  abort(reason?: string): void;
};

export type CitationQueryContext = {
  readonly queryString: string;
  readonly fetch: typeof window.fetch;
};

export const newCitationQueryFactory = (
  runLookup: AsyncFunc<CitationQueryContext, CitationLookupResult>
): Func<string, CitationQuery> => {
  return (queryString) => {
    let started = false;

    const controller = new AbortController();

    const fetch: typeof window.fetch = (input, init) =>
      window.fetch(input, {
        ...init,
        signal: controller.signal,
      });

    return Object.freeze<CitationQuery>({
      start: (): Promise<CitationLookupResult> => {
        if (started)
          throw new IllegalStateError(
            'called start on a citation query that was already in progress'
          );

        started = true;
        return runLookup({ queryString, fetch });
      },

      abort: () => controller.abort(),
    });
  };
};
