import React, { ChangeEvent, MutableRefObject, ReactElement } from 'react';
import { JsonPathBuilder, takeIf } from 'ud-utils';
import { BiConsumer, Nullable } from 'ud-utils/types';

export type Setter = BiConsumer<number, ChangeEvent<HTMLInputElement>>;

export type Props = {
  readonly values: ReadonlyArray<string>;
  readonly setter: Setter;
  readonly jsonPath: JsonPathBuilder;
  readonly disabled?: boolean;
  readonly required?: boolean;
  readonly lastInputRef: MutableRefObject<Nullable<HTMLInputElement>>;
};

export const InputList = ({
  disabled,
  jsonPath,
  required,
  setter,
  values,
  lastInputRef,
}: Props): ReactElement => (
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
