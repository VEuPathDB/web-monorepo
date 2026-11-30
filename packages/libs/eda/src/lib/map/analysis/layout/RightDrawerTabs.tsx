import { mapUi, usePrimaryColor } from './ui';

export type RightDrawerTab = 'selection' | 'plots';

const tabs: Array<{ id: RightDrawerTab; label: string }> = [
  { id: 'selection', label: 'Selection' },
  { id: 'plots', label: 'Plots' },
];

interface Props {
  active: RightDrawerTab;
  onSelect: (tab: RightDrawerTab) => void;
}

/** Switches the right-hand drawer between Selection and Plots. */
export function RightDrawerTabs({ active, onSelect }: Props) {
  const primary = usePrimaryColor();
  return (
    <div
      role="tablist"
      aria-label="Right-hand panel"
      css={{
        display: 'flex',
        background: mapUi.panelBackground,
        borderLeft: mapUi.border,
        borderBottom: mapUi.border,
      }}
    >
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={id === active}
          onClick={() => onSelect(id)}
          css={{
            flex: 1,
            padding: '8px 12px',
            border: 'none',
            borderBottom: `3px solid ${
              id === active ? primary : 'transparent'
            }`,
            background: 'none',
            fontWeight: id === active ? 600 : 400,
            cursor: 'pointer',
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
