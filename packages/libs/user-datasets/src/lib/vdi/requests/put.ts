import { DatasetPatchRequest } from './patches';

export interface DatasetPutDetails extends DatasetPatchRequest {
  origin: string;
  revisionNote: string;
}

export const ShareReceiptActions = {
  Accept: 'accept',
  Reject: 'reject',
} as const;

export type ShareReceiptAction = typeof ShareReceiptActions[keyof typeof ShareReceiptActions];

