import { DatasetId } from '@veupathdb/vdi-client';
import { Dispatch } from 'redux';
import { DataNoun } from '../../../Common/Configuration';
import { Delete, Share } from '../actions';
import { TableRow } from './TableRow';

export const removeDatasets = (
  datasets: ReadonlyArray<TableRow>,
  dispatch: Dispatch,
  dataNoun: DataNoun,
  userId: number
) => {
  const [noun, pronoun] =
    datasets.length === 1
      ? [`this ${dataNoun.singular.toLowerCase()}`, 'it']
      : [`these ${dataNoun.plural.toLowerCase()}`, 'them'];

  const datasetsToDelete: Array<DatasetId> = [];
  const sharesToHide: Array<DatasetId> = [];

  const affectedUsers = new Set<number>();

  for (const dataset of datasets) {
    if (dataset.isOwned) {
      dataset.shares?.forEach((it) => affectedUsers.add(it.userId));
      datasetsToDelete.push(dataset.datasetId);
    } else {
      sharesToHide.push(dataset.datasetId);
    }
  }

  let message = `Are you sure you want to delete ${noun}?`;
  if (affectedUsers.size > 0) {
    message += ` You have shared ${pronoun} with ${affectedUsers.size} users.`;
  }

  if (window.confirm(message)) {
    dispatch(Delete.deleteDatasets(datasetsToDelete));
    dispatch(Share.unshareDatasets(sharesToHide, userId));
  }
};
