import React, { ComponentType } from 'react';
import { useLocation } from 'react-router-dom';
import StudyRecordHeading from '@veupathdb/web-common/lib/component-wrappers/StudyRecordHeading';
import { useEda } from '@veupathdb/web-common/lib/config';

import AnswerController from './AnswerController';
import SiteFooter from './Footer';
import IndexController from './IndexController';
import SiteHeader from './SiteHeader';
import { Page } from './Page';

interface RecordHeadingProps {
  recordClass: { urlSegment: string };
}

export default {
  SiteHeader: () => SiteHeader,
  IndexController: () => IndexController,
  Footer: () => SiteFooter,
  RecordHeading:
    (DefaultComponent: ComponentType<RecordHeadingProps>) =>
    (props: RecordHeadingProps) => {
      const location = useLocation();
      const isRecordRoute = location.pathname.startsWith('/record');
      return props.recordClass.urlSegment === 'dataset' ? (
        <StudyRecordHeading
          {...props}
          DefaultComponent={DefaultComponent}
          showSearches={!useEda}
          showDownload={!useEda}
          showAnalyzeLink={useEda && isRecordRoute}
        />
      ) : (
        <DefaultComponent {...props} />
      );
    },
  AnswerController,
  Page,
};
