export const ShareReceiptActions = {
  Accept: 'accept',
  Reject: 'reject',
} as const;

export type ShareRecieptAction = typeof ShareReceiptActions[keyof typeof ShareReceiptActions];

export type PutShareReceiptRequest = {
  readonly action: ShareRecieptAction;
};