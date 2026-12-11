export type BiConsumer<T1, T2> = (value1: T1, value2: T2) => void;
export type BiFunc<T1, T2, R> = (t1: T1, t2: T2) => R;
export type Consumer<T> = (value: T) => void;
export type Func<T, R> = (value: T) => R;
export type Predicate<T> = (value: T) => boolean;
export type Producer<R> = () => R;
export type Runnable = () => void;
export type UnaryFunc<T> = Func<T, T>;

export type AsyncFunc<T, R> = Func<T, Promise<R>>;
export type AsyncProducer<T> = () => Promise<T>;
export type AsyncRunnable = () => Promise<void>;

export type Nullable<T> = T | null;
export type Possible<T> = T | undefined;
export type Optional<T> = T | null | undefined;

export type ReadonlyRecord<K extends keyof any, V> = Readonly<Record<K, V>>;

export type Mutable<T extends object> = {
  -readonly [K in keyof T]: T[K];
};

export type Tuple<L, R> = readonly [L, R];
export type Thruple<A, B, C> = readonly [A, B, C];
