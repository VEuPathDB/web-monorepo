import { needsRefit } from './viewportRestore';

const saved = {
  southWest: { lat: 10, lng: 20 },
  northEast: { lat: 30, lng: 60 },
};

describe('needsRefit', () => {
  it('leaves a view that matches the saved one alone', () => {
    expect(needsRefit(saved, saved)).toBe(false);
  });

  it('tolerates tiny rounding differences', () => {
    const shown = {
      southWest: { lat: 10.1, lng: 20.2 },
      northEast: { lat: 29.9, lng: 59.8 },
    };
    expect(needsRefit(shown, saved)).toBe(false);
  });

  it('asks for a refit when the map shows a different area (other window size)', () => {
    const shown = {
      southWest: { lat: 5, lng: 0 },
      northEast: { lat: 35, lng: 80 },
    };
    expect(needsRefit(shown, saved)).toBe(true);
  });
});
