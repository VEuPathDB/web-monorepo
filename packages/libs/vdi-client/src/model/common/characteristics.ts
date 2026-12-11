import { partial, string, TypeOf } from 'io-ts';
import { PartialSampleYearRange, sampleYearRange } from './sample-year-range';
import { stringArray } from './utility-types';

export type DatasetCharacteristics = TypeOf<typeof datasetCharacteristics>;
export const datasetCharacteristics = partial({
  studyDesign: string,
  studyType: string,
  countries: stringArray,
  years: sampleYearRange,
  studySpecies: stringArray,
  outcomes: stringArray,
  associatedFactors: stringArray,
  participantAges: string,
  sampleTypes: stringArray,
});

export type PartialCharacteristics = Omit<DatasetCharacteristics, 'years'>
  & { readonly years?: PartialSampleYearRange };