import { RadioList } from '@veupathdb/wdk-client/lib/Components';
import React, { ReactElement, ReactNode, useState } from 'react';
import {
  DatasetTypeConfig,
  FileUploadConfig,
  UrlUploadConfig,
} from '../../../../Common/Configuration';
import { Consumer, JsonPathBuilder, Possible } from '../../../../util';
import { FileRefMap } from '../../../../util/file-refs';
import { formatFileSize } from '../../../../public/formatting';
import { DataFileInputList } from './DataFileInput';

// region Root Dataset Data Input Component

export interface RootDataInputProps {
  readonly dataType: DatasetTypeConfig;
  readonly fileUpload?: FileUploadProps;
  readonly urlUpload?: UrlUploadProps;
  readonly pathBuilder: JsonPathBuilder;
  readonly helpText?: () => ReactNode;
}

type UploadType = 'file' | 'url';

/**
 * Input(s) for users to upload dataset data files.
 *
 * The returned element may be a single input, or a RadioList of inputs based
 * on the input configuration.
 */
export const RootDataInput = (props: RootDataInputProps): ReactElement => {
  let uploadInputs = buildUploadInputs(props);

  const [selectedInput, setSelectedInput] = useState<UploadType>('file');

  if (uploadInputs.length === 0) {
    console.error(
      'no upload types are allowed by the upload form configuration'
    );
    return <div>No data uploads are permitted.</div>;
  }

  const helpText =
    typeof props.helpText === 'function' ? (
      <div className="column-2">{props.helpText()}</div>
    ) : undefined;

  if (uploadInputs.length === 1)
    return (
      <>
        {uploadInputs[0][1]}
        {helpText}
      </>
    );

  const radioListItems = uploadInputs.map(([kind, element]) => ({
    value: kind,
    display: element,
  }));

  return (
    <>
      <RadioList
        name="upload-type"
        value={selectedInput}
        onChange={(value) => setSelectedInput(value as UploadType)}
        items={radioListItems}
      />
      {helpText}
    </>
  );
};

function buildUploadInputs(
  props: RootDataInputProps
): Array<[UploadType, ReactElement]> {
  const { fileUpload, urlUpload, dataType, pathBuilder } = props;

  const inputs: Array<[UploadType, ReactElement]> = [];

  const fieldProps: UploadFieldProps = {
    dataType: dataType,
    pathBuilder: pathBuilder,
  };

  if (fileUpload !== undefined)
    inputs.push(['file', <FileInput {...fileUpload} {...fieldProps} />]);

  if (urlUpload !== undefined)
    inputs.push([
      'url',
      urlInput({
        ...urlUpload,
        ...fieldProps,
      }),
    ]);

  return inputs;
}

// endregion Root Dataset Data Input Component

interface UploadFieldProps {
  readonly pathBuilder: JsonPathBuilder;

  readonly dataType: DatasetTypeConfig;
}

// region File Input Sub-Component

interface FileUploadState {
  readonly files: Possible<FileRefMap>;
  readonly setFiles: Consumer<FileRefMap>;
}

export type FileUploadProps = UploadFieldProps &
  FileUploadConfig &
  FileUploadState;

function FileInput(props: FileUploadProps): ReactElement {
  const fieldName = props.pathBuilder.appendToString('dataFile');

  const baseField = (
    <DataFileInputList
      dataType={props.dataType}
      inputConfigs={props.fileInputs ?? []}
      fieldName={fieldName}
    />
  );

  const helpText = (
    <div className="column-2 file-input-help">
      <i>
        {props.helpText !== undefined
          ? props.helpText()
          : 'Uncompressed file cannot be greater than ' +
            formatFileSize(props.dataType.vdiConfig.maxFileSize) +
            '.'}
      </i>
    </div>
  );

  return (
    <>
      {props.renderOverride ? props.renderOverride(baseField) : baseField}
      {helpText}
    </>
  );
}

// endregion File Input Sub-Component

// region URL Input Sub-Component

interface UrlUploadState {
  readonly url: string;
  readonly setUrl: Consumer<string>;
  readonly required: boolean;
}

export type UrlUploadProps = UrlUploadConfig &
  UrlUploadState &
  UploadFieldProps;

function urlInput(props: UrlUploadProps): ReactElement {
  const fieldName = props.pathBuilder.appendToString('url');
  const className = props.required ? 'required' : undefined;
  const baseField = (
    <input
      type="url"
      name={fieldName}
      id={fieldName}
      value={props.url}
      onChange={(e) => props.setUrl(e.currentTarget.value)}
    />
  );

  return (
    <>
      <label className={className}>Upload URL</label>
      {props.renderOverride ? props.renderOverride(baseField) : baseField}
    </>
  );
}

// endregion URL Input Sub-Component
