import { PartialDatasetPostDetails } from '@veupathdb/vdi-client';
import React, { ReactElement } from 'react';
import { JsonPathBuilder } from '../../../../utils';
import { useFormContext } from '../../../forms';
import { InputBlock, LabelInputPair } from '../../index';

export type Props = {
  readonly jsonPath: JsonPathBuilder;
};

export const DatasetInformationSection = ({
  jsonPath,
}: Props): ReactElement => {
  const {
    metadata: { description },
    updateMetadata,
  } = useFormContext();

  const setDescription = React.useCallback(
    (it: string) => updateMetadata({ description: it }),
    [updateMetadata]
  );

  return (
    <InputBlock header="Dataset Information">
      <div className="field-grid">
        <LabelInputPair
          type="textarea"
          label="Description"
          fieldName={jsonPath.appendToString<PartialDatasetPostDetails>(
            'description'
          )}
          value={description}
          onChange={setDescription}
          helpText={
            'Longform description of the dataset including background, objectives, methodology, etc...'
          }
        />
      </div>
    </InputBlock>
  );
};
