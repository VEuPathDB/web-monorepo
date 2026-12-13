import { ReactElement, ReactNode } from 'react';
import { Consumer, Optional } from '../../../../utils/types';
import { YesNoToggle } from './YesNoToggle';

export type ToggleProps = {
  readonly label: string;
  readonly required: boolean;
  readonly fieldName: string;
  readonly helpText: string | null;

  readonly enabled: Optional<boolean>;
  readonly setEnabled: Consumer<boolean>;

  /**
   * Whether the "yes"/"no" toggle should be hidden.  Useful for sections that
   * are always assumed enabled on certain sites.
   */
  readonly hideToggle?: boolean;
};

export type Props = {
  readonly toggle: ToggleProps;

  readonly className?: string;
  readonly children: ReactNode;
};

export function OptionalSection({
  toggle,
  children,
  className = '',
}: Props): ReactElement {
  const cn = className + (!toggle.enabled ? ' disabled-fields' : '');

  return (
    <div className={cn}>
      {!toggle.hideToggle ? (
        <>
          <label
            className={'not-disabled' + (toggle.required ? ' required' : '')}
          >
            {toggle.label}
          </label>
          <YesNoToggle
            value={toggle.enabled}
            setValue={toggle.setEnabled}
            fieldName={toggle.fieldName}
            className="not-disabled"
            required={toggle.required}
            disableRequiredStyling={true}
            helpText={toggle.helpText}
          />
        </>
      ) : null}

      {children}
    </div>
  );
}
