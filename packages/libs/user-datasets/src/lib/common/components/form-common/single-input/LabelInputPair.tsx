import React, { ChangeEvent, ReactElement, useMemo } from 'react';
import { FieldHelpText } from '../FieldHelpText';
import { baseInputProps, BaseProps } from './BaseProps';
import { Checkbox, Props as CheckboxProps } from './Checkbox';
import { FileInput, Props as FileInputProps } from './FileInput';
import { NumberInput, Props as NumberProps } from './NumberInput';
import { TextArea, Props as TextAreaProps } from './TextArea';
import { TextInput, Props as TextInputProps } from './TextInput';

type RadioProps = BaseProps<
  ChangeEvent<HTMLInputElement>,
  'radio',
  HTMLInputElement
> & {
  readonly value?: string;
  readonly checked?: boolean;
};

type InputType<E> = E extends BaseProps<any, infer T, any> ? T : never;

enum ClassJoinType {
  Input,
  Label,
}

export type InputPairProps =
  | TextInputProps
  | TextAreaProps
  | FileInputProps
  | CheckboxProps
  | NumberProps
  | RadioProps;

/**
 * Input with label and optional help text returned as individual elements with
 * no wrapping HTML element.
 */
export function LabelInputPair(props: InputPairProps): React.ReactElement {
  const helpText = props.helpText ? (
    <FieldHelpText className={props.className}>{props.helpText}</FieldHelpText>
  ) : undefined;

  let input: React.ReactElement;

  const fallbackRef = React.useRef<InputType<typeof props>>(null);

  const newProps = {
    ...props,
    inputRef: props.inputRef ?? fallbackRef,
  } as InputPairProps;

  const isValid = useCustomValidator(newProps);
  const classNames = joinClasses(newProps, ClassJoinType.Input, isValid);

  switch (newProps.type) {
    case 'checkbox':
      input = <Checkbox {...newProps} className={classNames} />;
      break;
    case 'number':
      input = <NumberInput {...newProps} className={classNames} />;
      break;
    case 'radio':
      input = <RadioInput {...newProps} className={classNames} />;
      break;
    case 'textarea':
      input = <TextArea {...newProps} className={classNames} />;
      break;
    case 'file':
      input = <FileInput {...newProps} className={classNames} />;
      break;
    default:
      input = <TextInput {...newProps} className={classNames} />;
      break;
  }

  return (
    <>
      {props.flipped && input}
      <label
        htmlFor={props.idOverride ?? props.fieldName}
        className={joinClasses(newProps, ClassJoinType.Label, isValid)}
      >
        {props.label}
      </label>
      {!props.flipped && input}
      {helpText}
    </>
  );
}

function useCustomValidator(props: InputPairProps): boolean {
  return useMemo(() => {
    if (props.type === 'radio' || !props.validator) return true;

    switch (props.type) {
      case 'number':
        return props.validator(props);
      case 'checkbox':
        return props.validator(props);
      case 'file':
        return props.validator(props);
      case 'textarea':
        return props.validator(props);
      default:
        return props.validator(props);
    }
  }, [props]);
}

function RadioInput(props: RadioProps): ReactElement {
  return (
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
}

function joinClasses(
  props: InputPairProps,
  type: ClassJoinType,
  isValid: boolean
): string {
  const out = props.className?.split(/\s+/) ?? [];

  switch (type) {
    case ClassJoinType.Input:
      if (props.inputClass) {
        out.push(props.inputClass);
      }
      break;
    case ClassJoinType.Label:
      if (props.labelClass) {
        out.push(props.labelClass);
      }

      if (props.required) {
        out.push('required');
      }
      break;
  }

  if (!isValid) out.push('invalid');

  return out.join(' ');
}
