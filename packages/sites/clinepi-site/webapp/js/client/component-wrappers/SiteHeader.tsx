import React from 'react';
import Header from '@veupathdb/web-common/lib/App/Header';
import { useStudyHeaderMenu } from '@veupathdb/web-common/lib/App/Header/studyHeaderMenuItems';
import { makeEdaRoute } from '@veupathdb/web-common/lib/routes';
import { DataRestrictionDaemon } from '@veupathdb/study-data-access/lib/data-restriction';

import DisclaimerModal from '../components/DisclaimerModal';
import { headerMenuConfig } from '../data/headerMenuItems';
import { getStaticSiteData } from '../selectors/siteData';

import logoUrl from 'site/images/symbol-small.png';
import heroImageUrl from 'site/images/global.jpg';

export default function SiteHeaderWrapper() {
  return function SiteHeader() {
    const { makeHeaderMenuItems, searchTerm, setSearchTerm } =
      useStudyHeaderMenu(headerMenuConfig);

    return (
      <React.Fragment>
        <Header
          logoUrl={logoUrl}
          heroImageUrl={heroImageUrl}
          heroImagePosition="left 33%"
          titleFirstPart="data"
          titleSecPart="Explorer"
          subTitle="FAIR by design"
          tagline="Share, access, discover, and visualize."
          getSiteData={getStaticSiteData}
          makeHeaderMenuItems={makeHeaderMenuItems}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
        <DisclaimerModal />
        <DataRestrictionDaemon
          makeStudyPageRoute={(id: string) => makeEdaRoute(id) + '/details'}
        />
      </React.Fragment>
    );
  };
}
