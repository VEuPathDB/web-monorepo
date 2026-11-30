import { TextButton, mapUi } from '../layout/ui';

interface Props {
  /** open the Create variables tool */
  onOpen: () => void;
}

/**
 * A signpost in the Selection panel: a selection is a way to filter or
 * inspect, but several regions as colours on plots are made in Create
 * variables. It does not carry the current selection over.
 */
export function CreateVariablesPrompt({ onOpen }: Props) {
  return (
    <div
      css={{
        marginTop: 12,
        paddingTop: 10,
        borderTop: '1px solid #eee',
        color: mapUi.muted,
        fontSize: 13,
      }}
    >
      <div css={{ marginBottom: 6 }}>
        Want several map regions as colours on plots?
      </div>
      <TextButton onClick={onOpen}>Create a variable</TextButton>
    </div>
  );
}
