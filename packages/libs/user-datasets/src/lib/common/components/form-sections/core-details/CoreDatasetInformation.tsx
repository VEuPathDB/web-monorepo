import React, { ReactElement } from 'react';
import { DatasetFormConfig } from '../../../../Common/Configuration';
import { JsonPathBuilder } from '../../../../util';
import { CharacteristicsSection } from '../characteristics';
import { CollaboratorsSection } from '../collaborators';
import { ExperimentalOrganisms } from '../experimental-organisms';
import { PublicationsSection } from '../publications';
import { DatasetSources } from './DatasetSources';
import { DatasetUsage } from './DatasetUsage';

export interface CoreDatasetInformationProps {
  readonly jsonPath: JsonPathBuilder;
  readonly formConfig: DatasetFormConfig;
}

export function CoreDatasetInformation({
  jsonPath,
  formConfig,
}: CoreDatasetInformationProps): ReactElement {
  return (
    <>
      <h3>Core Dataset Information</h3>
      <p className="section-description">
        This Core Dataset Information must be completed before you can make this
        dataset public. If you choose to not provide it, you will still be able
        to upload the dataset for private use (including personal exploration
        and sharing with selected collaborators).
      </p>

      <CollaboratorsSection pathBuilder={jsonPath} />

      {formConfig.datasetCharacteristics?.enable && (
        <CharacteristicsSection
          formProps={formConfig.datasetCharacteristics}
          pathBuilder={jsonPath}
        />
      )}

      {formConfig.enableExperimentalOrganism && (
        <ExperimentalOrganisms jsonPath={jsonPath} />
      )}

      <PublicationsSection jsonPath={jsonPath} />
      <DatasetSources jsonPath={jsonPath} />
      <DatasetUsage jsonPath={jsonPath} />
    </>
  );
}
