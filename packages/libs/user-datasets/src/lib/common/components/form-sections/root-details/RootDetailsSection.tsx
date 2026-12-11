import { PartialDatasetPostDetails } from '@veupathdb/vdi-client';
import lodash from 'lodash';
import React from 'react';
import { DatasetFormConfig } from '../../../../Common/Configuration';
import { useFormContext } from '../../../../Common/Forms/DatasetFormContext';
import { FIELD_NAME_DATA_PROP_FILE } from '../../../../Common/Forms/form-constants';
import {
  Consumer,
  FileRefMap,
  JsonPathBuilder,
  Possible,
  Runnable,
} from '../../../../util';
import { newTextLengthTest } from '../../../../public';
import {
  LabelInputPair,
  SubmittableState,
  UploadButton,
} from '../../form-common';
import { DatasetDependencies } from './DatasetDependencies';
import { DatasetPropertiesInput } from './DatasetPropertiesInput';
import {
  FileUploadProps,
  RootDataInput,
  UrlUploadProps,
} from './RootDataInput';
import { SamplesDescriptionInput } from './SamplesDescriptionInput';
import { VisibilityOptions } from './VisibilityOptions';

export interface RootDetailsSectionProps {
  readonly formConfig: DatasetFormConfig;

  readonly onSubmit: Runnable;

  /**
   * JSON Path Builder instance for dataset details/metadata field paths.
   */
  readonly detailsJsonPath: JsonPathBuilder;

  /**
   * JSON Path Builder instance for dataset file upload paths.
   */
  readonly contentJsonPath: JsonPathBuilder;

  /**
   * Whether the form submit button should be disabled.
   */
  readonly submittable?: SubmittableState;

  /**
   * Whether the dataset visibility inputs should be rendered.
   */
  readonly showVisibilities: boolean;

  /**
   * Whether the data upload file input(s) should be rendered.
   */
  readonly showDataInputs: boolean;

  /**
   * Optional label override for the upload button.
   */
  readonly uploadButtonText?: string;

  readonly requireDatasetPropertiesFile?: boolean;
}

const TEST_NAME_LENGTH = newTextLengthTest(3, 1024);
const TEST_SUMMARY_LENGTH = newTextLengthTest(3, 4000);

export const RootDetailsSection = ({
  formConfig,
  detailsJsonPath: jsonPath,
  ...props
}: RootDetailsSectionProps): React.ReactElement => {
  const {
    metadata,
    updateMetadata,
    dataFiles,
    setDataFiles,
    varPropsFiles,
    setVarPropsFiles: setAnnotationUploads,
    dataUrl,
    setDataUrl,
  } = useFormContext();

  const nameKey = jsonPath.appendToString<PartialDatasetPostDetails>('name');
  const summaryKey =
    jsonPath.appendToString<PartialDatasetPostDetails>('summary');

  const showDataPropsInput =
    formConfig.dataType.vdiConfig.usesDataProperties &&
    formConfig.verbiage.formInputs?.datasetProperties;

  const dataPropsFieldName = showDataPropsInput
    ? FIELD_NAME_DATA_PROP_FILE.toString()
    : undefined;

  const fileUpload = useFileProps(
    formConfig,
    props.contentJsonPath,
    dataFiles,
    setDataFiles
  );

  const urlUpload = useUrlProps(
    formConfig,
    props.contentJsonPath,
    dataUrl,
    setDataUrl
  );

  const referenceGenome = formConfig.dependencies ? (
    <DatasetDependencies config={formConfig.dependencies} />
  ) : null;

  return (
    <section id="define-dataset">
      <h3>Define Dataset</h3>

      <div className="field-grid">
        <LabelInputPair
          type="text"
          label="Dataset Name"
          fieldName={nameKey}
          value={metadata.name}
          onChange={(v) => updateMetadata({ name: v })}
          validator={TEST_NAME_LENGTH}
          minLength={3}
          maxLength={1024}
          required={true}
        />

        <LabelInputPair
          type="text"
          label="Summary"
          fieldName={summaryKey}
          value={metadata.summary}
          onChange={(v) => updateMetadata({ summary: v })}
          validator={TEST_SUMMARY_LENGTH}
          minLength={3}
          maxLength={4000}
          required={true}
        />

        {formConfig.verbiage.formInputs?.samplesDescription &&
          props.showDataInputs && (
            <SamplesDescriptionInput
              showDataInputs={props.showDataInputs}
              formInputs={formConfig.verbiage.formInputs!}
            />
          )}

        {referenceGenome}

        {props.showVisibilities && <VisibilityOptions jsonPath={jsonPath} />}

        {props.showDataInputs && (
          <RootDataInput
            pathBuilder={props.contentJsonPath}
            dataType={formConfig.dataType}
            fileUpload={fileUpload}
            urlUpload={urlUpload}
            helpText={formConfig.dataInputConfig.helpText}
          />
        )}

        {showDataPropsInput && (
          <DatasetPropertiesInput
            label={formConfig.verbiage.formInputs.datasetProperties.label}
            fieldName={dataPropsFieldName!}
            allowedExtensions={['.txt', '.csv', '.tsv']}
            files={varPropsFiles[dataPropsFieldName!]}
            setFiles={(files) =>
              setAnnotationUploads({
                ...varPropsFiles,
                [dataPropsFieldName!]: files ?? [],
              })
            }
            required={props.requireDatasetPropertiesFile}
            helpText={formConfig.verbiage.formInputs.datasetProperties.helpText}
          />
        )}
      </div>

      {formConfig.verbiage.afterUploadHelpText}

      <UploadButton
        onClick={props.onSubmit}
        submittable={props.submittable}
        buttonText={props.uploadButtonText}
      />
    </section>
  );
};

function useFileProps(
  { dataInputConfig, dataType }: DatasetFormConfig,
  jsonPath: JsonPathBuilder,
  dataFileSelections: FileRefMap,
  setUploads: Consumer<FileRefMap>
): Possible<FileUploadProps> {
  return React.useMemo(
    () =>
      dataInputConfig.byFile == null
        ? undefined
        : {
            ...dataInputConfig.byFile,
            dataType,
            setFiles: (dataFiles) =>
              setUploads({ ...dataFileSelections, ...(dataFiles ?? {}) }),
            pathBuilder: jsonPath,
            files: lodash.isEmpty(dataFileSelections)
              ? undefined
              : dataFileSelections!,
          },

    // Suppress linting: dataInputConfig, dataType, vdiConfig, and jsonPath are
    // static in value regardless of instance equality.
    //
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataFileSelections, setUploads]
  );
}

function useUrlProps(
  { dataInputConfig: { byUrl, byFile }, dataType }: DatasetFormConfig,
  jsonPath: JsonPathBuilder,
  dataFileUrl: Possible<string>,
  setUrl: Consumer<string>
): Possible<UrlUploadProps> {
  return React.useMemo(
    () =>
      byUrl == null
        ? undefined
        : {
            ...byUrl,
            dataType,
            pathBuilder: jsonPath,
            url: dataFileUrl ?? '',
            required: byFile == null,
            setUrl,
          },

    // Suppress linting: byUrl, byFile, dataType, and jsonPath are static in
    // value regardless of instance equality.
    //
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataFileUrl, setUrl]
  );
}
