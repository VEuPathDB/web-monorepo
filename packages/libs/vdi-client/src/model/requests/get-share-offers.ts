export type ShareOfferFilter = typeof ShareOfferFilters[keyof typeof ShareOfferFilters];
export const ShareOfferFilters = {
  Open: 'OPEN',
  Accepted: 'ACCEPTED',
  Rejected: 'REJECTED',
  All: 'ALL',
} as const;
