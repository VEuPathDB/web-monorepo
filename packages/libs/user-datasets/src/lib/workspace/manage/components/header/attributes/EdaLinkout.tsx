import { Public } from '@material-ui/icons';
import { DatasetDetails } from '@veupathdb/vdi-client';
import { identity } from 'lodash';
import React, { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { useWorkspaceContext } from 'ud-common/workspace-context';
import { diyUserDatasetIdToWdkRecordId } from '../../../../../public';
import { useDatasetDetails } from '../../../redux';
import { Attribute } from './Attribute';

/**
 * Names of the dataset types that this component should render for.
 */
const RELEVANT_TYPES: ReadonlyArray<string> = ['isasimple', 'stf'];

export const EdaLinkout = (): ReactElement => {
  const dataset = useDatasetDetails(identity<DatasetDetails>)!;

  const { workspaceConfig: { fetchEdaStudyMetadata } } = useWorkspaceContext();

  if (!RELEVANT_TYPES.includes(dataset.type.name)) {
    return <></>;
  }

  const wdkDatasetId = diyUserDatasetIdToWdkRecordId(dataset.datasetId);
  const { workspaceUrl, mapUrl } = fetchEdaStudyMetadata(wdkDatasetId);

  const links: Array<ReactElement> = [];

  if (workspaceUrl || mapUrl) {
    links.push(
      <Attribute label="Explore" key="explore">
        <ul className="eda-linkout">
          {!workspaceUrl ? null : (
            <li>
              <Link to={workspaceUrl}>
                <i className="ebrc-icon-edaIcon"></i> Dataset Explorer
              </Link>
              <br />
            </li>
          )}
          {!mapUrl ? null : (
            <li>
              <Link to={mapUrl}>
                <Public
                  fontSize="inherit"
                  style={{ opacity: 0.75, verticalAlign: '-2px' }}
                />{' '}
                Map Explorer
              </Link>
            </li>
          )}
        </ul>
      </Attribute>
    );
  }

  if (workspaceUrl)
    links.push(
      <Attribute label="View" key="view">
        <Link to={`${workspaceUrl}/details`}>Dataset details</Link>
      </Attribute>
    );

  return <>{links}</>;
};
