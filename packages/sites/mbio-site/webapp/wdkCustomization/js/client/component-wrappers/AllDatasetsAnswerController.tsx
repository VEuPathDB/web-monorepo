import React from 'react';
import { Link } from 'react-router-dom';
import { safeHtml } from '@veupathdb/wdk-client/lib/Utils/ComponentUtils';
import { makeEdaRoute } from '@veupathdb/web-common/lib/routes';
import {
  createMergedDatasetsAnswerController,
  useShowAllRecords,
} from '@veupathdb/web-common/lib/component-wrappers/MergedDatasetsAnswerController';

/**
 * The AllDatasets results page: curated datasets merged with the user's
 * private and public user datasets, filterable by source.
 */
export const MergedDatasetsAnswer = createMergedDatasetsAnswerController({
  datasetRecordClassName: 'dataset',
  datasetQuestionName: 'AllDatasets',
  userDatasetRecordClassName: 'userdataset',
  userDatasetQuestionName: 'AllUserDatasets',
  useRecordFilter: useShowAllRecords,
  renderPrimaryKeyCellContent: ({ value, record }) => (
    <Link to={`${makeEdaRoute(record.id[0].value)}/new/details`}>
      {safeHtml(String(value))}
    </Link>
  ),
});
