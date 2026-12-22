export const using = <T, R>(value: T, fn: (v: T) => R): R => fn(value);

export const apply = <T>(value: T, fn: (v: T) => unknown): T => {
  fn(value);
  return value;
};