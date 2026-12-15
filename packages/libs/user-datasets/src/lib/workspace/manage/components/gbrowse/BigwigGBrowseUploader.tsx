import Icon from '@veupathdb/wdk-client/lib/Components/Icon/IconAlt';
import React, { ReactElement } from 'react';

import './BigwigGBrowseUploader.scss';

export type Props = {
  readonly sequenceId: string;
  readonly genome: string;
  readonly datasetName: string;
  readonly dataFileName: string;
};

export const BigwigGBrowseUploader = ({
  dataFileName,
  datasetName,
  genome,
  sequenceId,
}: Props): ReactElement => {
  const jbrowseTrackName = datasetName + ' ' + dataFileName;
  const gbrowseUrl = '/a/jbrowse/index.html'
    + `?data=/a/service/jbrowse/tracks/${genome}`
    + `&tracks=gene,${jbrowseTrackName}`
    + '&highlight='
    + `&loc=${sequenceId}`;

  return (
    <div className="BigwigGBrowseUploader">
      <div className="BigwigGBrowseUploader-Buttons">
        <a href={gbrowseUrl} target="_blank" rel="noreferrer">
          <button className="btn btn-slim">
            View in Genome Browser <Icon fa="chevron-circle-right right-side" />
          </button>
        </a>
      </div>
    </div>
  );
};
