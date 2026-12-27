import React, { ComponentType } from 'react';

import { Props } from '@veupathdb/wdk-client/lib/Controllers/AnswerController';
import StudyAnswerController from '@veupathdb/web-common/lib/component-wrappers/StudyAnswerController';
import UDAnswerController from '@veupathdb/web-common/lib/component-wrappers/UDAnswerController';

import { MergedDatasetsAnswer } from './AllDatasetsAnswerController';

export default (DefaultComponent: ComponentType<Props>) =>
  function AnswerController(props: Props) {
    const { recordClass, question } = props.ownProps;

    if (recordClass === 'dataset' && question === 'AllDatasets') {
      return (
        <MergedDatasetsAnswer {...props} DefaultComponent={DefaultComponent} />
      );
    }

    if (recordClass === 'userdataset') {
      return (
        <UDAnswerController {...props} DefaultComponent={DefaultComponent} />
      );
    }

    if (recordClass === 'dataset') {
      return (
        <StudyAnswerController {...props} DefaultComponent={DefaultComponent} />
      );
    }

    return <DefaultComponent {...props} />;
  };
