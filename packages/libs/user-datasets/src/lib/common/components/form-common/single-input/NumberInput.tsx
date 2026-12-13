import React, { ReactElement } from 'react';
import { Predicate } from '../../../../utils/types';
import { baseInputProps, BaseProps } from './BaseProps';

export type Props = BaseProps<number, 'number', HTMLInputElement> & {
  readonly value?: number;
  readonly showControls?: boolean;
  readonly minimum?: number;
  readonly maximum?: number;
  readonly validator?: Predicate<Props>;
};

export const NumberInput = (props: Props): ReactElement => (
  <input
    {...baseInputProps(props)}
    type="number"
    min={props.minimum}
    max={props.maximum}
    className={props.className}
    onChange={(e) => props.onChange(Number(e.currentTarget.value))}
    value={props.value ?? ''}
  />
);
