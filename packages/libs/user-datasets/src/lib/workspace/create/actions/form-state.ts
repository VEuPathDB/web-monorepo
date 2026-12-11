import {
  PartialDatasetPostDetails,
  PartialDatasetType,
} from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { Possible } from '../../../util';
import { FileRefMap } from '../../../util/file-refs';

export const setVarPropsFiles = makeActionCreator(
  'ud/new/variable-props',
  identity<FileRefMap>
);

export const setDataFiles = makeActionCreator(
  'ud/new/data-files',
  identity<FileRefMap>
);

export const setDataType = makeActionCreator(
  'ud/new/set-type',
  identity<PartialDatasetType>
);

export const setDataUrl = makeActionCreator(
  'ud/new/set-url',
  identity<Possible<string>>
);

export const resetFormState = makeActionCreator('ud/new/reset-form');
export const patchMetadata = makeActionCreator(
  'ud/new/update-metadata',
  identity<PartialDatasetPostDetails>
);
