import { isEmpty } from 'lodash';
import React, { ReactElement, ReactNode } from 'react';
import { FileRefList } from '../../../../utils';
import { Consumer, Possible } from '../../../../utils/types';
import { LabelInputPair } from '../../form-common';

export type Props = {
  readonly label: ReactNode;
  readonly fieldName: string;
  readonly required?: boolean;
  readonly allowMultiple?: boolean;
  readonly allowedExtensions?: ReadonlyArray<string>;

  readonly files: Possible<FileRefList>;
  readonly setFiles: Consumer<Possible<FileRefList>>;

  readonly helpText?: () => ReactNode;
};

export const DatasetPropertiesInput = (props: Props): ReactElement => {
  let buttonText = isEmpty(props.files) ? 'Choose File' : 'Change File';

  if (props.allowMultiple)
    buttonText += '(s)';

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
};
