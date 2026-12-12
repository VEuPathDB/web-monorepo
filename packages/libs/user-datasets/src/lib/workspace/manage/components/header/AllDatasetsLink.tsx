import Icon from '@veupathdb/wdk-client/lib/Components/Icon/IconAlt';
import Link from '@veupathdb/wdk-client/lib/Components/Link';
import React from 'react';
import { useRouteMatch } from 'react-router-dom';
import { useWorkspaceContext } from '../../../../common/workspace-context';

export const AllDatasetsLink = (): React.ReactElement => {
  const { url } = useRouteMatch();
  const { workspaceTitle } = useWorkspaceContext();

  return (
    <Link className="AllDatasetsLink" to={url}>
      <Icon fa="chevron-left" />
      &nbsp; Manage {workspaceTitle}
    </Link>
  );
};
