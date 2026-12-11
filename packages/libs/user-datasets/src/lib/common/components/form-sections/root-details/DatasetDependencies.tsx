import { DatasetDependency } from '@veupathdb/vdi-client';
import React, { ReactElement, useCallback } from 'react';
import { DependenciesConfig } from '../../../../Common/Configuration';
import { useFormContext } from '../../../../Common/Forms/DatasetFormContext';
import { Consumer, isNonEmpty } from '../../../../util';

export type DatasetDependenciesProps = {
  readonly config: DependenciesConfig;
};

export const DatasetDependencies = ({
  config: { required, renderInput: Dependencies },
}: DatasetDependenciesProps): ReactElement => {
  const {
    metadata: { dependencies },
    updateMetadata,
  } = useFormContext();

  const isValid = isNonEmpty(dependencies);

  const setDependencies = useCallback<
    Consumer<ReadonlyArray<DatasetDependency>>
  >((dependencies) => updateMetadata({ dependencies }), [updateMetadata]);

  let classNames = '';

  if (required) {
    classNames = 'required';
  }

  if (!isValid) {
    classNames += ' invalid';
  }

  return (
    <>
      <label className={classNames}>Reference organism(s)</label>
      <Dependencies
        dependencies={dependencies ?? []}
        setDependencies={setDependencies}
      />
    </>
  );
};
