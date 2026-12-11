import { DatasetDetails } from '@veupathdb/vdi-client';
import React, { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { useWorkspaceContext } from '../../../../../common/context';
import { diyUserDatasetIdToWdkRecordId } from '../../../../../public';
import { Attribute } from './Attribute';

/**
 * Names of the dataset types that this component should render for.
 */
const RELEVANT_TYPES: ReadonlyArray<string> = ['isasimple', 'stf'];

export type EdaLinkoutProps = {
  readonly dataset: DatasetDetails;
};

export const EdaLinkout = ({ dataset }: EdaLinkoutProps): ReactElement => {
  const { workspaceConfig: { fetchEdaStudyMetadata } } = useWorkspaceContext();

  if (!RELEVANT_TYPES.includes(dataset.type.name)) {
    return <></>;
  }

  const wdkDatasetId = diyUserDatasetIdToWdkRecordId(dataset.datasetId);
  const { workspaceUrl, mapUrl } = fetchEdaStudyMetadata(wdkDatasetId);

  return (
    <Attribute label="Explore">
      <ul className="eda-linkout">
        {!workspaceUrl ? null : (
          <li>
            <Link to={workspaceUrl}>Browse and visualize</Link>
            <br />
          </li>
        )}
        {!workspaceUrl ? null : (
          <li>
            <Link to={`${workspaceUrl}/details`}>User dataset details</Link>
          </li>
        )}
        {!mapUrl ? null : (
          <li>
            <Link to={mapUrl}>
              <i className="ebrc-icon-edaIcon"></i> Explore in MapVEu
            </Link>
          </li>
        )}
      </ul>
    </Attribute>
  );
};
