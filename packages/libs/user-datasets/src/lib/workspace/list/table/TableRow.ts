import {
  DatasetType,
  DatasetId,
  ListEntryShareUser,
  PartialUser,
  StatusInfo,
} from '@veupathdb/vdi-client';
import { Possible } from '../../../utils';

export type TableRow = {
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

  readonly owner: PartialUser;
  readonly shares: Possible<ReadonlyArray<ListEntryShareUser>>;
};
