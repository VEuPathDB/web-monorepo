import { ReactElement, ReactNode } from 'react';
import { Consumer, Optional } from 'ud-utils/types';
import { YesNoToggle } from './YesNoToggle';

export type Props = {
  /**
   * Whether the "yes"/"no" toggle should be hidden.  Useful for sections that
   * are always assumed enabled on certain sites, such as the organism list in
   * genomics sites.
   */
  readonly hideToggle?: boolean;

  /**
   * User-facing label shown for the yes/no toggle options.
   *
   * This is _NOT_ for the individual radio options, this is a label for the
   * section toggling functionality.
   */
  readonly toggleLabel: string;

  /**
   * Whether a selection of one of the toggle values is required.
   */
  readonly toggleRequired?: boolean;

  readonly toggleFieldName: string;

  readonly toggleHelpText?: ReactNode;

  readonly enabled: Optional<boolean>;

  readonly setEnabled: Consumer<boolean>;

  readonly className?: string;

  readonly children: ReactNode;
};

export function OptionalSection({
  hideToggle,
  toggleLabel,
  toggleRequired,
  toggleFieldName,
  toggleHelpText,
  enabled,
  setEnabled,
  children,
  className = '',
}: Props): ReactElement {
  const cn = className + (!enabled ? ' disabled-fields' : '');

  return (
    <div className={cn}>
      {!hideToggle
        ? (
          <>
            <label className={'not-disabled' + (toggleRequired ? ' required' : '')}>
              {toggleLabel}
            </label>
            <YesNoToggle
              value={enabled}
              setValue={setEnabled}
              fieldName={toggleFieldName}
              className="not-disabled"
              required={toggleRequired}
              disableRequiredStyling={true}
              helpText={toggleHelpText}
            />
          </>
        )
        : null
      }
      {children}
    </div>
  );
}
