import { CSSProperties, ReactElement } from 'react';
import { ifPresent } from 'ud/utils';
import { CitationResult } from './CitationResult';
import { collapseStatus, StatusTuple } from './utils';

export type Props = {
  readonly status: StatusTuple;
};

const hidden: CSSProperties = { visibility: 'hidden' };

export const CitationLine = (props: Props): ReactElement => {
  const result = collapseStatus(props.status);

  const style = result == null ? hidden : undefined;
  const className = ifPresent(
    result,
    ({ status }) => status === 'success' ? undefined : 'invalid',
  );

  return (
    <div className="field-grid publication-hint" style={style}>
      <span className={className}>Citation:</span>
      <CitationResult result={result} />
    </div>
  );
};
