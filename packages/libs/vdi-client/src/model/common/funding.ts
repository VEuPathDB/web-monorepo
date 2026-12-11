import { string, type, TypeOf } from 'io-ts';

export type FundingAward = TypeOf<typeof fundingAward>;
export const fundingAward = type({
  agency: string,
  awardNumber: string,
});

export const emptyFundingAward = (): FundingAward => ({
  agency: '',
  awardNumber: '',
});