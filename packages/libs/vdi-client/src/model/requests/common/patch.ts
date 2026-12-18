export interface OptionalValuePatch<T> {
  readonly value?: T;
}

export interface ValuePatch<T> {
  readonly value: T;
}

export type PatchValueType<T> = T extends ValuePatch<infer K> | OptionalValuePatch<infer K>
  ? K
  : never;

