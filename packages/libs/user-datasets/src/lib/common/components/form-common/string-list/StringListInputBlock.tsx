import { isString, noop } from 'lodash';
import React, { ReactElement, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { InputList, Setter } from 'ud/common/components/form-common/string-list/InputList';
import { ifDefined, isNonEmpty, JsonPathBuilder, replaceElement } from 'ud/utils';
import { Consumer, Possible, Producer } from 'ud/utils/types';
import { AddRowButton } from '../AddRowButton';
import { FieldHelpText } from '../FieldHelpText';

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

export const StringListInputBlock = ({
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
    [values],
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
    [disabled, setValues, safeValues, setAddedValue],
  );

  const setter = useCallback<Setter>(
    (index, event) => {
      if (!disabled) {
        setValues(replaceElement(values, index, event.target.value));
      }
    },
    [disabled, values, setValues],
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
      {ifDefined(helpText, it => (
        <FieldHelpText>{isString(it) ? it : it()}</FieldHelpText>
      ))}
      <AddRowButton className="column-2" onClick={addValue} disabled={disabled}>
        + Additional {labelSingular}
      </AddRowButton>
    </>
  );
};
