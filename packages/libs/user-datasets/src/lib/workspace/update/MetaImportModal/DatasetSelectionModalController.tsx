import { Loading } from '@veupathdb/coreui';
import { DatasetId, DatasetListEntry } from '@veupathdb/vdi-client';
import { useWdkService } from '@veupathdb/wdk-client/lib/Hooks/WdkServiceHook';
import React, { ReactElement, useEffect, useState } from 'react';
import { ifDefined } from '../../../util';
import { successOrThrow } from '../../../vdi';
import { useWorkspaceContext } from '../../WorkspaceContext';
import { DatasetSelectionModal } from './DatasetSelectionModal';
import { MetadataImportModalProps } from './MetadataImportModalProps';

export interface DatasetSelectionListEntry extends DatasetListEntry {
  readonly isCommunity: boolean;
}

export function DatasetSelectionModalController(
  props: MetadataImportModalProps
): ReactElement {
  const [datasets, setDatasets] = useState<DatasetSelectionListEntry[]>();
  const [selection, setSelection] = useState<DatasetId>();

  const {
    vdi: { client: vdi },
  } = useWorkspaceContext();

  const userId = useWdkService((wdk) => wdk.getCurrentUser())?.id;

  useEffect(
    () => {
      if (vdi) {
        // index of dataset ids for datasets that are explicitly visible to the
        // current user either by ownership or direct share.  Used to both avoid
        // dupes from the community list, and to enable filtering out community
        // datasets without removing shared datasets.
        const usersOwnDatasets: Record<string, boolean> = {};

        // list of all datasets that will be used by the selection table
        const allDatasets: Array<DatasetSelectionListEntry> = [];

        (async function () {
          for (const dataset of successOrThrow(await vdi.getDatasetList())) {
            usersOwnDatasets[dataset.datasetId] = true;
            allDatasets.push({ ...dataset, isCommunity: false });
          }

          for (const dataset of successOrThrow(
            await vdi.getPublicDatasetList()
          )) {
            // Ignore datasets that were in the user's own dataset list, as they
            // were directly shared and that visibility takes priority over
            // general public visibility.
            if (!usersOwnDatasets[dataset.datasetId])
              allDatasets.push({ ...dataset, isCommunity: true });
          }

          setDatasets(allDatasets);
        })();
      }
    },
    // eslint-disable-next-line -- don't care if it is the same 'vdi' object
    [vdi != null]
  );

  if (datasets === undefined || userId === undefined) return <Loading />;

  return (
    <DatasetSelectionModal
      {...props}
      selection={selection}
      setSelection={setSelection}
      datasets={datasets}
      closeAction={props.hideModal}
      copyAction={() => {
        ifDefined(selection, props.onDatasetSelect);
        props.hideModal();
      }}
    />
  );
}
