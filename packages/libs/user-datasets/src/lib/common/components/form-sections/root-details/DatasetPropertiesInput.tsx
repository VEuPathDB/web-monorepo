import lodash from 'lodash';
import React from 'react';
import { Consumer, Possible } from '../../../../util';
import { FileRefList } from '../../../../util/file-refs';
import { LabelInputPair } from '../../form-common';

export interface DatasetPropertiesInputProps {
  readonly label: string;
  readonly fieldName: string;
  readonly required?: boolean;
  readonly allowMultiple?: boolean;
  readonly allowedExtensions?: ReadonlyArray<string>;

  readonly files: Possible<FileRefList>;
  readonly setFiles: Consumer<Possible<FileRefList>>;

  readonly helpText?: () => React.ReactElement;
}

export function DatasetPropertiesInput(
  props: DatasetPropertiesInputProps
): React.ReactElement {
  let buttonText = lodash.isEmpty(props.files) ? 'Choose File' : 'Change File';

  if (props.allowMultiple) buttonText += '(s)';

  return (
    <LabelInputPair
      type="file"
      label={props.label}
      buttonText={buttonText}
      fieldName={props.fieldName}
      multiple={props.allowMultiple === true}
      required={props.required === true}
      accept={props.allowedExtensions?.join(',')}
      value={props.files}
      onChange={props.setFiles}
      helpText={props.helpText?.()}
    />
  );
}
