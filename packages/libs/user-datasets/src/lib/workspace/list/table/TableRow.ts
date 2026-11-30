import { DatasetId } from '../../../vdi';
import { DatasetListShareUser, DatasetType, DatasetUser, StatusInfo } from '../../../vdi/responses';
import { Possible } from '../../../util/types';

export interface TableRow {
  readonly datasetId: DatasetId;
  readonly name: string;
  readonly summary: string;
  readonly type: DatasetType;
  readonly installTargets: ReadonlyArray<string>;
  readonly status: StatusInfo;
  readonly ownerName: string;
  readonly isOwned: boolean;
  readonly sharedWith: string;
  readonly isPublic: boolean;
  readonly created: string;
  readonly fileCount: number;
  readonly size: number;

  readonly owner: DatasetUser;
  readonly shares: Possible<ReadonlyArray<DatasetListShareUser>>;
};