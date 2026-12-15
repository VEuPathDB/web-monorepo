import { isEmpty } from 'lodash';
import React, { ReactElement } from 'react';
import { DatasetTypeConfig, FileInputConfig } from 'ud/config';
import { FileRef, filterNullish, testFileRequired } from 'ud/utils';
import { Consumer, Nullable, Possible } from 'ud/utils/types';
import { useFormContext } from '../../../forms';
import { useWorkspaceContext } from '../../../workspace-context';
import { LabelInputPair } from '../../form-common';

export type DataFileInputListProps = {
  readonly fieldName: string;
  readonly dataType: DatasetTypeConfig;
  readonly inputConfigs: ReadonlyArray<FileInputConfig>;
  readonly disabled?: boolean;
};

export const DataFileInputList = (props: DataFileInputListProps): Nullable<ReactElement> => {
  const { dataFiles, setDataFiles } = useFormContext();

  const configs: Array<DataFileInputProps> = props.inputConfigs.map((it, i) => {
    const fieldName: string = `${props.fieldName}[${i}]`;

    return {
      ...props,
      fieldName,
      inputIndex: i,
      inputConfig: it,
      files: dataFiles[fieldName],
      setFiles: (files) => {
        setDataFiles({
          ...dataFiles,
          [fieldName]: filterNullish(files),
        });
      },
    };
  });

  for (const config of configs) {
    if (config.inputConfig.configOverride) {
      configs[config.inputIndex] = config.inputConfig.configOverride(
        config,
        configs,
      );
    }
  }

  return (
    <>
      {configs.map((config, i) => (
        <DataFileInput key={i} {...config} />
      ))}
    </>
  );
};

export interface DataFileInputProps {
  readonly fieldName: string;
  readonly dataType: DatasetTypeConfig;

  readonly inputConfigs: ReadonlyArray<FileInputConfig>;
  readonly inputIndex: number;

  readonly disabled?: boolean;

  readonly inputConfig: FileInputConfig;

  readonly setFiles: Consumer<ReadonlyArray<FileRef>>;
  readonly files: Possible<ReadonlyArray<FileRef>>;
}

export const DataFileInput = (props: DataFileInputProps): ReactElement => {
  const {
    vdi: {
      serviceInfo: { features },
    },
  } = useWorkspaceContext();

  const { inputConfig } = props;

  const acceptValue =
    inputConfig.accept ??
    buildFileExtensionList(
      features.supportedArchiveTypes,
      props.dataType.vdiConfig.allowedFileExtensions,
    );

  const buttonText =
    inputConfig.buttonText ??
    (isEmpty(props.files) ? 'Choose file' : 'Change file');

  const validator = inputConfig.required && isEmpty(props.files)
    ? testFileRequired
    : undefined;

  return (
    <LabelInputPair
      type="file"
      label={inputConfig.label ?? 'Data File'}
      fieldName={props.fieldName}
      buttonText={buttonText}
      accept={acceptValue}
      disabled={props.disabled}
      required={props.inputConfig.required}
      value={props.files}
      onChange={props.setFiles}
      validator={validator}
    />
  );
};

const buildFileExtensionList = (
  coreExtensions: ReadonlyArray<string>,
  dataTypeExtensions: ReadonlyArray<string>,
): string => {
  const joined = [];

  for (const ext of dataTypeExtensions) {
    joined.push(sanitizeFileExtension(ext));
  }

  for (const ext of coreExtensions) {
    joined.push(sanitizeFileExtension(ext));
  }

  return joined.join(',');
};

/**
 * Trim multi-segment file extensions due to a mac-specific chromium file
 * browser bug which prevents such files from being selected.
 *
 * This issue was still being reported in 2023.
 */
const sanitizeFileExtension = (ext: string): string => {
  const i = ext.lastIndexOf('.');

  if (i === 0) return ext;

  if (i < 0) return '.' + ext;

  return ext.substring(i);
};
