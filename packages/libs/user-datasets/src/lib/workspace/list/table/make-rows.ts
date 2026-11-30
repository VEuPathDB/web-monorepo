import { DatasetListEntry, Datasets } from '../../../vdi';
import { Func } from '../../../util/types';
import { projectIdToDisplayName } from '@veupathdb/wdk-client/lib/Utils/ProjectConstants';
import { JMap } from '../../../util/collections';
import { datasetUserFullName } from '../../../Utils/formatting';
import { TableRow } from './TableRow';

const SELF_NAME = 'Me';

export const makeRowGenerator = function* (
  userId: number,
  datasets: ReadonlyArray<DatasetListEntry>,
  isCommunityEnabled: boolean,
): Generator<TableRow> {
  const projectDisplayNames = JMap<string, string>();

  const nameMapper: Func<string, string> = projectId =>
    projectDisplayNames.computeIfAbsent(projectId, it => projectIdToDisplayName(it) ?? it);

  for (const dataset of datasets) {
    const isOwned = dataset.owner.userId === userId;

    yield {
      datasetId: dataset.datasetId,
      name: dataset.name,
      summary: dataset.summary,
      type: dataset.type,
      installTargets: dataset.installTargets.map(nameMapper),
      status: dataset.status,
      ownerName: isOwned ? SELF_NAME : datasetUserFullName(dataset.owner),
      isOwned: isOwned,
      sharedWith: isOwned
        ? dataset.shares?.map(datasetUserFullName)?.join(', ') ?? ''
        : SELF_NAME,
      isPublic: isCommunityEnabled && Datasets.isPublic(dataset),
      created: dataset.created,
      fileCount: dataset.fileCount,
      size: dataset.fileSizeTotal,

      // original fields
      owner: dataset.owner,
      shares: dataset.shares,
    };
  }
};
