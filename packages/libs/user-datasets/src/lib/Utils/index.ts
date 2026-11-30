export {
  ifDefined,
  ifNotEmpty,
  requireValue,
  takeIf,
  using,
} from './ergonomics';

export { useToggle } from './hooks';

export {
  textChange,
  replaceElement,
} from './input-utils';

export {
  testFileRequired,
  testNonBlank,
  newTextLengthTest,
} from './input-tests';

/** @deprecated */
export type {
  AsyncProducer,
  AsyncRunnable,
  BiConsumer,
  Consumer,
  Func,
  Nullable,
  Optional,
  Possible,
  Predicate,
  Producer,
  Runnable,
  UnaryFunction,
} from '../util/types';

export {
  filterNullish,
  isBlank,
  isNonBlank,
  isNonEmpty,
  isNonEmptyString,
} from './value-tests';

export { JsonPathBuilder } from './JsonPathBuilder';
