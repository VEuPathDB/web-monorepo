import React from 'react';
import { Predicate } from '../../../../utils/types';
import { baseInputProps, BaseProps } from './BaseProps';

export type TextInputType = 'text' | 'email' | 'url';
export type Props = BaseProps<string, TextInputType, HTMLInputElement> & {
  readonly value?: string;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly placeholder?: string;
  readonly validator?: Predicate<Props>;
};

export const TextInput = ({
  type = 'text',
  className,
  minLength,
  maxLength,
  placeholder,
  value = '',
  ...props
}: Props) => (
  <input
    {...baseInputProps(props)}
    type={type}
    className={className}
    onChange={(e) => props.onChange(e.currentTarget.value)}
    value={value}
    minLength={minLength}
    maxLength={maxLength}
    placeholder={placeholder}
  />
);
