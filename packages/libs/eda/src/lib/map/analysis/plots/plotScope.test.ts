import { isRight } from 'fp-ts/lib/Either';
import {
  DEFAULT_PLOT_SCOPE,
  PlotScope,
  isSelectionScopeEmpty,
  plotScopeParts,
} from './plotScope';

describe('plotScopeParts', () => {
  it('has no parts for all data without the time window', () => {
    expect(plotScopeParts({ extent: 'all', includeTimeWindow: false })).toEqual(
      []
    );
  });

  it.each([
    ['all', ['timeWindow']],
    ['viewport', ['timeWindow', 'viewport']],
    ['selection', ['timeWindow', 'selection']],
  ] as const)('%s with the time window', (extent, expected) => {
    expect(plotScopeParts({ extent, includeTimeWindow: true })).toEqual(
      expected
    );
  });

  it.each([
    ['viewport', ['viewport']],
    ['selection', ['selection']],
  ] as const)('%s without the time window', (extent, expected) => {
    expect(plotScopeParts({ extent, includeTimeWindow: false })).toEqual(
      expected
    );
  });

  it('returns the same array for the same scope (callers need stable lists)', () => {
    expect(
      plotScopeParts({ extent: 'viewport', includeTimeWindow: true })
    ).toBe(plotScopeParts({ extent: 'viewport', includeTimeWindow: true }));
  });
});

describe('isSelectionScopeEmpty', () => {
  const selectionScope: PlotScope = {
    extent: 'selection',
    includeTimeWindow: true,
  };

  it('is true for selection scope with no selection', () => {
    expect(
      isSelectionScopeEmpty(selectionScope, { selection: undefined })
    ).toBe(true);
    expect(
      isSelectionScopeEmpty(selectionScope, {
        selection: { geoEntityId: 'e', prefixes: [] },
      })
    ).toBe(true);
  });

  it('is false when something is selected', () => {
    expect(
      isSelectionScopeEmpty(selectionScope, {
        selection: { geoEntityId: 'e', prefixes: ['u4'] },
      })
    ).toBe(false);
  });

  it('is false for the other scopes whatever the selection', () => {
    expect(
      isSelectionScopeEmpty(DEFAULT_PLOT_SCOPE, { selection: undefined })
    ).toBe(false);
    expect(
      isSelectionScopeEmpty(
        { extent: 'viewport', includeTimeWindow: false },
        { selection: undefined }
      )
    ).toBe(false);
  });
});

describe('PlotScope codec', () => {
  it('accepts the default and rejects unknown extents', () => {
    expect(isRight(PlotScope.decode(DEFAULT_PLOT_SCOPE))).toBe(true);
    expect(
      isRight(PlotScope.decode({ extent: 'galaxy', includeTimeWindow: true }))
    ).toBe(false);
  });
});
