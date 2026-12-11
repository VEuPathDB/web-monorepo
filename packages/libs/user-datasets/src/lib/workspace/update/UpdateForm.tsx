import {
  DatasetDetails,
  PartialDatasetPostDetails,
} from '@veupathdb/vdi-client';
import { isEmpty, isEqual } from 'lodash';
import React, {
  ReactElement,
  RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  SubmittableState,
  UploadButton,
  UploadErrorBanner,
} from '../../common/components';
import {
  MetadataSection,
  RootDetailsSection,
} from '../../common/components/form-sections';
import { useFormContext } from '../../Common/Forms/DatasetFormContext';
import { DatasetFormProps } from '../../Common/Forms/DatasetFormProps';
import { isDatasetFormValid } from '../../Common/Forms/form-validation';
import { FileReferenceType, ifDefined, JsonPathBuilder } from '../../util';

export interface UpdateFormProps extends DatasetFormProps {
  readonly originalDataset: DatasetDetails;
  readonly originalDetails: PartialDatasetPostDetails;
  readonly scrollContainerRef: RefObject<HTMLElement>;
  readonly isSubmitting: boolean;
}

export function UpdateForm({
  originalDataset,
  originalDetails,
  scrollContainerRef,
  ...props
}: UpdateFormProps): ReactElement {
  const { metadata: datasetDetails, varPropsFiles, errors } = useFormContext();

  const metaPath = JsonPathBuilder.Root;

  const [formIsValid, setFormIsValid] = useState<boolean>(true);

  const userHasChangedSomething = useMemo(
    () =>
      !isEqual(datasetDetails, originalDetails) ||
      Object.values(varPropsFiles).some((files) =>
        files.some((it) => it.type !== FileReferenceType.RemoteReference)
      ),
    [datasetDetails, originalDetails, varPropsFiles]
  );

  // Determine if the upload form should be submittable, and if not, why not.
  // !! This is intentionally not nested ternaries!  The automated code
  // !! formatting in use by some committers makes nested ternaries
  // !! nearly incomprehensible.
  const uploadSubmittable = useMemo(() => {
    if (!formIsValid) {
      return SubmittableState.Invalid;
    }

    if (props.isSubmitting) {
      return SubmittableState.InProgress;
    }

    if (!userHasChangedSomething) {
      return SubmittableState.NothingToDo;
    }

    return SubmittableState.Submittable;
  }, [formIsValid, props.isSubmitting, userHasChangedSomething]);

  const updateSection = useRef<HTMLElement>(null);

  const isMissingDatasetProperties = useMemo(
    () =>
      datasetDetails.visibility === 'public' &&
      props.formConfig.dataType.vdiConfig.usesDataProperties &&
      isEmpty(varPropsFiles) &&
      isEmpty(originalDataset.files.datasetProperties),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [datasetDetails]
  );

  useEffect(
    () =>
      setFormIsValid(
        ifDefined(
          datasetDetails,
          (dd) =>
            isDatasetFormValid(dd, props.formConfig, updateSection) &&
            !isMissingDatasetProperties
        ) ?? false
      ),
    // formState covers relevant state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [datasetDetails, props, isMissingDatasetProperties]
  );

  const rawSubmit = props.submit;

  const onSubmit = React.useCallback(() => {
    rawSubmit();
    scrollContainerRef.current?.scroll(0, 0);
  }, [rawSubmit, scrollContainerRef]);

  return (
    <section id="dataset-update" ref={updateSection}>
      {errors && (
        <header>
          <UploadErrorBanner errors={errors} />
        </header>
      )}

      <form>
        <RootDetailsSection
          formConfig={props.formConfig}
          detailsJsonPath={metaPath}
          contentJsonPath={JsonPathBuilder.Root}
          onSubmit={onSubmit}
          submittable={uploadSubmittable}
          showVisibilities={true}
          showDataInputs={false}
          uploadButtonText="Update Dataset"
          requireDatasetPropertiesFile={isMissingDatasetProperties}
        />

        <MetadataSection
          formConfig={props.formConfig}
          jsonPath={metaPath}
          openMetaImport={props.openMetaImportModal}
        />

        <UploadButton
          onClick={onSubmit}
          submittable={uploadSubmittable}
          buttonText="Update Dataset"
        />
      </form>
    </section>
  );
}
