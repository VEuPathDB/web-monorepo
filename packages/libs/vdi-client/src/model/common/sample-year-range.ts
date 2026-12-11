import { number, type, TypeOf } from 'io-ts';

export type SampleYearRange = TypeOf<typeof sampleYearRange>;
export const sampleYearRange = type({
  start: number,
  end: number,
});

export type PartialSampleYearRange = Partial<SampleYearRange>;
