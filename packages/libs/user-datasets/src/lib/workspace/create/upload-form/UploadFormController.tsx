import {
  ErrorCodes,
  isNotVdiError,
  PartialDatasetPostDetails,
  PostDatasetDetails,
} from '@veupathdb/vdi-client';
import { useSetDocumentTitle } from '@veupathdb/wdk-client/lib/Utils/ComponentUtils';
import {
  getTransitioner,
  TransitionFunction,
} from '@veupathdb/wdk-client/lib/Utils/PageTransitioner';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory, useRouteMatch } from 'react-router-dom';
import { Dispatch } from 'redux';
import { DatasetFormConfig } from '../../../Common/Configuration';
import {
  DatasetFormContext,
  DatasetFormError,
  FormErrors,
} from '../../../Common/Forms/DatasetFormContext';
import { DatasetFormController } from '../../../Common/Forms/DatasetFormController';
import {
  newDatasetSubmission,
  Uploads,
} from '../../../Service/Datasets/create-dataset';
import { validateFormState } from '../../../Service/Datasets/upload-validation';
import { createValidationError } from '../../../Service/Model/constructors';
import {
  Consumer,
  FileRefMap,
  isNonEmpty,
  Possible,
  RequestStatus,
  Runnable,
} from '../../../util';
import { useWorkspaceContext, VdiBundle } from '../../WorkspaceContext';
import {
  patchMetadata,
  resetFormState,
  setDataFiles,
  setDataType,
  setDataUrl,
  setVarPropsFiles,
} from '../actions';
import {
  clearUploadResult,
  setServiceError,
  setValidationError,
} from '../actions/post-dataset';
import { useFormState } from '../hooks';
import { initState } from '../store';
import { UploadForm } from './UploadForm';

export interface UploadFormControllerProps {
  readonly formConfig: DatasetFormConfig;
}

export function UploadFormController({
  formConfig,
}: UploadFormControllerProps) {
  const { url: baseUrl } = useRouteMatch();
  const { vdi } = useWorkspaceContext();
  const dispatch = useDispatch();

  const { metadata, dataFiles, dataUrl, varPropsFiles, submitRequest } =
    useFormState() ?? initState();

  const [uploadProgress, onProgress] = useState(0);

  const transitioner = getTransitioner(useHistory()).transitionToInternalPage;

  useSetDocumentTitle(formConfig.verbiage.formTitle);
  useEffect(() => {
    dispatch(setDataType(formConfig.dataType));
  }, [dispatch, formConfig.dataType]);

  const submit = useCallback<Runnable>(
    () =>
      submitForm(
        dispatch,
        metadata,
        dataUrl ?? dataFiles,
        varPropsFiles,
        formConfig,
        vdi,
        baseUrl,
        onProgress,
        transitioner
      ),
    [
      dispatch,
      metadata,
      dataUrl,
      dataFiles,
      varPropsFiles,
      formConfig,
      vdi,
      baseUrl,
      onProgress,
      transitioner,
    ]
  );

  const errors = useMemo<Possible<ReadonlyArray<DatasetFormError>>>(
    () =>
      submitRequest.status === RequestStatus.Error
        ? [FormErrors.fromVdi(submitRequest.error)]
        : undefined,
    [submitRequest]
  );

  const context: DatasetFormContext = {
    metadata,
    updateMetadata: useCallback<Consumer<PartialDatasetPostDetails>>(
      (it) => dispatch(patchMetadata(it)),
      [dispatch]
    ),

    dataFiles,
    setDataFiles: useCallback<Consumer<FileRefMap>>(
      (it) => dispatch(setDataFiles(it)),
      [dispatch]
    ),

    dataUrl,
    setDataUrl: useCallback<Consumer<Possible<string>>>(
      (it) => dispatch(setDataUrl(it)),
      [dispatch]
    ),

    varPropsFiles,
    setVarPropsFiles: useCallback<Consumer<FileRefMap>>(
      (it) => dispatch(setVarPropsFiles(it)),
      [dispatch]
    ),

    errors,
  };

  return (
    <DatasetFormController
      context={context}
      form={UploadForm}
      formConfig={formConfig}
      submissionProgress={uploadProgress}
      submissionStatus={submitRequest.status}
      propFactory={(props) => ({ ...props, submit })}
    />
  );
}

const submitForm = async (
  dispatch: Dispatch,
  metadata: PartialDatasetPostDetails,
  data: FileRefMap | string,
  varPropsFiles: FileRefMap,
  formConfig: DatasetFormConfig,
  vdi: VdiBundle,
  baseUrl: string,
  onProgress: Consumer<number>,
  transitioner: TransitionFunction
) => {
  // Clear out previous error attempt messages.
  dispatch(clearUploadResult());

  const dataUrl = typeof data === 'string' ? data : undefined;
  let dataFiles = typeof data === 'string' ? {} : data;

  const validationResult = validateFormState(
    dataFiles,
    metadata,
    formConfig,
    vdi.serviceInfo
  );

  if (isNonEmpty(validationResult)) {
    dispatch(setValidationError(createValidationError(validationResult)));
    return;
  }

  if (formConfig.prepareDataFiles != null) {
    try {
      dataFiles = formConfig.prepareDataFiles(dataFiles);
    } catch (e) {
      dispatch(
        setServiceError({
          status: ErrorCodes.BadRequest,
          message:
            e instanceof Error ? e.message : 'Failed to prepare upload files',
        })
      );
      return;
    }
  }

  let finalFileUploads: Uploads = {
    metadata: metadata as PostDatasetDetails,
    dataUrl,
    dataFiles,
    varPropsFiles,
  };

  const request = newDatasetSubmission({
    ...finalFileUploads,
    metadata: finalFileUploads.metadata as PostDatasetDetails,
  });

  try {
    const result = await vdi.client.postDataset(request, (c, t) =>
      onProgress(Math.floor((c / t) * 100))
    );

    if (isNotVdiError(result)) {
      dispatch(resetFormState());
      transitioner(`${baseUrl}/${result.datasetId}`);
    } else {
      dispatch(setServiceError(result));
    }
  } catch (err) {
    return setServiceError({
      status: ErrorCodes.InternalServerError,
      requestId: 'n/a',
      message: String(err) ?? 'Failed to upload dataset',
    });
  }
};
