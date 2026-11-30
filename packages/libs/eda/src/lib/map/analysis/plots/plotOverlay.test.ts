import { OverlayConfig } from '../../../core';
import { VariableDescriptor } from '../../../core/types/variable';
import { toVariableTreeNode } from '../../../core/derivedVariables/metadata';
import {
  derivedVariableOverlayConfig,
  isDerivedVariable,
  resolveOverlay,
} from './plotOverlay';

const region: VariableDescriptor = {
  entityId: 'ENT_region',
  variableId: 'dv-1',
};

const marker: OverlayConfig = {
  overlayType: 'categorical',
  overlayVariable: { entityId: 'ENT_shop', variableId: 'species' },
  overlayValues: ['a', 'b'],
};

describe('derivedVariableOverlayConfig', () => {
  it('builds a categorical config from the vocabulary', () => {
    expect(derivedVariableOverlayConfig(region, ['East', 'West'])).toEqual({
      overlayType: 'categorical',
      overlayVariable: region,
      overlayValues: ['East', 'West'],
    });
  });

  it('is still valid for a single level', () => {
    expect(derivedVariableOverlayConfig(region, ['Everything else'])).toEqual({
      overlayType: 'categorical',
      overlayVariable: region,
      overlayValues: ['Everything else'],
    });
  });
});

describe('resolveOverlay', () => {
  const derived = [{ descriptor: region, vocabulary: ['East', 'West'] }];

  it('returns no overlay and no note for none', () => {
    expect(resolveOverlay({ kind: 'none' }, marker, derived)).toEqual({
      overlayConfig: undefined,
    });
  });

  it('follows the live marker overlay config', () => {
    expect(resolveOverlay({ kind: 'marker' }, marker, derived)).toEqual({
      overlayConfig: marker,
    });
  });

  it('explains when the marker has no usable overlay', () => {
    const result = resolveOverlay({ kind: 'marker' }, undefined, derived);
    expect(result.overlayConfig).toBeUndefined();
    expect(result.note).toEqual(expect.any(String));
  });

  it('builds the config for an existing derived variable', () => {
    expect(
      resolveOverlay({ kind: 'derived', variable: region }, marker, derived)
    ).toEqual({
      overlayConfig: derivedVariableOverlayConfig(region, ['East', 'West']),
    });
  });

  it('falls back to no overlay, with a note, when the variable is gone', () => {
    const result = resolveOverlay(
      { kind: 'derived', variable: region },
      marker,
      []
    );
    expect(result.overlayConfig).toBeUndefined();
    expect(result.note).toEqual(expect.any(String));
  });
});

describe('isDerivedVariable', () => {
  it('recognises derived variable tree nodes', () => {
    const node = toVariableTreeNode(
      {
        entityId: 'ENT_region',
        variableId: 'dv-1',
        derivationType: 'transform',
        variableType: 'string',
        dataShape: 'categorical',
        vocabulary: ['East'],
      },
      {
        entityId: 'ENT_region',
        variableId: 'dv-1',
        functionName: 'categoricalRecoding',
        displayName: 'Regions',
        config: {},
      }
    );
    expect(isDerivedVariable(node)).toBe(true);
    expect(isDerivedVariable({ ...node, parentId: 'other' })).toBe(false);
  });
});
