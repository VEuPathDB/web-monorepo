import { ErrorCodes, isNotVdiError, PartialDatasetPostDetails, PostDatasetDetails } from '@veupathdb/vdi-client';
import { useSetDocumentTitle } from '@veupathdb/wdk-client/lib/Utils/ComponentUtils';
import { getTransitioner, TransitionFunction } from '@veupathdb/wdk-client/lib/Utils/PageTransitioner';
import { ReactElement, useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useHistory, useRouteMatch } from 'react-router-dom';
import { DatasetFormController } from '../../../common/components/dataset-form';
import { DatasetFormError, FormErrors } from '../../../common/forms';
import { useWorkspaceContext, VdiBundle } from '../../../common/workspace-context';
import { DatasetFormConfig } from '../../../config';
import { createValidationError, FileRefMap, isNonEmpty, RequestStatus } from '../../../utils';
import { Consumer, Possible, Runnable } from '../../../utils/types';
import { Dispatch, Form, initState, Upload, useDispatch } from '../redux';
import { selectFormState } from '../redux/selectors';
import { newDatasetSubmission, Uploads, validateFormState } from '../utils';
import { NewDatasetForm } from './NewDatasetForm';

export type Props = {
  readonly formConfig: DatasetFormConfig;
};

export const NewDatasetFormController = ({ formConfig }: Props): ReactElement => {
  const { url: baseUrl } = useRouteMatch();
  const { vdi } = useWorkspaceContext();
  const dispatch = useDispatch();

  const {
    metadata,
    dataFiles,
    dataUrl,
    varPropsFiles,
    submitRequest,
  } = useSelector(selectFormState) ?? initState();

  const [uploadProgress, onProgress] = useState(0);

  const transitioner = getTransitioner(useHistory()).transitionToInternalPage;

  useSetDocumentTitle(formConfig.verbiage.formTitle);
  useEffect(
    () => { dispatch(Form.setDataType(formConfig.dataType)); },
    [dispatch, formConfig.dataType],
  );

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
    [submitRequest],
  );

  const updateMetadata = useCallback<Consumer<PartialDatasetPostDetails>>(
    it => dispatch(Form.patchMetadata(it)),
    [dispatch]
  );

  const setDataFiles = useCallback<Consumer<FileRefMap>>(
    it => dispatch(Form.setDataFiles(it)),
    [dispatch]
  );

  const setDataUrl = useCallback<Consumer<Possible<string>>>(
    it => dispatch(Form.setDataUrl(it)),
    [dispatch]
  );

  const setVarPropsFiles = useCallback<Consumer<FileRefMap>>(
    it => dispatch(Form.setVarPropsFiles(it)),
    [dispatch]
  );

  return (
    <DatasetFormController
      context={{
        metadata,
        updateMetadata,
        dataFiles,
        setDataFiles,
        dataUrl,
        setDataUrl,
        varPropsFiles,
        setVarPropsFiles,
        errors,
      }}
      form={NewDatasetForm}
      formConfig={formConfig}
      submissionProgress={uploadProgress}
      submissionStatus={submitRequest.status}
      propFactory={(props) => ({ ...props, submit })}
    />
  );
};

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
  dispatch(Upload.clearUploadResult());

  const dataUrl = typeof data === 'string' ? data : undefined;
  let dataFiles = typeof data === 'string' ? {} : data;

  const validationResult = validateFormState(
    dataFiles,
    metadata,
    formConfig,
    vdi.serviceInfo
  );

  if (isNonEmpty(validationResult)) {
    dispatch(Upload.setValidationError(createValidationError(validationResult)));
    return;
  }

  if (formConfig.prepareDataFiles != null) {
    try {
      dataFiles = formConfig.prepareDataFiles(dataFiles);
    } catch (e) {
      dispatch(
        Upload.setServiceError({
          status: ErrorCodes.BadRequest,
          message: e instanceof Error
            ? e.message
            : 'Failed to prepare upload files',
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
      dispatch(Form.resetFormState());
      transitioner(`${baseUrl}/${result.datasetId}`);
    } else {
      dispatch(Upload.setServiceError(result));
    }
  } catch (err) {
    return Upload.setServiceError({
      status: ErrorCodes.InternalServerError,
      requestId: 'n/a',
      message: String(err) ?? 'Failed to upload dataset',
    });
  }
};
