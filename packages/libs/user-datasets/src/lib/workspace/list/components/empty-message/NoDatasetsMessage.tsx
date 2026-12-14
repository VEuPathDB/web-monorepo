import { Link } from '@veupathdb/wdk-client/lib/Components';
import { ReactElement } from 'react';
import { useRouteMatch } from 'react-router-dom';
import { useWorkspaceContext } from '../../../../common/workspace-context';
import { uploadsAllowed } from '../../../../utils';

import './NoDatasetsMessage.scss';

export const NoDatasetsMessage = (): ReactElement => {
  const { url: baseUrl } = useRouteMatch();
  const { helpRoute, workspaceConfig } = useWorkspaceContext();

  return (
    <div className="no-datasets">
      <div className="lead">
        You do not have any datasets.
      </div>
      <ul>
        {uploadsAllowed(workspaceConfig)
          ? (
            <li>
              Try adding a dataset using the{' '}
              <Link to={`${baseUrl}/new`}>New upload</Link> section above.
            </li>
          )
          : (
            <li>
              To add a dataset, go to{' '}
              <a href="https://veupathdb.globusgenomics.org">VEuPathDB Galaxy</a>.
            </li>
          )
        }
        <li>
          For an overview of the functionality, see the{' '}
          <Link to={`${helpRoute}`}>Help</Link> page.
        </li>
      </ul>
    </div>
  );
};
