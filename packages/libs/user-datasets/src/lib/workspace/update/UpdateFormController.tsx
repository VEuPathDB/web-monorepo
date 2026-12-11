import { Modal } from '@veupathdb/coreui';
import { FetchClientError } from '@veupathdb/http-utils';
import {
  DatasetDetails,
  isNotVdiError,
  PartialDatasetPostDetails,
  ServiceError,
  ValidationInfo,
  vdiErrorToHttpCode,
  Visibilities,
} from '@veupathdb/vdi-client';
import { Loading } from '@veupathdb/wdk-client/lib/Components';
import { isEmpty, merge, noop } from 'lodash';
import React, {
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDispatch } from 'react-redux';
import {
  configureFormProps,
  DatasetFormConfig,
} from '../../Common/Configuration';
import {
  DatasetFormContext,
  DatasetFormError,
} from '../../Common/Forms/DatasetFormContext';
import { DatasetFormController } from '../../Common/Forms/DatasetFormController';
import { DatasetFormControllerConfig } from '../../Common/Forms/DatasetFormControllerConfig';
import { DatasetFormProps } from '../../Common/Forms/DatasetFormProps';
import { FIELD_NAME_DATA_PROP_FILE } from '../../Common/Forms/form-constants';
import { newUpdateUploads } from '../../Service';
import { WriteStatus } from '../../Service/Datasets/update-dataset';
import { convertDetailsToMeta } from '../../Service/utils/conversions';
import {
  emptyArray,
  FileRefMap,
  FileRefs,
  findDatasetTypeConfig,
  Func,
  ifDefined,
  ifNotEmpty,
  ifPresent,
  Nullable,
  Possible,
  RequestStatus,
  requireValue,
  Runnable,
  takeUnless,
  using,
} from '../../util';
import { useWorkspaceContext } from '../WorkspaceContext';
import { Submit } from './action';
import { useSubmitState } from './hooks';
import { UpdateForm, UpdateFormProps } from './UpdateForm';
import { cleanUpdate, convertMetaToPatch, toUploadError } from './utils';

export interface UpdateFormControllerProps extends DatasetFormControllerConfig {
  readonly datasetId: string;
  readonly isPromotingToPublic: boolean;
  readonly closeModal: Runnable;
}

// FIXME: MOVE ME
export type UploadError =
  | {
      readonly status: WriteStatus.UserError;
      readonly errors: ReadonlyArray<string> | ValidationInfo;
    }
  | {
      readonly status: WriteStatus.ApplicationError;
      readonly errors: ReadonlyArray<string>;
    };

export const UpdateFormController = ({
  closeModal,
  datasetId,
  datasetTypes,
  formConfigs,
  ...props
}: UpdateFormControllerProps): ReactElement => {
  const { vdi } = useWorkspaceContext();

  const [dataset, setDataset] = useState<DatasetDetails>();
  const [metadata, setMetadata] = useState<PartialDatasetPostDetails>();
  const [varPropsFiles, setVarPropsFiles] = useState<FileRefMap>();

  const dispatch = useDispatch();

  const {
    status: submissionStatus = RequestStatus.NotStarted,
    deleteErrors = emptyArray<Error | ServiceError>(),
    putErrors = emptyArray<Error | ServiceError>(),
    patchError,
  } = useSubmitState() ?? {};

  const updateMetadata = useCallback(
    (meta: PartialDatasetPostDetails) => {
      setMetadata(merge({ ...metadata }, meta));
    },
    [metadata, setMetadata]
  );

  const formContext = useMemo<Nullable<DatasetFormContext>>(() => {
    const errors: Array<DatasetFormError> = [];

    ifPresent(patchError, (it) => errors.push(toUploadError(it)));
    deleteErrors.forEach((it) => errors.push(toUploadError(it)));
    putErrors.forEach((it) => errors.push(toUploadError(it)));

    return metadata && varPropsFiles
      ? {
          metadata,
          updateMetadata,
          varPropsFiles,
          setVarPropsFiles,
          dataFiles: {},
          setDataFiles: noop,
          dataUrl: dataset?.sourceUrl,
          setDataUrl: noop,
          errors: takeUnless(errors, isEmpty),
        }
      : null;
  }, [
    patchError,
    deleteErrors,
    putErrors,
    metadata,
    varPropsFiles,
    updateMetadata,
    dataset?.sourceUrl,
  ]);

  const formConfig = useMemo<Possible<DatasetFormConfig>>(
    () =>
      ifPresent(dataset?.type, (typeRef) =>
        ifPresent(
          findDatasetTypeConfig(typeRef, datasetTypes),
          (typeConfig) => ({
            ...configureFormProps(typeConfig, formConfigs),
            // Disable reference organism input for update form
            dependencies: undefined,
          })
        )
      ),
    [dataset?.type, formConfigs, datasetTypes]
  );

  const submitForm = useCallback<Runnable>(() => {
    const patchBody = requireValue(
      convertMetaToPatch(convertDetailsToMeta(dataset!), cleanUpdate(metadata!))
    );

    dispatch(
      Submit.submitForm(
        datasetId,
        patchBody,
        dataset!.files.datasetProperties?.map(FileRefs.ofExisting) ?? [],
        ifPresent(
          ifNotEmpty(varPropsFiles, newUpdateUploads),
          FileRefs.flatten,
          []
        )
      )
    );
  }, [dataset, datasetId, dispatch, metadata, varPropsFiles]);

  const propFactory = useCallback<Func<DatasetFormProps, UpdateFormProps>>(
    (props) => ({
      ...props,
      submit: submitForm,
      scrollContainerRef: modalScroll,
      originalDetails: convertDetailsToMeta(dataset!),
      originalDataset: dataset!,
      isSubmitting: submissionStatus === RequestStatus.Pending,
    }),
    [dataset, submitForm, submissionStatus]
  );

  useEffect(() => {
    if (datasetId) {
      (async () => {
        const response = await vdi.client.getDatasetDetails(datasetId);
        if (isNotVdiError(response)) {
          setDataset(response);
        } else {
          using(response, ({ status, message }) => {
            throw new FetchClientError(
              message ?? status,
              vdiErrorToHttpCode(status)
            );
          });
        }
      })();
    }
  }, [vdi.client, datasetId]);

  useEffect(
    () => {
      let title = '';

      if (!title) {
        title = document.title;
      }

      if (dataset) {
        document.title = `Edit My Dataset: ${dataset?.name}`;

        setMetadata(
          using(convertDetailsToMeta(dataset), (it) =>
            props.isPromotingToPublic
              ? { ...it, visibility: Visibilities.Public }
              : it
          )
        );

        setVarPropsFiles(
          ifDefined(dataset?.files?.datasetProperties, (files) => ({
            [FIELD_NAME_DATA_PROP_FILE.toString()]: files.map(
              FileRefs.ofExisting
            ),
          })) ?? {}
        );
      }

      return () => {
        document.title = title;
      };
    },

    // This should only be triggered when the vdi dataset result changes.
    //
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dataset]
  );

  const modalScroll = useRef<HTMLDivElement>(null);

  if (!dataset || !formConfig || !formContext) {
    return <Loading />;
  }

  return (
    <>
      <Modal
        visible={true}
        toggleVisible={closeModal}
        includeCloseButton={true}
        themeRole="primary"
        title={document.title}
        titleSize="medium"
        scrollContainerRef={modalScroll}
      >
        <DatasetFormController
          context={formContext}
          propFactory={propFactory}
          form={UpdateForm}
          formConfig={formConfig}
          submissionStatus={submissionStatus}
          submissionProgress={0}
        />
      </Modal>
    </>
  );
};
