import { isEmpty } from 'lodash';
import { FileInputProps, TextAreaProps, TextInputProps } from '../common/components';
import { using } from './ergonomics';
import { Predicate } from './types';
import { isNonBlank } from './value-tests';

type TextProps = TextInputProps | TextAreaProps;

export const testFileRequired = ({ value }: FileInputProps) =>
  value != null && value.length > 0;

export const newTextLengthTest =
  (min: number, max: number): Predicate<TextProps> =>
  ({ value, required, disabled }) =>
    disabled === true ||
    (!required && isEmpty(value)) ||
    using(value?.length ?? 0, (it) => it >= min && it <= max);

export const testNonBlank = ({ value, required, disabled }: TextProps) =>
  disabled === true || (!required && !isEmpty(value)) || isNonBlank(value);
