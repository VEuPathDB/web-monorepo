import React from 'react';
import { Link } from 'react-router-dom';
import {
  HeaderMenuItem,
  StudyHeaderMenuConfig,
} from '@veupathdb/web-common/lib/App/Header/studyHeaderMenuItems';
import { requireLogin } from '@veupathdb/web-common/lib/config';
import { STATIC_ROUTE_PATH } from '@veupathdb/web-common/lib/routes';
import betaImage from '@veupathdb/wdk-client/lib/Core/Style/images/beta2-30.png';

const projectDisplayName = 'dataExplorer';

const submenuStyle = {
  color: 'black',
  fontWeight: 400,
  marginBottom: '.5em',
} as const;

const submenuLinkStyle = {
  marginTop: '.5em',
  fontWeight: 400,
} as const;

const interactiveMaps = [
  { id: 'DS_28cc5ab0d2', name: <>Monkeypox - ECDC</> },
  { id: 'DS_e0765cae4d', name: <>Monkeypox - World</> },
  {
    id: 'DS_d6a1141fbf',
    name: (
      <>
        SCORE <i>S. mansoni</i> Cluster Randomized Trial
      </>
    ),
  },
  {
    id: 'DS_cc143c9cef',
    name: (
      <>
        SCORE Mozambique <i>S. haematobium</i> Cluster Randomized Trial
      </>
    ),
  },
  {
    id: 'DS_6bd7dbd802',
    name: (
      <>
        SCORE Seasonal Transmission <i>S. haematobium</i> Cluster Randomized
        Trial
      </>
    ),
  },
  { id: 'DS_24899fbd90', name: <>WWARN Cross-sectional</> },
];

const interactiveMapsItems: HeaderMenuItem[] = requireLogin
  ? [
      {
        text: (
          <div>
            <div style={submenuStyle}>
              Interactive Maps <img alt="BETA" src={betaImage} />
            </div>
            <ul>
              {interactiveMaps.map(({ id, name }) => (
                <li key={id} style={submenuLinkStyle}>
                  <Link
                    className="SiteMenuItem-Link"
                    to={`/workspace/maps/${id}/new`}
                  >
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ),
      },
    ]
  : [];

const staticPage = (page: string) =>
  `${STATIC_ROUTE_PATH}/${projectDisplayName}/${page}`;

export const headerMenuConfig: StudyHeaderMenuConfig = {
  datasetsMenuText: 'Datasets',
  datasetsTableItem: {
    text: (
      <>
        Datasets in data<i>Explorer</i>
      </>
    ),
    route: '/search/dataset/AllDatasets/result',
  },
  userDatasetsLabel: 'My Datasets',
  curatedStudiesLabel: 'Curated studies',
  communityDatasetsLabel: 'Public Datasets',
  extraWorkspaceItems: interactiveMapsItems,
  helpItems: [
    { text: 'Tutorials', route: staticPage('tutorials.html') },
    { text: 'Webinars', route: staticPage('webinars.html') },
    { text: 'Workshops', route: staticPage('workshops.html') },
    { text: 'External resources', route: staticPage('resources.html') },
  ],
  getAboutItems: ({ socialLinks }) => [
    { text: 'About dataExplorer', route: staticPage('about.html') },
    { text: 'Why use dataExplorer', route: staticPage('whyDataExplorer.html') },
    { text: 'FAQ', route: staticPage('faq.html') },
    {
      text: 'Data Access & Use Policy',
      route: staticPage('access_and_use.html'),
    },
    {
      text: 'Publications about ClinEpiDB',
      url: 'https://gatesopenresearch.org/articles/3-1661',
      target: '_blank',
    },
    {
      text: 'Publications that use our resource',
      url: 'https://scholar.google.com/scholar?hl=en&q=ClinEpiDB',
      target: '_blank',
    },
    ...socialLinks,
    { text: 'News', route: staticPage('news.html') },
    { text: 'Features coming soon', route: staticPage('newfeatures.html') },
  ],
};
