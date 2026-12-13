import React from 'react';
import { DatasetFormConfig } from '../../../config';
import { JsonPathBuilder } from '../../../utils';
import { Runnable } from '../../../utils/types';
import { SecondaryButton } from '../secondary-button';
import { CoreDatasetInformation } from './core-details';
import { RecommendedInformation } from './recommended-info';

export type Props = {
  readonly formConfig: DatasetFormConfig;
  readonly openMetaImport: Runnable;
  readonly jsonPath: JsonPathBuilder;
};

export const MetadataSection = ({
  formConfig,
  openMetaImport,
  jsonPath,
}: Props) => (
  <section className="relative-root">
    <div className="header-line">
      <h2>Provide Dataset Metadata:</h2>
      <SecondaryButton disabled={false} onClick={openMetaImport}>
        Copy from existing dataset
      </SecondaryButton>
    </div>

    <CoreDatasetInformation jsonPath={jsonPath} formConfig={formConfig} />

    <RecommendedInformation jsonPath={jsonPath} />
  </section>
);
