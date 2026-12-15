import React, { ChangeEvent, ReactElement } from 'react';
import { baseInputProps, BaseProps } from 'ud/common/components/form-common/single-input/BaseProps';

export type RadioProps = BaseProps<ChangeEvent<HTMLInputElement>, 'radio', HTMLInputElement>
  & {
    readonly value?: string;
    readonly checked?: boolean;
  };

export const RadioInput = (props: RadioProps): ReactElement => (
  <span className={props.className}>
    <input
      {...baseInputProps(props)}
      type="radio"
      value={props.value}
      className={props.className}
      onChange={props.onChange}
      checked={props.checked ?? false}
    />
  </span>
);