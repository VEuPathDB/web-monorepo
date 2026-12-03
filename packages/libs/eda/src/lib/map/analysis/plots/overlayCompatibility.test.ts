import { isVariableIn, plotInputSelections } from './overlayCompatibility';

describe('plotInputSelections', () => {
  it("keeps the plot's variable inputs and leaves out the overlay", () => {
    expect(
      plotInputSelections({
        xAxisVariable: { entityId: 'e', variableId: 'x' },
        overlayVariable: { entityId: 'e', variableId: 'o' },
        facetVariable: undefined,
        valueSpec: 'count',
        binWidth: 3,
      })
    ).toEqual({ xAxisVariable: { entityId: 'e', variableId: 'x' } });
  });

  it('is empty for a configuration that is not an object', () => {
    expect(plotInputSelections(undefined)).toEqual({});
  });
});

describe('isVariableIn', () => {
  const list = [{ entityId: 'e', variableId: 'a' }];
  it('matches by entity and variable id', () => {
    expect(isVariableIn({ entityId: 'e', variableId: 'a' }, list)).toBe(true);
    expect(isVariableIn({ entityId: 'f', variableId: 'a' }, list)).toBe(false);
    expect(isVariableIn(undefined, list)).toBe(false);
  });
});
