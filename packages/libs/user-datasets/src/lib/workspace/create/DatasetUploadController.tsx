import { NotFoundController } from '@veupathdb/wdk-client/lib/Controllers';
import { isEmpty } from 'lodash';
import React, { ReactElement, useMemo } from 'react';
import { useRouteMatch } from 'react-router-dom';
import {
  configureFormProps,
  DatasetFormConfigurators,
  DatasetTypeConfig,
} from '../../Common/Configuration';
import { findDatasetTypeConfig, ifDefined, DataTypes } from '../../util';
import { UploadTypeMenu } from './type-selection';
import { UploadFormController } from './upload-form/UploadFormController';

export type Props = {
  readonly formConfigurators: DatasetFormConfigurators;
  readonly availableDataTypes: ReadonlyArray<DatasetTypeConfig>;
};

type RouteParams = {
  readonly type?: string;
};

export const DatasetUploadController = (props: Props): ReactElement =>
  props.availableDataTypes.length === 1 ? (
    <SingleTypeUpload {...props} />
  ) : (
    <MultiTypeUpload {...props} />
  );

const SingleTypeUpload = ({
  formConfigurators,
  availableDataTypes: [dataType],
}: Props): ReactElement => {
  const formConfig = useMemo(
    () => configureFormProps(dataType, formConfigurators),
    [dataType, formConfigurators]
  );

  return <UploadFormController formConfig={formConfig} />;
};

const MultiTypeUpload = ({
  availableDataTypes,
  formConfigurators,
}: Props): ReactElement => {
  const {
    params: { type },
  } = useRouteMatch<RouteParams>();

  const dataType = useMemo(
    () =>
      ifDefined(type, (it) =>
        findDatasetTypeConfig(DataTypes.parse(it), availableDataTypes)
      ),
    [type, availableDataTypes]
  );

  const formConfig = useMemo(
    () => (dataType ? configureFormProps(dataType, formConfigurators) : null),
    [dataType, formConfigurators]
  );

  if (!dataType) {
    return isEmpty(type) ? (
      <UploadTypeMenu availableDataTypes={availableDataTypes} />
    ) : (
      <NotFoundController />
    );
  }

  return <UploadFormController formConfig={formConfig!} />;
};
