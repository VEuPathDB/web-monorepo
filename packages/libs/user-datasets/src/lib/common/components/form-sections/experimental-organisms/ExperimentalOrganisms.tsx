import {
  emptyOrganism,
  Organism,
  PartialDatasetPostDetails,
  Visibilities,
} from '@veupathdb/vdi-client';
import { isGenomicsProjectId } from '@veupathdb/wdk-client/lib/Utils/ProjectConstants';
import React, { useCallback } from 'react';
import { useFormContext } from '../../../../Common/Forms/DatasetFormContext';
import { projectId } from '../../../../config';
import {
  BiConsumer,
  Consumer,
  isNonEmpty,
  JsonPathBuilder,
} from '../../../../util';
import { replaceElement } from '../../../../public';
import { AddRowButton, InputBlock, OptionalSection } from '../../form-common';
import { OrganismDetailsContent } from './OrganismDetailList';

export type Props = {
  readonly jsonPath: JsonPathBuilder;
};

export const ExperimentalOrganisms = (props: Props): React.ReactElement => {
  const {
    isPublic = false,
    organismList,
    hasOrganismData,
    metadataContentFlags,
    updateMetadata,
  } = useFormContext(({ metadata, updateMetadata }) => ({
    isPublic: metadata.visibility === Visibilities.Public,
    organismList: metadata.experimentalOrganisms,
    hasOrganismData: metadata.metadataContentFlags?.hasOrganismData,
    metadataContentFlags: metadata.metadataContentFlags,
    updateMetadata,
  }));

  const jsonPath = props.jsonPath.append<PartialDatasetPostDetails>(
    'experimentalOrganisms'
  );

  const safeOrgList = isNonEmpty(organismList)
    ? organismList
    : [emptyOrganism()];

  const setEnabled = useCallback<Consumer<boolean>>(
    (enabled) =>
      updateMetadata({
        metadataContentFlags: {
          ...metadataContentFlags,
          hasOrganismData: enabled,
        },
      }),
    [metadataContentFlags, updateMetadata]
  );

  const setOrganisms = useCallback<Consumer<ReadonlyArray<Organism>>>(
    (organisms) => updateMetadata({ experimentalOrganisms: organisms }),
    [updateMetadata]
  );
  const setOrganism = useCallback<BiConsumer<Organism, number>>(
    (org, index) => setOrganisms(replaceElement(organismList, index, org)),
    [setOrganisms, organismList]
  );

  const isGenomics = isGenomicsProjectId(projectId);

  const requireInput = !isGenomics ? hasOrganismData === true : isPublic;

  const disabled = isGenomics ? false : !hasOrganismData;
  const enabled = isGenomics ? true : hasOrganismData;

  return (
    <>
      <InputBlock header="Organism Details">
        <OptionalSection
          toggle={{
            label: 'Includes Biological Data about Organisms?',
            enabled: enabled,
            setEnabled: setEnabled,
            fieldName: 'enable-organism-list',
            required: isPublic || (enabled ?? false),
            helpText:
              'Whether this dataset includes biological data describing one or more organisms.',
            hideToggle: isGenomics,
          }}
          className="field-grid"
        >
          <p className="subsection-description span-2">
            Indicate the species and strain of each organism represented by
            biological data in this dataset. Organisms may include
            {!isGenomics &&
              ' the study population species in field studies or clinical trials and, where applicable,'}{' '}
            pathogens, vectors, symbionts, or other organisms represented
            directly or indirectly by the data.
            {isGenomics &&
              ' The organism species and strain may differ from the Reference Organism species and strain' +
                ' used for mapping or analysis.'}
          </p>
          <ul className="subsection-description span-2">
            <li>
              <span className="underline">Species</span>: Provide the scientific
              name of the organism that was detected, measured, characterized,
              or otherwise represented in this dataset (e.g., Plasmodium
              falciparum).
            </li>
            <li>
              <span className="underline">Strain</span>: Indicate the strain,
              isolate, or laboratory line of the organism represented in this
              dataset, where applicable. For laboratory experiments, enter the
              specific experimental strain or line, including mutant or
              genetically modified lines. For field-collected organisms without
              a defined strain, enter “field isolates” or “field samples,” as
              appropriate. For organisms for which strain is not applicable,
              such as human study participants, enter “N/A”.
            </li>
          </ul>

          <OrganismDetailsContent
            jsonPath={jsonPath}
            organisms={safeOrgList}
            setOrganism={setOrganism}
            disabled={disabled}
            required={requireInput}
          />

          <AddRowButton
            title="Adds an additional contact entry."
            className="column-2"
            onClick={() => {
              if (!disabled) setOrganisms([...safeOrgList, emptyOrganism()]);
            }}
          >
            + Additional organism
          </AddRowButton>
        </OptionalSection>
      </InputBlock>
    </>
  );
};
