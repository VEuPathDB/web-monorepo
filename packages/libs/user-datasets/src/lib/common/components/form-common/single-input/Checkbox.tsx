import React, { ChangeEvent, ReactElement, useCallback } from 'react';
import { Consumer, Predicate } from '../../../../utils/types';
import { baseInputProps, BaseProps } from './BaseProps';

export type Props = BaseProps<boolean, 'checkbox', HTMLInputElement> & {
  readonly checked?: boolean;
  readonly validator?: Predicate<Props>;
};

export const Checkbox = ({
  checked = false,
  className,
  onChange,
  ...props
}: Props): ReactElement => {
  const changeHandler = useCallback<Consumer<ChangeEvent<HTMLInputElement>>>(
    ({ target }) => onChange(target.checked),
    [onChange]
  );

  return (
    <span className={className}>
      <input
        {...baseInputProps(props)}
        type="checkbox"
        className={className}
        onChange={changeHandler}
        checked={checked}
      />
    </span>
  );
};
