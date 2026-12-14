import React, {
  FunctionComponent,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  useMemo,
} from 'react';
import { connect, useSelector } from 'react-redux';
import { useLocation } from 'react-router';

import { get, memoize } from 'lodash';

// @ts-ignore
import betaImage from '@veupathdb/wdk-client/lib/Core/Style/images/beta-386.png';
// @ts-ignore
import newImage from '@veupathdb/wdk-client/lib/Core/Style/images/new-feature.png';

import makeSnackbarProvider, {
  SnackbarStyleProps,
} from '@veupathdb/coreui/lib/components/notifications/SnackbarProvider';

import { Loading, Link } from '@veupathdb/wdk-client/lib/Components';
import { ReduxNotificationHandler } from '@veupathdb/wdk-client/lib/Components/Notifications';
import { ThrottleNotification } from '@veupathdb/wdk-client/lib/Components/ThrottleNotification';
import { ErrorBoundary } from '@veupathdb/wdk-client/lib/Controllers';
import { RootState } from '@veupathdb/wdk-client/lib/Core/State/Types';
import { useSessionBackedState } from '@veupathdb/wdk-client/lib/Hooks/SessionBackedState';
import { CategoryTreeNode } from '@veupathdb/wdk-client/lib/Utils/CategoryUtils';
import { arrayOf, decode, string } from '@veupathdb/wdk-client/lib/Utils/Json';
import { useStudyAccessApi } from '@veupathdb/study-data-access/lib/study-access/studyAccessHooks';

import Announcements from '@veupathdb/web-common/lib/components/Announcements';
import CookieBanner from '@veupathdb/web-common/lib/components/CookieBanner';
import { Footer } from '@veupathdb/web-common/lib/components/homepage/Footer';
import {
  Header,
  HeaderMenuItem,
} from '@veupathdb/web-common/lib/components/homepage/Header';
import { Main } from '@veupathdb/web-common/lib/components/homepage/Main';
import { NewsPane } from '@veupathdb/web-common/lib/components/homepage/NewsPane';
import {
  SearchPane,
  SearchCheckboxTree,
} from '@veupathdb/web-common/lib/components/homepage/SearchPane';
import {
  combineClassNames,
  useAlphabetizedSearchTree,
} from '@veupathdb/web-common/lib/components/homepage/Utils';
import {
  communityDatasetsEnabled,
  useUserDatasetsWorkspace,
  edaServiceUrl,
  strategistUrl,
  showUnreleasedData,
} from '@veupathdb/web-common/lib/config';
import { useAnnouncementsState } from '@veupathdb/web-common/lib/hooks/announcements';
import { useCommunitySiteRootUrl } from '@veupathdb/web-common/lib/hooks/staticData';
import { STATIC_ROUTE_PATH } from '@veupathdb/web-common/lib/routes';
import { formatReleaseDate } from '@veupathdb/web-common/lib/util/formatters';
import { getWdkStudyRecords } from '@veupathdb/eda/lib/core/utils/study-records';

const PreferredOrganismsSummary = React.lazy(() =>
  import(
    '@veupathdb/preferred-organisms/lib/components/PreferredOrganismsSummary'
  ).then((m) => ({ default: m.PreferredOrganismsSummary }))
);

import { Props as PageProps } from '@veupathdb/wdk-client/lib/Components/Layout/Page';

import { PageDescription } from './PageDescription';
import { makeVpdbClassNameHelper } from './Utils';

import { makeClassNameHelper } from '@veupathdb/wdk-client/lib/Utils/ComponentUtils';
import SubsettingClient from '@veupathdb/eda/lib/core/api/SubsettingClient';
import { WdkDependenciesContext } from '@veupathdb/wdk-client/lib/Hooks/WdkDependenciesEffect';
import { useNonNullableContext } from '@veupathdb/wdk-client/lib/Hooks/NonNullableContext';
import { Question } from '@veupathdb/wdk-client/lib/Utils/WdkModel';
import { Tooltip, Warning } from '@veupathdb/coreui';

import './VEuPathDBHomePage.scss';
import { searchTree } from '../../selectors/QueryGridSelectors';
import { ProfileModal } from '@veupathdb/web-common/lib/components/ProfileModal';

const vpdbCx = makeVpdbClassNameHelper('');

type OwnProps = PageProps & {
  isHomePage: boolean;
};

type StateProps = {
  searchTree?: CategoryTreeNode;
  buildNumber?: string;
  releaseDate?: string;
  displayName?: string;
  projectId?: string;
};

type Props = OwnProps & StateProps;

const IS_NEWS_EXPANDED_SESSION_KEY = 'homepage-is-news-expanded';
const SEARCH_TERM_SESSION_KEY = 'homepage-header-search-term';
const EXPANDED_BRANCHES_SESSION_KEY = 'homepage-header-expanded-branch-ids';

const VEuPathDBHomePageView: FunctionComponent<Props> = (props) => {
  return props.isFullScreen ? (
    <VEuPathDBHomePageViewFull {...props} />
  ) : (
    <VEuPathDBHomePageViewStandard {...props} />
  );
};

const VEuPathDBHomePageViewFull: FunctionComponent<Props> = (props) => {
  const cx = makeClassNameHelper('wdk-RootContainer');
  return (
    <VEuPathDBSnackbarProvider styleProps={{ headerExpanded: false }}>
      <ThrottleNotification />
      <ReduxNotificationHandler>
        <div className={cx('', props.classNameModifier)}>{props.children}</div>
      </ReduxNotificationHandler>
    </VEuPathDBSnackbarProvider>
  );
};

const VEuPathDBHomePageViewStandard: FunctionComponent<Props> = (props) => {
  const { isHomePage, classNameModifier } = props;
  const [headerExpanded, setHeaderExpanded] = useState(true);
  const [footerThin, setFooterThin] = useState(true);

  const user = useSelector((state: RootState) => state.globalData.user);

  const location = useLocation();
  const shouldHideOrgPrefsSubheader =
    location.pathname.includes('workspace/analyses') ||
    location.pathname.startsWith('/strategist') ||
    user == null ||
    user.isGuest;

  useEffect(() => {
    if (isHomePage && props.displayName) {
      document.title = props.displayName;
    }
  }, [isHomePage, props.displayName]);

  const [isNewsExpanded, setIsNewsExpanded] = useSessionBackedState(
    false,
    IS_NEWS_EXPANDED_SESSION_KEY,
    encodeIsNewsExpanded,
    decodeIsNewsExpanded
  );

  const toggleNews = useCallback(() => {
    setIsNewsExpanded(!isNewsExpanded);
  }, [isNewsExpanded]);

  const [searchTerm, setSearchTerm] = useSessionBackedState(
    '',
    SEARCH_TERM_SESSION_KEY,
    encodeSearchTerm,
    parseSearchTerm
  );

  const [expandedBranches, setExpandedBranches] = useSessionBackedState(
    [],
    EXPANDED_BRANCHES_SESSION_KEY,
    encodeExpandedBranches,
    parseExpandedBranches
  );

  const headerMenuItems = useHeaderMenuItems(
    props.searchTree,
    searchTerm,
    expandedBranches,
    setSearchTerm,
    setExpandedBranches,
    props.projectId,
    props.displayName
  );

  const updateHeaderAndFooter = useCallback(() => {
    setHeaderExpanded(
      document.body.scrollTop <= 60 && document.documentElement.scrollTop <= 60
    );

    // Modern adaptation of https://stackoverflow.com/a/22394544
    const scrollTop =
      document.documentElement?.scrollTop || document.body.scrollTop;
    const scrollHeight =
      document.documentElement?.scrollHeight || document.body.scrollHeight;
    const scrolledToBottom = scrollTop + window.innerHeight >= scrollHeight;

    setFooterThin(scrollTop === 0 || !scrolledToBottom);
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', updateHeaderAndFooter, { passive: true });
    window.addEventListener('touch', updateHeaderAndFooter, { passive: true });
    window.addEventListener('wheel', updateHeaderAndFooter, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateHeaderAndFooter);
      window.removeEventListener('touch', updateHeaderAndFooter);
      window.removeEventListener('wheel', updateHeaderAndFooter);
    };
  }, [updateHeaderAndFooter]);

  useLayoutEffect(() => {
    // FIXME: This is a hack for recalculating the "rabbit ears"
    // of Featured Tools whenever the news is expanded/collapsed
    window.dispatchEvent(new Event('resize'));
  }, [isNewsExpanded]);

  const rootContainerClassName = combineClassNames(
    vpdbCx(
      'RootContainer',
      headerExpanded ? 'header-expanded' : 'header-collapsed',
      isHomePage && 'home',
      isNewsExpanded ? 'news-expanded' : 'news-collapsed',
      classNameModifier
    ),
    props.projectId
  );
  const headerClassName = vpdbCx(
    'Header',
    headerExpanded ? 'expanded' : 'collapsed'
  );
  const subHeaderClassName = vpdbCx(
    'SubHeader',
    headerExpanded ? 'expanded' : 'collapsed'
  );
  const searchPaneClassName = combineClassNames(
    vpdbCx('SearchPane'),
    vpdbCx('BgWash'),
    vpdbCx('BdDark')
  );
  const mainClassName = vpdbCx('Main');
  const newsPaneClassName = combineClassNames(
    vpdbCx('NewsPane', isNewsExpanded ? 'news-expanded' : 'news-collapsed'),
    vpdbCx('BdDark')
  );
  const footerClassName = vpdbCx('Footer', footerThin && 'thin');

  const [closedBanners, setClosedBanners] = useAnnouncementsState();

  const onShowAnnouncements = useCallback(() => {
    setClosedBanners([]);
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }, [setClosedBanners]);

  const isBetaSite = 1; // window.location.hostname.startsWith('beta');

  const branding = (
    <>
      <Link to="/">
        <div className={vpdbCx('HeaderBranding')}>{props.projectId}</div>
        {isBetaSite && (
          <img className={vpdbCx('BetaBadge')} src={betaImage} alt="beta" />
        )}
      </Link>
      <div className={vpdbCx('HeaderBrandingSuperscript')}>
        {props.buildNumber && <span>Release {props.buildNumber}</span>}
        <br />
        {props.releaseDate && formatReleaseDate(props.releaseDate)}
      </div>
    </>
  );

  const snackbarStyleProps = useMemo(
    () => ({ headerExpanded }),
    [headerExpanded]
  );

  return (
    <VEuPathDBSnackbarProvider styleProps={snackbarStyleProps}>
      <ThrottleNotification />
      <ReduxNotificationHandler>
        <div className={rootContainerClassName}>
          <ErrorBoundary>
            <Header
              menuItems={headerMenuItems}
              containerClassName={headerClassName}
              onShowAnnouncements={onShowAnnouncements}
              showAnnouncementsToggle={closedBanners.length > 0}
              branding={branding}
            />
          </ErrorBoundary>
          {!shouldHideOrgPrefsSubheader && (
            <div className={subHeaderClassName}>
              <Suspense fallback={null}>
                <PreferredOrganismsSummary />
              </Suspense>
            </div>
          )}
          <div className={vpdbCx('Announcements')}>
            <Announcements
              closedBanners={closedBanners}
              setClosedBanners={setClosedBanners}
            />
          </div>
          {isHomePage && (
            <ErrorBoundary>
              <SearchPane
                containerClassName={searchPaneClassName}
                searchTree={props.searchTree}
              />
            </ErrorBoundary>
          )}
          <Main containerClassName={mainClassName}>{props.children}</Main>
          <ProfileModal />
          {isHomePage && (
            <ErrorBoundary>
              <NewsPane
                containerClassName={newsPaneClassName}
                isNewsExpanded={isNewsExpanded}
                toggleNews={toggleNews}
              />
            </ErrorBoundary>
          )}
          <ErrorBoundary>
            <Footer containerClassName={footerClassName}>
              <PageDescription />
            </Footer>
          </ErrorBoundary>
          <ErrorBoundary>
            <CookieBanner />
          </ErrorBoundary>
        </div>
      </ReduxNotificationHandler>
    </VEuPathDBSnackbarProvider>
  );
};

const encodeIsNewsExpanded = (b: boolean) => (b ? 'y' : '');
const decodeIsNewsExpanded = (s: string) => !!s;

const encodeSearchTerm = (s: string) => s;
const parseSearchTerm = encodeSearchTerm;

const encodeExpandedBranches = JSON.stringify;
const parseExpandedBranches = memoize((s: string) =>
  decode(arrayOf(string), s)
);

const AmoebaDB = 'AmoebaDB';
const CryptoDB = 'CryptoDB';
const EuPathDB = 'EuPathDB';
const FungiDB = 'FungiDB';
const GiardiaDB = 'GiardiaDB';
const HelminthDB = 'HelminthDB';
const HostDB = 'HostDB';
const MicrosporidiaDB = 'MicrosporidiaDB';
const PiroplasmaDB = 'PiroplasmaDB';
const PlasmoDB = 'PlasmoDB';
const ToxoDB = 'ToxoDB';
const TrichDB = 'TrichDB';
const TriTrypDB = 'TriTrypDB';
const VectorBase = 'VectorBase';
const VEuPathDB = 'VEuPathDB';
const UniDB = 'UniDB';
const DB = 'DB';

const QUESTION_FOR_MAP_DATASETS = 'MapStudiesForToolbar';

function makeStaticPageRoute(subPath: string) {
  return `${STATIC_ROUTE_PATH}${subPath}`;
}

function makeExternalStaticPageUrl(
  communitySiteUrl: string | undefined,
  subPath: string
) {
  return `https://${communitySiteUrl}${subPath}`;
}

type HeaderMenuItemEntry = HeaderMenuItem<{
  include?: string[];
  exclude?: string[];
  test?: () => boolean;
}>;

const useHeaderMenuItems = (
  searchTree: CategoryTreeNode | undefined,
  searchTerm: string,
  expandedBranches: string[],
  setSearchTerm: (newSearchTerm: string) => void,
  setExpandedBranches: (newExpandedBranches: string[]) => void,
  projectId: string | undefined,
  displayName: string | undefined
): HeaderMenuItem[] => {
  const alphabetizedSearchTree = useAlphabetizedSearchTree(searchTree);
  const communitySite = useCommunitySiteRootUrl();

  const mapMenuItemsQuestion = useSelector((state: RootState) =>
    state.globalData.questions?.find(
      (q) => q.urlSegment === QUESTION_FOR_MAP_DATASETS
    )
  );
  const showInteractiveMaps = mapMenuItemsQuestion != null;
  const mapMenuItems = useMapMenuItems(mapMenuItemsQuestion);

  // type: reactRoute, webAppRoute, externalLink, subMenu, custom
  const fullMenuItemEntries: HeaderMenuItemEntry[] = [
    {
      key: 'search-strategies',
      display: 'My Strategies',
      type: 'reactRoute',
      url: '/workspace/strategies',
    },
    {
      key: 'searchContainer',
      display: 'Searches',
      type: 'subMenu',
      items: [
        {
          key: 'searches',
          display: (
            <SearchCheckboxTree
              searchTree={alphabetizedSearchTree}
              searchTerm={searchTerm}
              expandedBranches={expandedBranches}
              setSearchTerm={setSearchTerm}
              setExpandedBranches={setExpandedBranches}
              type="headerMenu"
            />
          ),
          type: 'custom',
        },
      ],
    },
    {
      key: 'tools',
      display: 'Tools',
      type: 'subMenu',
      items: [
        {
          key: 'apollo',
          display: 'Apollo',
          tooltip: 'Instantaneous, collaborative, genome annotation editor',
          type: 'reactRoute',
          url: makeStaticPageRoute(`/apollo_help.html`),
          metadata: {
            include: [
              AmoebaDB,
              CryptoDB,
              FungiDB,
              GiardiaDB,
              MicrosporidiaDB,
              PiroplasmaDB,
              PlasmoDB,
              ToxoDB,
              TrichDB,
              TriTrypDB,
              VectorBase,
              EuPathDB,
              VEuPathDB,
              UniDB,
            ],
          },
        },
        {
          key: 'blast',
          display: 'BLAST (multi-query capable)',
          type: 'reactRoute',
          url: '/workspace/blast/new',
        },
        {
          key: 'companion',
          display: 'Companion',
          type: 'externalLink',
          tooltip:
            'Annotate your sequence and determine orthology, phylogeny & synteny',
          url: 'https://companion.gla.ac.uk/',
          metadata: {
            exclude: [VectorBase],
          },
        },
        {
          key: 'EuPaGDT',
          display: 'CRISPR guide design tool',
          type: 'externalLink',
          tooltip:
            'CRISPR GuideXpress at DRSC/TRiP Functional Genomics Resources',
          url: 'https://www.flyrnai.org/tools/fly2mosquito/web/',
          metadata: {
            include: [VectorBase],
          },
        },
        {
          key: 'EuPaGDT',
          display: 'CRISPR guide design tool',
          type: 'externalLink',
          tooltip: 'Eukaryotic Pathogen CRISPR guide RNA/DNA Design Tool',
          url: 'http://grna.ctegd.uga.edu',
          metadata: {
            exclude: [VectorBase],
          },
        },
        {
          key: 'user-provided-links',
          display: 'External tools & resources',
          tooltip: 'User-provided resources',
          type: 'reactRoute',
          url: makeStaticPageRoute(
            '/VectorBase/externalLinks.html#external-resources'
          ),
          metadata: {
            include: [VectorBase],
          },
        },
        {
          key: 'jbrowse',
          display: 'Genome browser',
          type: 'reactRoute',
          url: '/jbrowse?data=/a/service/jbrowse/tracks/default',
          metadata: {
            exclude: [EuPathDB],
          },
        },
        {
          key: 'gp60',
          display: (
            <>
              <i>gp60</i> Resource page
            </>
          ),
          type: 'reactRoute',
          url: makeStaticPageRoute('/gp60.html'),
          metadata: {
            include: [CryptoDB],
          },
        },
        {
          key: 'LeishGEdit',
          display: 'LeishGEdit',
          tooltip:
            'Your online resource for CRISPR Cas9 T7 RNA Polymerase gene editing in kinetoplastids',
          type: 'externalLink',
          url: 'http://www.leishgedit.net',
          metadata: {
            include: [TriTrypDB],
          },
        },
        {
          key: 'legacyvbmap',
          display: 'MapVEu — Geolocation visualizations of field-based studies',
          tooltip: 'Will send you to the legacy site.',
          type: 'externalLink',
          url: 'https://legacy.vectorbase.org//vectorbase/app/workspace/maps/DS_480c976ef9/new',
          metadata: {
            include: [UniDB, VectorBase],
          },
        },
        !showInteractiveMaps
          ? {
              type: 'custom',
              key: 'maps-alpha',
              display: null,
              metadata: {
                test: () => showInteractiveMaps,
              },
            }
          : mapMenuItems == null
          ? {
              key: 'maps-alpha',
              type: 'custom',
              display: (
                <>
                  MapVEu &mdash; Interactive maps{' '}
                  <Loading
                    style={{
                      display: 'inline-block',
                      height: '1em',
                      width: '1em',
                      padding: 0,
                    }}
                    radius={1}
                  />
                </>
              ),
            }
          : mapMenuItems.length === 1
          ? {
              ...mapMenuItems[0],
              display: <>MapVEu &mdash; {mapMenuItems[0].display} </>,
            }
          : {
              key: 'maps-alpha',
              type: 'subMenu',
              display: <>MapVEu &mdash; Interactive maps </>,
              items: mapMenuItems,
            },
        {
          key: 'ncbi-primer3',
          display: 'NCBI Primer3',
          type: 'externalLink',
          url: 'https://www.ncbi.nlm.nih.gov/tools/primer-blast/',
        },
        {
          key: 'strategist',
          display: 'VEuPathDB Strategist',
          tooltip: 'Build and refine search strategies with an AI assistant',
          type: 'reactRoute',
          url: '/strategist',
          metadata: {
            test: () => Boolean(strategistUrl),
          },
        },
        {
          key: 'plasmofast',
          display: 'plasmoFAST',
          tooltip:
            'Detect P. falciparum lab strains from FASTQ sequencing files, entirely in your browser',
          type: 'reactRoute',
          url: '/plasmoFAST',
          metadata: {
            include: [PlasmoDB],
          },
        },
        {
          key: 'plasmoap',
          display: 'PlasmoAP',
          type: 'reactRoute',
          url: '/plasmoap',
          metadata: {
            include: [PlasmoDB],
          },
        },
        /*  {
          key: 'pats',
          display: 'PATS',
          type: 'externalLink',
          url: 'http://modlabcadd.ethz.ch/software/pats/',
          metadata: {
            include: [ PlasmoDB ]
          }
        },*/
        {
          key: 'pubcrawler',
          display: 'PubMed and Entrez',
          type: 'externalLink',
          url: `/pubcrawler/${displayName}`,
        },
        {
          key: 'toxo-rflp',
          display: 'RFLP Genotypes',
          type: 'subMenu',
          openByDefault: true,
          metadata: {
            include: [ToxoDB, UniDB],
          },
          items: [
            {
              key: 'lookup',
              display: 'ToxoDB genotype # lookup',
              type: 'externalLink',
              url: `https://${communitySite}/documents/Unique_RFLP_Genotypes_tutorial.pdf`,
            },
            {
              key: 'genotypes',
              display: 'T. gondii Isolate Genotypes and Metadata',
              type: 'reactRoute',
              url: '/workspace/analyses/DS_6d31c76b75/new/variables/RFLP_ISOLATE/VAR_998763dc',
            },
          ],
        },
        {
          key: 'srt',
          display: 'Sequence retrieval',
          type: 'reactRoute',
          url: '/fasta-tool',
        },
        {
          key: 'webservices',
          display: 'Web services',
          type: 'reactRoute',
          url: makeStaticPageRoute(`/content/${displayName}/webServices.html`),
        },
      ],
    },
    {
      key: 'workspace',
      display: 'My Workspace',
      type: 'subMenu',
      items: [
        {
          key: 'basket',
          display: 'My baskets',
          type: 'reactRoute',
          url: '/workspace/basket',
        },
        {
          key: 'blasta',
          display: 'My BLAST jobs',
          type: 'reactRoute',
          url: '/workspace/blast/all',
        },
        {
          key: 'user-datasets',
          display: 'My datasets',
          type: 'subMenu',
          openByDefault: true,
          items: [
            {
              key: 'upload',
              display: 'Upload my dataset',
              type: 'reactRoute',
              url: '/workspace/datasets/new',
              metadata: {
                test: () => Boolean(useUserDatasetsWorkspace),
              },
            },
            {
              key: 'manage',
              display: 'Manage my datasets',
              type: 'reactRoute',
              url: '/workspace/datasets',
              metadata: {
                test: () => Boolean(useUserDatasetsWorkspace),
              },
            },
          ],
        },
        {
          key: 'favorites',
          display: 'My favorites',
          type: 'reactRoute',
          url: '/workspace/favorites',
          metadata: {
            exclude: [EuPathDB],
          },
        },
        /* {
          key: 'maps-workspace',
          display: 'My interactive maps',
          type: 'reactRoute',
          url: '/workspace/maps',
          metadata: {
            test: () => Boolean(showInteractiveMaps),
          },
        },*/
        {
          key: 'public-strategies',
          display: 'Public search strategies',
          type: 'reactRoute',
          url: '/workspace/strategies/public',
        },
      ],
    },
    {
      key: 'data',
      display: 'Data',
      type: 'subMenu',
      items: [
        {
          key: 'datasets',
          display: `Datasets in ${displayName}`,
          type: 'reactRoute',
          url: '/search/dataset/AllDatasets/result',
        },
        {
          key: 'upload2',
          display: 'Upload my dataset',
          type: 'reactRoute',
          url: '/workspace/datasets/new',
          metadata: {
            test: () => Boolean(useUserDatasetsWorkspace),
          },
        },
        {
          key: 'data-files-eupathdb-beta',
          display: <>Download data</>,
          type: 'reactRoute',
          url: '/downloads',
        },
        {
          key: 'genomes-and-data-types',
          display: 'Genome information & stats',
          tooltip: `Table summarizing all the genomes in ${displayName}`,
          type: 'reactRoute',
          url: '/search/organism/GenomeDataTypes/result',
        },
        {
          key: 'mahpic-data',
          display: 'External data: MaHPIC',
          type: 'reactRoute',
          tooltip: 'Access MaHPIC Data',
          url: makeStaticPageRoute(`/${projectId}/mahpic.html`),
          metadata: {
            include: [PlasmoDB],
          },
        },
        {
          key: 'methods',
          display: 'VEuPathDB processing methods',
          type: 'reactRoute',
          tooltip: 'How we obtain/generate the data',
          url: makeStaticPageRoute(`/methods.html`),
        },
      ],
    },
    {
      key: 'about',
      display: 'About',
      type: 'subMenu',
      items: [
        {
          key: 'what-is',
          display: `What is ${displayName}?`,
          type: 'reactRoute',
          url: makeStaticPageRoute('/about.html'),
        },
        {
          key: 'why-support',
          display: 'Why support us?',
          type: 'reactRoute',
          url: makeStaticPageRoute('/why-support.html'),
        },
        {
          key: 'about-faq',
          display: 'FAQs',
          type: 'reactRoute',
          url: makeStaticPageRoute('/faq.html'),
        },
        {
          key: 'switchsites',
          display: 'VEuPathDB sites',
          type: 'subMenu',
          items: [
            {
              key: 'veupathdb',
              display: 'VEuPathDB',
              type: 'externalLink',
              url: 'https://veupathdb.org',
            },
            {
              key: 'amoebadb',
              display: 'AmoebaDB',
              type: 'externalLink',
              url: 'https://amoebadb.org',
            },
            {
              key: 'cryptodb',
              display: 'CryptoDB',
              type: 'externalLink',
              url: 'https://cryptodb.org',
            },
            {
              key: 'fungidb',
              display: 'FungiDB',
              type: 'externalLink',
              url: 'https://fungidb.org',
            },
            {
              key: 'giardiadb',
              display: 'GiardiaDB',
              type: 'externalLink',
              url: 'https://giardiadb.org',
            },
            {
              key: 'hostdb',
              display: 'HostDB',
              type: 'externalLink',
              url: 'https://hostdb.org',
            },
            {
              key: 'microsporidiadb',
              display: 'MicrosporidiaDB',
              type: 'externalLink',
              url: 'https://microsporidiadb.org',
            },
            {
              key: 'piroplasmadb',
              display: 'PiroplasmaDB',
              type: 'externalLink',
              url: 'https://piroplasmadb.org',
            },
            {
              key: 'plasmodb',
              display: 'PlasmoDB',
              type: 'externalLink',
              url: 'https://plasmodb.org',
            },
            {
              key: 'toxodb',
              display: 'ToxoDB',
              type: 'externalLink',
              url: 'https://toxodb.org',
            },
            {
              key: 'trichdb',
              display: 'TrichDB',
              type: 'externalLink',
              url: 'https://trichdb.org',
            },
            {
              key: 'tritrypdb',
              display: 'TriTrypDB',
              type: 'externalLink',
              url: 'https://tritrypdb.org',
            },
            {
              key: 'vectorbase',
              display: 'VectorBase',
              type: 'externalLink',
              url: 'https://vectorbase.org',
            },
            {
              key: 'orthomcl',
              display: 'OrthoMCL',
              type: 'externalLink',
              url: 'https://orthomcl.org',
            },
          ],
        },
        {
          key: 'community',
          type: 'subMenu',
          display: 'Community',
          items: [
            {
              key: 'news',
              display: 'News',
              type: 'reactRoute',
              url: makeStaticPageRoute(`/${displayName}/news.html`),
            },
            {
              key: 'public-strategies',
              display: 'Public search strategies',
              type: 'reactRoute',
              url: '/workspace/strategies/public',
            },
            {
              key: 'related-sites',
              display: 'Related sites',
              type: 'reactRoute',
              url: makeStaticPageRoute(`/${displayName}/externalLinks.html`),
            },
          ],
        },
        {
          key: 'pubs',
          type: 'subMenu',
          display: 'Publications',
          items: [
            {
              key: 'eupathdb-publications',
              display: 'Publications on VEuPathDB sites',
              type: 'reactRoute',
              url: makeStaticPageRoute('/veupathPubs.html'),
            },
            {
              key: 'citations',
              display: 'Publications that use our resources',
              type: 'reactRoute',
              url: makeStaticPageRoute('/pubsUsingVEuPath.html'),
            },
          ],
        },
        {
          key: 'submitting',
          type: 'subMenu',
          display: 'Submit data',
          items: [
            {
              key: 'submission-instructions',
              display: 'How to submit data to us',
              type: 'reactRoute',
              url: makeStaticPageRoute('/dataSubmission.html'),
            },
            {
              key: 'datasets-in-progress',
              display: 'Datasets we are working on',
              type: 'reactRoute',
              url: makeStaticPageRoute('/dataInprogress.html'),
            },
            {
              key: 'submission-policy',
              display: 'Data submission and release policies',
              type: 'reactRoute',
              url: makeStaticPageRoute('/dataSubmissionReleasePolicy.html'),
            },
          ],
        },
        {
          key: 'usage-and-citations',
          display: 'Usage and citation',
          type: 'subMenu',
          items: [
            {
              key: 'cite',
              display: 'Citing VEuPathDB in Publications and Presentations',
              type: 'reactRoute',
              url: makeStaticPageRoute('/about.html#about_citing'),
            },
            {
              key: 'data-access-policy',
              display: 'Data access policy',
              type: 'reactRoute',
              url: makeStaticPageRoute('/about.html#about_use'),
            },
            {
              key: 'website-privacy-policy',
              display: 'Website privacy policy',
              type: 'reactRoute',
              url: makeStaticPageRoute('/privacyPolicy.html'),
            },
          ],
        },
        {
          key: 'who-are-we',
          display: 'Who we are',
          type: 'subMenu',
          items: [
            {
              key: 'personnel',
              display: 'Personnel',
              type: 'reactRoute',
              url: makeStaticPageRoute('/personnel.html'),
            },
            {
              key: 'acknowledgement',
              display: 'Acknowledgements',
              type: 'reactRoute',
              url: makeStaticPageRoute('/acks.html'),
            },
            {
              key: 'funding',
              display: 'Funding',
              type: 'reactRoute',
              url: makeStaticPageRoute('/about.html#about_funding'),
            },
          ],
        },
        {
          key: 'technical',
          display: 'Technical information',
          type: 'subMenu',
          items: [
            {
              key: 'accessibility-vpat',
              display: 'Accessibility VPAT',
              type: 'externalLink',
              url: '/documents/VEuPathDB_Section_508_BRC4.pdf',
            },
            {
              key: 'methods',
              display: 'Analysis methods',
              type: 'reactRoute',
              tooltip: 'How we obtain/generate the data',
              url: makeStaticPageRoute(`/methods.html`),
            },
            {
              key: 'infrastructure',
              display: 'Infrastructure',
              type: 'reactRoute',
              url: makeStaticPageRoute('/infrastructure.html'),
            },
            {
              key: 'usage-statistics',
              display: 'Website usage statistics',
              type: 'externalLink',
              url: '/awstats/awstats.pl',
              metadata: {
                exclude: [EuPathDB],
              },
            },
            {
              key: 'usage-statistics-portal',
              display: 'All websites usage statistics',
              type: 'externalLink',
              url: '/awstats/awstats.pl?config=All_EBRC_Combined',
              metadata: {
                include: [EuPathDB],
              },
            },
          ],
        },
      ],
    },
    {
      key: 'help',
      display: 'Help',
      type: 'subMenu',
      items: [
        {
          key: 'learning',
          display: 'Learn how to use VEuPathDB',
          type: 'subMenu',
          openByDefault: true,
          items: [
            {
              key: 'faqs',
              display: 'FAQs',
              type: 'reactRoute',
              url: makeStaticPageRoute(`/faq.html`),
            },
            {
              key: 'webinars',
              display: 'Webinars',
              type: 'reactRoute',
              url: makeStaticPageRoute(`/webinars.html`),
            },
            {
              key: 'workshops',
              display: 'Workshops',
              type: 'reactRoute',
              url: makeStaticPageRoute(`/workshops.html`),
            },
            {
              key: 'tutorials',
              display: 'Tutorials',
              type: 'reactRoute',
              url: makeStaticPageRoute(`/tutorials.html`),
            },
            {
              key: 'videos',
              display: 'Videos',
              type: 'externalLink',
              url: 'https://www.youtube.com/user/EuPathDB/playlists',
            },
            {
              key: 'methods',
              display: 'Analysis methods',
              type: 'reactRoute',
              url: makeStaticPageRoute(`/methods.html`),
            },
            {
              key: 'landing',
              display: 'All learning resources',
              type: 'reactRoute',
              url: makeStaticPageRoute('/landing.html'),
            },
          ],
        },

        {
          key: 'our-glossary',
          display: `VEuPathDB glossary`,
          type: 'reactRoute',
          url: makeStaticPageRoute('/glossary.html'),
        },
        {
          key: 'reset-session',
          display: `Reset ${displayName} session`,
          tooltip: 'Login first to keep your work',
          type: 'reactRoute',
          url: '/reset-session',
        },
      ],
    },
    {
      key: 'subscr',
      display: 'Subscriptions',
      type: 'reactRoute',
      target: '_blank',
      url: makeStaticPageRoute('/subscriptions.html'),
    },
    {
      key: 'contact-us',
      display: 'Contact Us',
      type: 'reactRoute',
      target: '_blank',
      url: '/contact-us',
    },
  ];

  // Don't render submenus until projectId and displayName have loaded
  const menuItemEntries: HeaderMenuItemEntry[] = fullMenuItemEntries.map(
    (menuItemEntry) =>
      menuItemEntry.type !== 'subMenu' ||
      (projectId != null && displayName != null)
        ? menuItemEntry
        : {
            ...menuItemEntry,
            items: [
              {
                key: `${menuItemEntry.key}-loading`,
                display: <Loading />,
                type: 'custom',
              },
            ],
          }
  );

  return menuItemEntries.flatMap((menuItemEntry) =>
    filterMenuItemEntry(menuItemEntry, projectId)
  );
};

const filterMenuItemEntry = (
  menuItemEntry: HeaderMenuItemEntry,
  projectId: string | undefined
): HeaderMenuItemEntry[] =>
  menuItemEntry.metadata &&
  ((projectId != null &&
    menuItemEntry.metadata.include &&
    !menuItemEntry.metadata.include.includes(projectId)) ||
    (projectId != null &&
      menuItemEntry.metadata.exclude &&
      menuItemEntry.metadata.exclude.includes(projectId)) ||
    menuItemEntry.metadata.test?.() === false)
    ? []
    : menuItemEntry.type !== 'subMenu'
    ? [menuItemEntry]
    : [
        {
          ...menuItemEntry,
          items: menuItemEntry.items.flatMap((menuItemEntry) =>
            filterMenuItemEntry(menuItemEntry, projectId)
          ),
        },
      ];

// FIXME: Use a hook instead of "connect" to provide the global data
const mapStateToProps = (state: RootState) => ({
  searchTree: searchTree(state),
  buildNumber: state.globalData.config?.buildNumber,
  releaseDate: state.globalData.config?.releaseDate,
  displayName: state.globalData.config?.displayName,
  projectId: state.globalData.siteConfig?.projectId,
});

function translateNotificationsOnTop({
  headerExpanded,
}: SnackbarStyleProps<{ headerExpanded: boolean }>) {
  return {
    transform: headerExpanded ? 'translateY(149px)' : 'translateY(84px)',
  };
}

const VEuPathDBSnackbarProvider = makeSnackbarProvider(
  {
    containerRoot: {
      zIndex: 99,
    },
    anchorOriginTopLeft: translateNotificationsOnTop,
    anchorOriginTopCenter: translateNotificationsOnTop,
    anchorOriginTopRight: translateNotificationsOnTop,
  },
  'VEuPathDBSnackbarProvider'
);

export const VEuPathDBHomePage = connect(mapStateToProps)(
  VEuPathDBHomePageView
);

function useMapMenuItems(question?: Question) {
  const { wdkService } = useNonNullableContext(WdkDependenciesContext);
  const studyAccessApi = useStudyAccessApi_tryCatch();
  const subsettingClient = useMemo(
    () => new SubsettingClient({ baseUrl: edaServiceUrl }, wdkService),
    [wdkService]
  );
  const [mapMenuItems, setMapMenuItems] = useState<HeaderMenuItemEntry[]>();
  useEffect(() => {
    if (question == null || studyAccessApi == null) return;
    getWdkStudyRecords(
      { studyAccessApi, subsettingClient, wdkService },
      {
        searchName: question.urlSegment,
        attributes: ['is_public'],
        // hasMap: true,
      }
    ).then(
      (records) => {
        const menuItems = records
          .filter(
            (record) =>
              record.attributes.is_public === 'true' || showUnreleasedData
          )
          .map(
            (record): HeaderMenuItemEntry => ({
              key: `map-${record.id[0].value}`,
              display:
                record.attributes.is_public === 'true' ? (
                  record.displayName
                ) : (
                  <Tooltip title="This dataset is under development and will not appear on live sites.">
                    <div style={{ display: 'inline' }}>
                      &#128679; {record.displayName}
                    </div>
                  </Tooltip>
                ),
              type: 'reactRoute',
              url: `/workspace/maps/${record.id[0].value}/new`,
            })
          );
        if (menuItems.length > 0) setMapMenuItems(menuItems);
        else
          setMapMenuItems([
            {
              key: 'map-empty',
              type: 'custom',
              display: 'No map datasets found',
            },
          ]);
      },
      (error) => {
        console.error(error);
        setMapMenuItems([
          {
            key: 'map-error',
            type: 'custom',
            display: (
              <>
                <Warning /> Unable to load map datasets.
              </>
            ),
          },
        ]);
      }
    );
  }, [question, studyAccessApi, subsettingClient, wdkService]);
  return mapMenuItems;
}

function useStudyAccessApi_tryCatch() {
  // useStudyAccessApi() will throw if WdkService isn't configured for study
  // access. We can ignore the error and return `undefined` to allow the
  // application to handle the absence of the configuration.
  try {
    return useStudyAccessApi();
  } catch {
    return;
  }
}
