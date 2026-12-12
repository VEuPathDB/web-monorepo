import { DatasetId } from '@veupathdb/vdi-client';

export const isDiyWdkRecordId = (wdkDatasetId: string) =>
  wdkDatasetId.startsWith('EDAUD_');

export const wdkRecordIdToDiyUserDatasetId = (wdkDatasetId: string): DatasetId => {
  if (!isDiyWdkRecordId(wdkDatasetId)) {
    throw new Error(`Tried to obtain the user dataset id of an incompatible WDK record with id ${wdkDatasetId}`);
  }

  return wdkDatasetId.replace(/^EDAUD_/, '');
};

export const diyUserDatasetIdToWdkRecordId = (userDatasetId: DatasetId) =>
  `EDAUD_${userDatasetId}`;
