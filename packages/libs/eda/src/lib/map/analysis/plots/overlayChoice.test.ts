import { overlaySourceToValue, valueToOverlaySource } from './overlayChoice';
import { PlotOverlaySource } from './plotOverlay';

describe('overlay choice values', () => {
  it.each<PlotOverlaySource>([
    { kind: 'none' },
    { kind: 'marker' },
    { kind: 'derived', variable: { entityId: 'e:1', variableId: 'a/b"c' } },
  ])('round-trips %j', (source) => {
    expect(valueToOverlaySource(overlaySourceToValue(source))).toEqual(source);
  });

  it('falls back to no overlay for an unreadable value', () => {
    expect(valueToOverlaySource('derived:{oops')).toEqual({ kind: 'none' });
    expect(valueToOverlaySource('whatever')).toEqual({ kind: 'none' });
  });
});
