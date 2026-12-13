import { PartialDatasetPostDetails, PartialDatasetType } from '@veupathdb/vdi-client';
import { makeActionCreator } from '@veupathdb/wdk-client/lib/Utils/ActionCreatorUtils';
import { identity } from 'lodash';
import { FileRefMap } from '../../../utils';
import { Possible } from '../../../utils/types';

export const patchMetadata = makeActionCreator('ud/new/update-metadata', identity<PartialDatasetPostDetails>);
export const resetFormState = makeActionCreator('ud/new/reset-form');
export const setDataFiles = makeActionCreator('ud/new/data-files', identity<FileRefMap>);
export const setVarPropsFiles = makeActionCreator('ud/new/variable-props', identity<FileRefMap>);
export const setDataType = makeActionCreator('ud/new/set-type', identity<PartialDatasetType>);
export const setDataUrl = makeActionCreator('ud/new/set-url', identity<Possible<string>>);
