import { StudyHeaderMenuConfig } from '@veupathdb/web-common/lib/App/Header/studyHeaderMenuItems';
import { STATIC_ROUTE_PATH } from '@veupathdb/web-common/lib/routes';

const staticPage = (page: string) =>
  `${STATIC_ROUTE_PATH}/MicrobiomeDB/${page}`;

/**
 * The studies/workspace/contact menus are shared with the other EDA sites;
 * the About menu is specific to MicrobiomeDB.
 */
export const headerMenuConfig: StudyHeaderMenuConfig = {
  datasetsMenuText: 'Studies',
  datasetsTableItem: {
    text: 'Study summaries table',
    route: '/search/dataset/Studies/result',
  },
  userDatasetsLabel: 'My studies',
  curatedStudiesLabel: 'Curated studies',
  communityDatasetsLabel: 'Community studies',
  getAboutItems: ({ siteConfig, socialLinks }) => [
    { text: 'FAQs', route: staticPage('faq.html') },
    { text: 'News', route: staticPage('news.html') },
    {
      text: 'Tutorials and Resources',
      url: siteConfig.vimeoUrl,
      target: '_blank',
    },
    ...socialLinks,
  ],
};
