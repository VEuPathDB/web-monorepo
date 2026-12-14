import { PartialDatasetPostDetails, Visibilities, Visibility } from '@veupathdb/vdi-client';
import React, { ChangeEventHandler, ReactElement, useCallback } from 'react';
import { JsonPathBuilder } from '../../../../utils';
import { Consumer } from '../../../../utils/types';
import { useFormContext } from '../../../forms';
import { LabelInputPair } from '../../form-common';

export type Props = {
  readonly jsonPath: JsonPathBuilder;
};

export const VisibilityOptions = ({ jsonPath }: Props): ReactElement => {
  const { metadata: { visibility }, updateMetadata } = useFormContext();

  const setVisibility = useCallback<Consumer<Visibility>>(
    (v: Visibility) => updateMetadata({ visibility: v }),
    [updateMetadata,]
  );

  const fieldName = jsonPath.appendToString<PartialDatasetPostDetails>('visibility');

  const onChange = useCallback<ChangeEventHandler<HTMLInputElement>>(
    e => setVisibility(isPublic(e.target.value) ? Visibilities.Public : Visibilities.Private),
    [setVisibility]
  );

  return (
    <>
      <span className="multi-input-label">Visibility</span>
      <div className="field-grid narrow-labels">
        <LabelInputPair
          type="radio"
          label="Public"
          labelClass="left"
          inputClass="right"
          fieldName={fieldName}
          checked={isPublic(visibility)}
          value="public"
          onChange={onChange}
          flipped={true}
          helpText={
            'No access restrictions; anyone can view this dataset or download' +
            ' its data.'
          }
        />
        <LabelInputPair
          type="radio"
          label="Private"
          labelClass="left"
          inputClass="right"
          idOverride={`${fieldName}.private`}
          fieldName={fieldName}
          checked={!isPublic(visibility)}
          value="private"
          onChange={onChange}
          flipped={true}
          helpText={
            'This dataset can only be viewed or downloaded by its uploader or' +
            ' users it has been explicitly shared with.'
          }
        />
      </div>
    </>
  );
};

/**
 * In VDI the visibility value is an enum with more options than 'private' and
 * 'public', however for the update form we are considering anything that isn't
 * 'public' to have the same rules as if the dataset was 'private'.
 */
function isPublic(value: string | undefined): boolean {
  return value === Visibilities.Public;
}
