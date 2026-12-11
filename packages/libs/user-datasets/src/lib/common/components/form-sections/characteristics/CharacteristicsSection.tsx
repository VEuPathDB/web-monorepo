import {
  PartialCharacteristics,
  PartialDatasetPostDetails,
  Visibilities,
} from '@veupathdb/vdi-client';
import React, { ReactElement, useCallback, useEffect, useMemo } from 'react';
import { DatasetCharacteristicsFormSectionConfig } from '../../../../Common/Configuration';
import { useFormContext } from '../../../../Common/Forms/DatasetFormContext';
import { Consumer, JsonPathBuilder } from '../../../../util';
import {
  InputBlock,
  LabelInputPair,
  StringArrayInputList,
  YesNoToggle,
} from '../../form-common';
import { SampleYears } from './SampleYears';
import { StudyDesign } from './StudyDesign';

export type Props = {
  readonly pathBuilder: JsonPathBuilder;
  readonly formProps: DatasetCharacteristicsFormSectionConfig;
};

export const CharacteristicsSection = ({
  pathBuilder,
  formProps,
}: Props): ReactElement => {
  const jsonPath = pathBuilder.append<PartialDatasetPostDetails>(
    'datasetCharacteristics'
  );

  const {
    metadata: {
      datasetCharacteristics: characteristics,
      metadataContentFlags,
      visibility,
    },
    updateMetadata,
  } = useFormContext();

  const enabled = metadataContentFlags?.hasDatasetCharacteristics;
  const isPublic = visibility === Visibilities.Public;

  const setEnabled = useCallback<Consumer<boolean>>(
    (enabled) =>
      updateMetadata({
        metadataContentFlags: {
          ...metadataContentFlags,
          hasDatasetCharacteristics: enabled,
        },
      }),
    [metadataContentFlags, updateMetadata]
  );

  const setCharacteristics = useCallback<Consumer<PartialCharacteristics>>(
    (characteristics) =>
      updateMetadata({ datasetCharacteristics: characteristics }),
    [updateMetadata]
  );

  const setCharacteristic = useCallback(
    (
      key: keyof PartialCharacteristics,
      value: PartialCharacteristics[typeof key]
    ) => setCharacteristics({ ...characteristics, [key]: value }),
    [characteristics, setCharacteristics]
  );

  useEffect(() => {
    if (enabled === undefined && characteristics !== undefined) {
      setEnabled(true);
    }
  }, [enabled, characteristics, setEnabled]);

  const safeCharacteristics = characteristics ?? {};

  const requireAll = useMemo(
    () => enabled === true && isPublic,
    [enabled, isPublic]
  );

  const disabledClass = enabled ? '' : ' disabled-fields';

  return (
    <InputBlock header="Field Study or Clinical Trial Characteristics">
      <div className={'field-grid' + disabledClass}>
        <label
          className={'not-disabled' + (isPublic ? ' required' : '')}
          id="field-study-toggle"
        >
          Field Study or Clinical Trial?
        </label>
        <YesNoToggle
          value={enabled}
          required={isPublic}
          setValue={setEnabled}
          fieldName="enable-characteristics"
          className="not-disabled"
          disableRequiredStyling={true}
          helpText={
            'Whether the dataset or underlying samples originated from a' +
            ' human, vector, animal, or plant population study; an' +
            ' epidemiological or surveillance study; or a clinical trial.'
          }
        />

        <StudyDesign
          vocab={formProps.studyDesignVocab}
          enabled={enabled === true}
          required={requireAll}
          selection={characteristics?.studyDesign}
          onChange={(studyDesign, studyType) =>
            setCharacteristics({ ...characteristics, studyDesign, studyType })
          }
        />

        <StringArrayInputList
          labelPlural="Countries"
          labelSingular="Country"
          values={safeCharacteristics.countries}
          required={requireAll}
          setValues={(it) => setCharacteristic('countries', it)}
          jsonPath={jsonPath.append<PartialCharacteristics>('countries')}
          disabled={enabled !== true}
          helpText={
            'Country where data or samples were collected from the study population.'
          }
        />

        <SampleYears
          years={safeCharacteristics.years}
          setYears={(it) => setCharacteristic('years', it)}
          required={requireAll}
          jsonPath={jsonPath.append<PartialCharacteristics>('years')}
          disabled={enabled !== true}
        />

        <StringArrayInputList
          labelPlural="Study Population Species"
          labelSingular="Study Population Species"
          required={requireAll}
          values={safeCharacteristics.studySpecies}
          setValues={(it) => setCharacteristic('studySpecies', it)}
          jsonPath={jsonPath.append<PartialCharacteristics>('studySpecies')}
          disabled={enabled !== true}
          helpText={
            'Scientific name of the population the study is based on (e.g.,' +
            ' Homo sapiens), even if the dataset contains laboratory' +
            ' measurements on pathogens or other organisms.'
          }
        />

        <StringArrayInputList
          labelPlural="Outcomes of Interest"
          labelSingular="Outcome"
          required={requireAll}
          values={safeCharacteristics.outcomes}
          setValues={(it) => setCharacteristic('outcomes', it)}
          jsonPath={jsonPath.append<PartialCharacteristics>('outcomes')}
          disabled={enabled !== true}
          helpText={
            'Primary disease, condition, or outcome being studied (e.g.,' +
            ' malaria, anemia, or treatment failure). Enter ‘N/A’ if not applicable.'
          }
        />

        <StringArrayInputList
          labelPlural="Associated Factors"
          labelSingular="Associated Factor"
          required={requireAll}
          values={safeCharacteristics.associatedFactors}
          setValues={(it) => setCharacteristic('associatedFactors', it)}
          jsonPath={jsonPath.append<PartialCharacteristics>(
            'associatedFactors'
          )}
          disabled={enabled !== true}
          helpText={
            'Pathogen, exposure, or risk factor associated with the outcome' +
            ' (e.g., Plasmodium falciparum, or insecticide exposure).' +
            ' Use scientific names for pathogens. Enter ‘N/A’ if not applicable.'
          }
        />

        <LabelInputPair
          type="text"
          fieldName="participantAges"
          label="Participant Ages"
          disabled={enabled !== true}
          required={requireAll}
          helpText="Age range(s) of participants when data were collected (e.g., '0-5 years; 18+ years'). Specify units. Enter ‘N/A’ if not applicable."
          value={safeCharacteristics.participantAges}
          onChange={(it) => setCharacteristic('participantAges', it)}
        />

        <StringArrayInputList
          labelPlural="Sample Types"
          labelSingular="Sample Type"
          required={requireAll}
          values={safeCharacteristics.sampleTypes}
          setValues={(it) => setCharacteristic('sampleTypes', it)}
          jsonPath={jsonPath.append<PartialCharacteristics>('sampleTypes')}
          disabled={enabled !== true}
          helpText={
            'Type(s) of biological or environmental samples represented in' +
            ' this dataset. Enter ‘N/A’ if not applicable.'
          }
        />
      </div>
    </InputBlock>
  );
};
