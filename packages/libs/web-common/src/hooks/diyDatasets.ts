import { findAuthorizationToken } from '@veupathdb/http-utils';
import { useCallback, useMemo, useState } from 'react';

import { orderBy } from 'lodash';

import { useWdkService } from '@veupathdb/wdk-client/lib/Hooks/WdkServiceHook';

import { makeEdaRoute } from '../routes';
import { projectId, vdiServiceUrl } from '../config';
import { DatasetListEntry, newVdiClient, successOrThrow } from '@veupathdb/vdi-client';

export function useDiyDatasets() {
  const [requestTimestamp, setRequestTimestamp] = useState(() => Date.now());

  const reloadDiyDatasets = useCallback(() => {
    setRequestTimestamp(() => Date.now());
  }, []);

  const diyDatasets = useWdkService(
    async (wdkService) => {
      if (!vdiServiceUrl) throw Error("not vdi compatible project");
      const user = await wdkService.getCurrentUser();
      if (user.isGuest) return [];
      const vdi = newVdiClient(vdiServiceUrl, findAuthorizationToken(user).value);
      const userDatasets = await successOrThrow(vdi.getDatasetList({
        install_target: projectId,
      }));
      // potentially refactor the following filter as a utility function
      // other similar uses: DatasetManagement.tsx and BigwigDatasetDetail.tsx
      const validUserDatasets = userDatasets.filter(
        ({
          status: {
            upload: { status: uploadStatus },
            import: { status: importStatus } = {},
            install: installations,
          },
        }) =>
          uploadStatus === 'success' &&
          importStatus === 'complete' &&
          installations?.some(
            ({ installTarget, meta, data }) =>
              installTarget === projectId &&
              data?.status === 'complete' &&
              (meta == null || meta.status === 'complete')
          )
      );
      const unsortedDiyEntries = validUserDatasets.map(userDatasetToMenuItem);
      return orderBy(unsortedDiyEntries, ({ name }) => name);
    },
    [requestTimestamp]
  );

  const communityDatasets = useWdkService(
    async (wdkService) => {
      if (!vdiServiceUrl) throw Error("not vdi compatible project");
      const user = await wdkService.getCurrentUser();
      if (user.isGuest) return [];
      const vdi = newVdiClient(vdiServiceUrl, findAuthorizationToken(user).value);
      try {
        const userDatasets = await successOrThrow(vdi.getPublicDatasetList());
        const unsortedDiyEntries = userDatasets
          .filter((userDataset) =>
            userDataset.installTargets.includes(projectId)
          )
          .map(userDatasetToMenuItem);
        return orderBy(unsortedDiyEntries, ({ name }) => name);
      } catch (error) {
        // Community datasets are supplementary and public; a failure to load
        // them (e.g. a 401 from a stale guest session) should degrade to an
        // empty list rather than surface a global "something went wrong" modal.
        console.error('Failed to load community datasets', error);
        return [];
      }
    },
    [requestTimestamp]
  );

  return useMemo(
    () => ({
      diyDatasets,
      communityDatasets,
      reloadDiyDatasets,
    }),
    [diyDatasets, communityDatasets, reloadDiyDatasets]
  );
}

export interface EnrichedUserDataset extends DatasetListEntry {
  wdkDatasetId: string;
  baseEdaRoute: string;
  userDatasetsRoute: string;
}

function userDatasetToMenuItem(
  userDataset: DatasetListEntry
): EnrichedUserDataset {
  const wdkDatasetId = `EDAUD_${userDataset.datasetId}`;
  return {
    wdkDatasetId,
    baseEdaRoute: `${makeEdaRoute(wdkDatasetId)}`,
    userDatasetsRoute: `/workspace/datasets/${userDataset.datasetId}`,
    ...userDataset,
  };
}
