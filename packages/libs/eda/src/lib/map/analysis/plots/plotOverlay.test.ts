import { OverlayConfig } from '../../../core';
import { StudyEntity } from '../../../core/types/study';
import { VariableDescriptor } from '../../../core/types/variable';
import { toVariableTreeNode } from '../../../core/derivedVariables/metadata';
import {
  derivedOverlayChoices,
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
  const derived = [
    {
      descriptor: region,
      displayName: 'Regions',
      vocabulary: ['East', 'West'],
    },
  ];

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

  it('gives no overlay, with a note naming it, for a derived variable this plot cannot use', () => {
    expect(
      resolveOverlay({ kind: 'derived', variable: region }, marker, derived, [
        region,
      ])
    ).toEqual({
      overlayConfig: undefined,
      note: "Regions can't color this plot with its current variables, so it has no overlay.",
    });
  });

  it('gives no overlay, with a note, when the marker variable cannot color this plot', () => {
    const result = resolveOverlay({ kind: 'marker' }, marker, derived, [
      { entityId: 'ENT_shop', variableId: 'species' },
    ]);
    expect(result.overlayConfig).toBeUndefined();
    expect(result.note).toMatch(/marker variable can't color this plot/);
  });
});

describe('isDerivedVariable', () => {
  it('recognizes derived variable tree nodes', () => {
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

describe('derivedOverlayChoices', () => {
  const dv = toVariableTreeNode(
    {
      entityId: 'ENT_region',
      variableId: 'dv-1',
      derivationType: 'transform',
      variableType: 'string',
      dataShape: 'categorical',
      vocabulary: ['East', 'West'],
    },
    {
      entityId: 'ENT_region',
      variableId: 'dv-1',
      functionName: 'categoricalRecoding',
      displayName: 'Regions',
      config: {},
    }
  );

  it('lists only the derived variables, with their levels', () => {
    const entity = {
      id: 'ENT_region',
      variables: [{ ...dv, id: 'plain', parentId: 'other' }, dv],
    } as unknown as StudyEntity;
    expect(derivedOverlayChoices([entity])).toEqual([
      {
        descriptor: { entityId: 'ENT_region', variableId: 'dv-1' },
        displayName: 'Regions',
        vocabulary: ['East', 'West'],
      },
    ]);
  });

  it('skips derived variables without levels', () => {
    const entity = {
      id: 'ENT_region',
      variables: [{ ...dv, vocabulary: [] }],
    } as unknown as StudyEntity;
    expect(derivedOverlayChoices([entity])).toEqual([]);
  });
});
