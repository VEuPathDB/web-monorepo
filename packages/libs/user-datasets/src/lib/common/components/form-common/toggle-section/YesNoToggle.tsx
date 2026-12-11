import React, {
  ChangeEventHandler,
  ReactElement,
  ReactNode,
  useMemo,
} from 'react';
import { Consumer } from '../../../../utils';
import { FieldHelpText } from '../FieldHelpText';
import { LabelInputPair } from '../single-input';

export type Props = {
  readonly value: boolean | undefined | null;
  readonly setValue: Consumer<boolean>;
  readonly fieldName: string;
  readonly helpText?: ReactNode;
  readonly className?: string;

  /**
   * Whether the yes/no toggle elements should be marked as required.
   */
  readonly required?: boolean;

  /**
   * Whether the yes/no toggle labels should be styled as normal for required
   * inputs.
   */
  readonly disableRequiredStyling?: boolean;
};

export const YesNoToggle = ({
  className,
  fieldName,
  required,
  setValue,
  value,
  ...props
}: Props): ReactElement => {
  const helpText = props.helpText ? (
    <FieldHelpText>{props.helpText}</FieldHelpText>
  ) : undefined;

  const cn = 'section-toggle' + (className ? ' ' + className : '');

  const labelClass =
    required && props.disableRequiredStyling ? 'hide-required' : undefined;

  const [setYes, setNo] = useMemo(
    (): ReadonlyArray<ChangeEventHandler<HTMLInputElement>> => [
      ({ target }) => {
        if (target.checked) setValue(true);
      },
      ({ target }) => {
        if (target.checked) setValue(false);
      },
    ],
    [setValue]
  );

  return (
    <>
      <p className={cn}>
        <LabelInputPair
          label="Yes"
          type="radio"
          value="1"
          idOverride={fieldName + '-yes'}
          fieldName={fieldName}
          checked={value === true}
          required={required}
          labelClass={labelClass}
          flipped={true}
          onChange={setYes}
        />
        <LabelInputPair
          label="No"
          type="radio"
          value="0"
          idOverride={fieldName + '-no'}
          fieldName={fieldName}
          checked={value === false}
          required={required}
          labelClass={labelClass}
          flipped={true}
          onChange={setNo}
        />
      </p>
      {helpText}
    </>
  );
};
