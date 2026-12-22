import { ReactElement } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import { ManagementViewController } from './ManagementViewController';

export const ManagementRoutes: ReadonlyArray<string> = ['/:id', '/:id/edit'];

type RouteParams = { readonly id: string };

/**
 * Renders the dataset details page (`/:id`), with the edit modal open when the
 * URL ends in `/edit` (`/:id/edit`). Both URLs must reach this same component
 * so that opening the modal does not remount the page.
 */
export const ManageOrEditDatasetRoute = ({
  match: { params: { id: datasetId } }
}: RouteComponentProps<RouteParams>): ReactElement => (
  <ManagementViewController
    datasetId={datasetId}
    showDatasetNameAttribute={true}
    showAllDatasetsLink={true}
  />
);
