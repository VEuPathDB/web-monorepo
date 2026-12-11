import {
  HTMLInputTypeAttribute,
  InputHTMLAttributes,
  ReactNode,
  RefAttributes,
  RefObject,
} from 'react';
import { Consumer } from '../../../../utils';
import { InputElement } from './InputElement';

export type BaseProps<
  V,
  K extends HTMLInputTypeAttribute,
  E extends InputElement
> = {
  readonly type: K;
  readonly label: ReactNode;

  readonly onChange: Consumer<V>;

  readonly fieldName: string;
  readonly nameOverride?: string;
  readonly idOverride?: string;

  readonly className?: string;
  readonly inputClass?: string;
  readonly labelClass?: string;

  readonly helpText?: ReactNode;
  readonly disabled?: boolean;
  readonly required?: boolean;
  readonly inputRef?: RefObject<E>;

  /**
   * Whether the label should appear to the right of the input instead of the
   * left.
   */
  readonly flipped?: boolean;
};

type BaseInputProps<
  V,
  K extends HTMLInputTypeAttribute,
  E extends InputElement
> = Pick<
  BaseProps<V, K, E>,
  | 'disabled'
  | 'fieldName'
  | 'idOverride'
  | 'inputRef'
  | 'nameOverride'
  | 'required'
>;

export const baseInputProps = <E extends InputElement>(
  props: BaseInputProps<any, any, E>
): InputHTMLAttributes<E> & RefAttributes<E> => ({
  ref: props.inputRef,
  id: props.idOverride ?? props.fieldName,
  name: props.nameOverride ?? props.fieldName,
  disabled: props.disabled,
  required: props.required,
});
