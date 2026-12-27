import React from 'react';
import Header from '@veupathdb/web-common/lib/App/Header';
import { useStudyHeaderMenu } from '@veupathdb/web-common/lib/App/Header/studyHeaderMenuItems';

import { headerMenuConfig } from '../data/headerMenuItems';
import { getStaticSiteData } from '../selectors/siteData';

import logoUrl from 'site/images/18170.png';
import heroImageUrl from 'site/images/mbio_hero.png';

export default function SiteHeader() {
  const { makeHeaderMenuItems, searchTerm, setSearchTerm } =
    useStudyHeaderMenu(headerMenuConfig);

  return (
    <Header
      logoUrl={logoUrl}
      heroImageUrl={heroImageUrl}
      heroImagePosition="left top"
      titleFirstPart="Microbiome"
      titleSecPart="DB"
      subTitle="A Microbiome Resource"
      tagline="A data-mining platform for interrogating microbiome experiments"
      getSiteData={getStaticSiteData}
      makeHeaderMenuItems={makeHeaderMenuItems}
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
    />
  );
}
