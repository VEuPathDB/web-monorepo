import { isString, noop } from 'lodash';
import React, {
  ChangeEvent,
  MutableRefObject,
  ReactElement,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  BiConsumer,
  Consumer,
  ifDefined,
  isNonEmpty,
  JsonPathBuilder,
  Nullable,
  Possible,
  Producer,
  takeIf,
} from '../../../util';
import { replaceElement } from '../../../public';
import { AddRowButton } from './AddRowButton';
import { FieldHelpText } from './FieldHelpText';

export type Props = {
  readonly labelPlural: string;

  readonly labelSingular: string;

  readonly values: Possible<ReadonlyArray<string>>;

  readonly setValues: Consumer<ReadonlyArray<string>>;

  readonly jsonPath: JsonPathBuilder;

  readonly required?: boolean;

  readonly disabled?: boolean;

  readonly helpText?: string | Producer<ReactNode>;
};

export const StringArrayInputList = ({
  disabled,
  helpText,
  jsonPath,
  labelPlural,
  labelSingular,
  required,
  setValues,
  values,
}: Props): ReactElement => {
  const safeValues = useMemo(
    () => (isNonEmpty(values) ? values : ['']),
    [values]
  );

  const [addedValue, setAddedValue] = useState(false);

  const lastInputRef = useRef<HTMLInputElement>(null);

  const addValue = useCallback(
    () =>
      disabled
        ? noop
        : () => {
            setValues([...safeValues, '']);
            setAddedValue(true);
          },
    [disabled, setValues, safeValues, setAddedValue]
  );

  const setter = useCallback<Setter>(
    (index, event) => {
      if (!disabled) {
        setValues(replaceElement(values, index, event.target.value));
      }
    },
    [disabled, values, setValues]
  );

  useEffect(() => {
    if (addedValue) {
      lastInputRef.current?.focus();
      setAddedValue(false);
    }
  }, [addedValue, safeValues, jsonPath]);

  return (
    <>
      <label className={required ? 'required' : undefined}>{labelPlural}</label>
      <ol className="multi-input">
        <InputList
          values={safeValues}
          setter={setter}
          jsonPath={jsonPath}
          disabled={disabled}
          required={required}
          lastInputRef={lastInputRef}
        />
      </ol>
      {ifDefined(helpText, (it) => (
        <FieldHelpText>{isString(it) ? it : it()}</FieldHelpText>
      ))}
      <AddRowButton className="column-2" onClick={addValue} disabled={disabled}>
        + Additional {labelSingular}
      </AddRowButton>
    </>
  );
};

type Setter = BiConsumer<number, ChangeEvent<HTMLInputElement>>;

type InputListProps = {
  readonly values: ReadonlyArray<string>;
  readonly setter: Setter;
  readonly jsonPath: JsonPathBuilder;
  readonly disabled?: boolean;
  readonly required?: boolean;
  readonly lastInputRef: MutableRefObject<Nullable<HTMLInputElement>>;
};

const InputList = ({
  disabled,
  jsonPath,
  required,
  setter,
  values,
  lastInputRef,
}: InputListProps) => (
  <>
    {values.map((value, index) => {
      const fieldName = jsonPath.appendToString(index);

      const ref = takeIf(lastInputRef, (_) => index === values.length - 1);

      return (
        <li key={fieldName}>
          <input
            type="text"
            ref={ref}
            name={fieldName}
            id={fieldName}
            onChange={(e) => setter(index, e)}
            value={value}
            disabled={disabled}
            required={required && index === 0}
          />
        </li>
      );
    })}
  </>
);
