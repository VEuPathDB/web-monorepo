import { boundsToRefit } from './viewportRestore';

function box(west: number, south: number, east: number, north: number) {
  return {
    southWest: { lat: south, lng: west },
    northEast: { lat: north, lng: east },
  };
}

const saved = box(20, 10, 60, 30);

describe('boundsToRefit', () => {
  it('leaves a view that matches the saved one alone', () => {
    expect(boundsToRefit(saved, saved)).toBeUndefined();
  });

  it('tolerates tiny rounding differences', () => {
    expect(boundsToRefit(box(20.2, 10.1, 59.8, 29.9), saved)).toBeUndefined();
  });

  it('fits the saved area when the map shows a different one (other window size)', () => {
    expect(boundsToRefit(box(0, 5, 80, 35), saved)).toEqual(saved);
  });

  describe('a view across the dateline, saved with west > east', () => {
    // shown as 170..190 by Leaflet, saved as 170..-170
    const pacific = box(170, -20, -170, 0);

    it('matches the same view as Leaflet shows it', () => {
      expect(boundsToRefit(box(170, -20, 190, 0), pacific)).toBeUndefined();
    });

    it('fits the 20 degrees across the dateline, not the other 340', () => {
      expect(boundsToRefit(box(160, -30, 200, 10), pacific)).toEqual(
        box(170, -20, 190, 0)
      );
    });
  });

  describe('a map showing another copy of the world', () => {
    it('matches the saved view one world over', () => {
      expect(boundsToRefit(box(380, 10, 420, 30), saved)).toBeUndefined();
    });

    it('fits the saved area in the copy being shown', () => {
      expect(boundsToRefit(box(360, 5, 440, 35), saved)).toEqual(
        box(380, 10, 420, 30)
      );
    });
  });

  describe('the whole world', () => {
    it('leaves a saved whole-world view alone', () => {
      expect(
        boundsToRefit(box(-250, -100, 250, 100), box(-180, -90, 180, 90))
      ).toBeUndefined();
    });

    it('reads west just past east as the whole world, not a sliver', () => {
      // see constrainLongitudeToMainWorld in the components package
      expect(
        boundsToRefit(
          box(-250, -100, 250, 100),
          box(-160 + 1e-8, -90, -160, 90)
        )
      ).toBeUndefined();
    });
  });

  it('compares latitudes capped at the poles, as they are saved', () => {
    expect(
      boundsToRefit(box(20, -95, 60, 95), box(20, -90, 60, 90))
    ).toBeUndefined();
  });
});
