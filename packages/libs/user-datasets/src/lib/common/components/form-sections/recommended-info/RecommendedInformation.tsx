import React from 'react';
import { JsonPathBuilder } from '../../../../utils';
import { DatasetInformationSection } from './DatasetInformationSection';

export type Props = {
  readonly jsonPath: JsonPathBuilder;
};

export const RecommendedInformation = (props: Props) => (
  <>
    <h3>Recommended Information</h3>
    <p className="section-description">
      <i>
        Providing this information is recommended, as it will helps others
        understand, interpret, and reuse your dataset.
      </i>
    </p>

    <DatasetInformationSection {...props} />
  </>
);
