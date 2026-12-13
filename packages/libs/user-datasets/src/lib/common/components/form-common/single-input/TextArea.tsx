import React, { ChangeEvent, ReactElement, useCallback } from 'react';
import { Consumer, Predicate } from '../../../../utils/types';
import { baseInputProps, BaseProps } from './BaseProps';

export type Props = BaseProps<string, 'textarea', HTMLTextAreaElement> & {
  readonly value?: string;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly placeholder?: string;
  readonly rows?: number;
  readonly validator?: Predicate<Props>;
};

export const TextArea = ({
  className,
  maxLength,
  minLength,
  onChange,
  placeholder,
  rows,
  value = '',
  ...props
}: Props): ReactElement => {
  const changeHandler = useCallback<Consumer<ChangeEvent<HTMLTextAreaElement>>>(
    ({ target }) => onChange(target.value),
    [onChange]
  );

  return (
    <textarea
      {...baseInputProps(props)}
      className={className}
      onChange={changeHandler}
      minLength={minLength}
      maxLength={maxLength}
      placeholder={placeholder}
      rows={rows}
      value={value}
    />
  );
};
