import React, {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { CollapsibleDetailsSection } from '@veupathdb/wdk-client/lib/Components';
import { stripHTML } from '@veupathdb/wdk-client/lib/Utils/DomUtils';
import { useSessionBackedState } from '@veupathdb/wdk-client/lib/Hooks/SessionBackedState';
import {
  AsyncUserPermissions,
  usePermissions,
} from '@veupathdb/study-data-access/lib/data-restriction/permissionsHooks';

import { StudyMenuItem, StudyMenuSearch } from '../Studies';
import { DIYStudyMenuItem } from '../Studies/DIYStudyMenuItem';
import { iconMenuItemsFromSocials, menuItemsFromSocials } from '../Utils/Utils';
import { useEda, useUserDatasetsWorkspace } from '../../config';
import { makeEdaRoute } from '../../routes';
import { EnrichedUserDataset, useDiyDatasets } from '../../hooks/diyDatasets';

export interface HeaderMenuItem {
  id?: string;
  text?: ReactNode;
  route?: string;
  url?: string;
  target?: string;
  isVisible?: boolean;
  loginRequired?: boolean;
  children?:
    | HeaderMenuItem[]
    | ((options: { isFocused: boolean }) => HeaderMenuItem[]);
}

export type SiteConfig = Record<string, string | undefined>;

interface StudyEntity {
  name: string;
}

/** The slice of the redux state read by the header menu */
interface HeaderMenuState {
  globalData: { siteConfig: SiteConfig };
  studies: { entities?: StudyEntity[] };
}

interface HeaderMenuProps {
  searchTerm: string;
  setSearchTerm: (searchTerm: string) => void;
}

export interface StudyHeaderMenuConfig {
  /** Text of the first main menu item, e.g. "Datasets" or "Studies" */
  datasetsMenuText: string;
  /** First item of the datasets menu: a link to the datasets summary table */
  datasetsTableItem: { text: ReactNode; route: string };
  /** Group headings within the datasets menu */
  userDatasetsLabel: string;
  curatedStudiesLabel: string;
  communityDatasetsLabel: string;
  /** Appended after the standard workspace items */
  extraWorkspaceItems?: HeaderMenuItem[];
  /** The Help menu is omitted when this is not provided */
  helpItems?: HeaderMenuItem[];
  /** Children of the About menu */
  getAboutItems: (context: {
    siteConfig: SiteConfig;
    socialLinks: HeaderMenuItem[];
  }) => HeaderMenuItem[];
}

export interface StudyHeaderMenuState {
  permissions: AsyncUserPermissions;
  diyDatasets?: EnrichedUserDataset[];
  communityDatasets?: EnrichedUserDataset[];
  reloadDiyDatasets: () => void;
  expandUserStudies: boolean;
  setExpandUserStudies: (expand: boolean) => void;
  expandCommunityStudies: boolean;
  setExpandCommunityStudies: (expand: boolean) => void;
  expandCuratedStudies: boolean;
  setExpandCuratedStudies: (expand: boolean) => void;
}

const studyTableIconStyle = {
  fontSize: '1.4em',
  marginRight: '.25em',
  position: 'relative',
  bottom: '-.25em',
} as const;

/**
 * Makes the `makeHeaderMenuItems` function expected by the web-common `Header`
 * (see `App/Header`): Datasets (with filterable study lists), Workspace,
 * optionally Help, About and Contact Us. Site specific content is supplied
 * through `config`.
 */
export function makeStudyHeaderMenuItemsFactory(
  config: StudyHeaderMenuConfig,
  {
    permissions,
    diyDatasets,
    communityDatasets,
    reloadDiyDatasets,
    expandUserStudies,
    setExpandUserStudies,
    expandCommunityStudies,
    setExpandCommunityStudies,
    expandCuratedStudies,
    setExpandCuratedStudies,
  }: StudyHeaderMenuState
) {
  return function makeHeaderMenuItems(
    state: HeaderMenuState,
    { searchTerm, setSearchTerm }: HeaderMenuProps
  ) {
    const { siteConfig } = state.globalData;
    const socialIcons = iconMenuItemsFromSocials(siteConfig);
    const socialLinks: HeaderMenuItem[] = menuItemsFromSocials(siteConfig);

    const matchesSearch = ({ name }: { name: string }) =>
      stripHTML(name.toLowerCase()).includes(searchTerm.toLowerCase());

    const filteredUserStudies = (
      useEda && useUserDatasetsWorkspace ? diyDatasets : []
    )?.filter(matchesSearch);

    const filteredCommunityStudies = (
      useEda && useUserDatasetsWorkspace ? communityDatasets : []
    )?.filter(matchesSearch);

    const filteredCuratedStudies =
      state.studies.entities?.filter(matchesSearch);

    const isLoadingStudies =
      permissions.loading ||
      filteredUserStudies == null ||
      filteredCommunityStudies == null ||
      filteredCuratedStudies == null;

    const hasUserDatasets =
      (filteredUserStudies?.length ?? 0) > 0 ||
      (filteredCommunityStudies?.length ?? 0) > 0;

    const datasetsMenu: HeaderMenuItem = {
      id: 'datasets',
      text: config.datasetsMenuText,
      children: ({ isFocused }) => [
        {
          text: (
            <>
              <DiyStudiesDaemon
                isFocused={isFocused}
                reloadDiyDatasets={reloadDiyDatasets}
              />
              <div style={{ padding: '0.5em 0' }}>
                <i className="ebrc-icon-table" style={studyTableIconStyle}></i>{' '}
                {config.datasetsTableItem.text}
              </div>
            </>
          ),
          route: config.datasetsTableItem.route,
        },
        {
          text: (
            <StudyMenuSearch
              searchTerm={searchTerm}
              onSearchTermChange={setSearchTerm}
            />
          ),
        },
        ...(isLoadingStudies
          ? [
              {
                text: (
                  <i
                    style={{ fontSize: '13em' }}
                    className="fa fa-align-justify"
                  />
                ),
              },
            ]
          : [
              {
                isVisible: filteredUserStudies.length > 0,
                text: (
                  <CollapsibleDetailsSection
                    summary={config.userDatasetsLabel}
                    collapsibleDetails={filteredUserStudies.map(
                      (study, idx) => (
                        <DIYStudyMenuItem
                          key={idx}
                          name={study.name}
                          link={`${study.baseEdaRoute}/new`}
                          isChildOfCollapsibleSection={true}
                        />
                      )
                    )}
                    showDetails={expandUserStudies}
                    setShowDetails={setExpandUserStudies}
                  />
                ),
              },
              {
                isVisible: filteredCuratedStudies.length > 0,
                text: hasUserDatasets ? (
                  <CollapsibleDetailsSection
                    summary={config.curatedStudiesLabel}
                    collapsibleDetails={filteredCuratedStudies.map(
                      (study, idx) => (
                        <StudyMenuItem
                          key={idx}
                          study={study}
                          config={siteConfig}
                          permissions={permissions.permissions}
                          isChildOfCollapsibleSection={true}
                        />
                      )
                    )}
                    showDetails={expandCuratedStudies}
                    setShowDetails={setExpandCuratedStudies}
                  />
                ) : (
                  filteredCuratedStudies.map((study, idx) => (
                    <StudyMenuItem
                      key={idx}
                      study={study}
                      config={siteConfig}
                      permissions={permissions.permissions}
                    />
                  ))
                ),
              },
              {
                isVisible: filteredCommunityStudies.length > 0,
                text: (
                  <CollapsibleDetailsSection
                    summary={config.communityDatasetsLabel}
                    collapsibleDetails={filteredCommunityStudies.map(
                      (study, idx) => (
                        <DIYStudyMenuItem
                          key={idx}
                          name={study.name}
                          link={`${study.baseEdaRoute}/new`}
                          isChildOfCollapsibleSection={true}
                        />
                      )
                    )}
                    showDetails={expandCommunityStudies}
                    setShowDetails={setExpandCommunityStudies}
                  />
                ),
              },
            ]),
      ],
    };

    const workspaceMenu: HeaderMenuItem = {
      id: 'workspace',
      text: 'Workspace',
      children: [
        ...(useUserDatasetsWorkspace
          ? [
              { text: 'Upload my dataset', route: '/workspace/datasets/new' },
              { text: 'Manage my datasets', route: '/workspace/datasets' },
            ]
          : []),
        { text: 'My analyses', route: makeEdaRoute() },
        { text: 'Public analyses', route: `${makeEdaRoute()}/public` },
        ...(config.extraWorkspaceItems ?? []),
      ],
    };

    return {
      mainMenu: [
        datasetsMenu,
        workspaceMenu,
        ...(config.helpItems
          ? [{ id: 'help', text: 'Help', children: config.helpItems }]
          : []),
        {
          id: 'about',
          text: 'About',
          children: config.getAboutItems({ siteConfig, socialLinks }),
        },
        {
          target: '_blank',
          id: 'contactus',
          text: 'Contact Us',
          route: '/contact-us',
        },
      ],
      iconMenu: [...socialIcons],
    };
  };
}

/**
 * Manages the state behind the studies menu (permissions, user and community
 * datasets, filter string, section expansion) and returns the props to pass
 * to the web-common `Header`. `config` should be a module-level constant.
 */
export function useStudyHeaderMenu(config: StudyHeaderMenuConfig) {
  const permissions = usePermissions();
  const { diyDatasets, communityDatasets, reloadDiyDatasets } =
    useDiyDatasets();

  const [searchTerm, setSearchTerm] = useSessionBackedState(
    '',
    'SiteHeader__filterString',
    (s: string) => s,
    (s: string) => s
  );

  // for now, we default to the curated and community studies sections being open
  const [expandUserStudies, setExpandUserStudies] = useState(false);
  const [expandCommunityStudies, setExpandCommunityStudies] = useState(true);
  const [expandCuratedStudies, setExpandCuratedStudies] = useState(true);

  const handleStudiesMenuSearch = useCallback(
    (newValue: string) => {
      setSearchTerm(newValue);
      // open both studies sections onSearch only if diyDatasets exist
      if (newValue.length > 0 && diyDatasets && diyDatasets.length > 0) {
        setExpandUserStudies(true);
        setExpandCuratedStudies(true);
      }
    },
    [diyDatasets, setSearchTerm]
  );

  const makeHeaderMenuItems = useMemo(
    () =>
      makeStudyHeaderMenuItemsFactory(config, {
        permissions,
        diyDatasets,
        communityDatasets,
        reloadDiyDatasets,
        expandUserStudies,
        setExpandUserStudies,
        expandCommunityStudies,
        setExpandCommunityStudies,
        expandCuratedStudies,
        setExpandCuratedStudies,
      }),
    [
      config,
      permissions,
      diyDatasets,
      communityDatasets,
      reloadDiyDatasets,
      expandUserStudies,
      expandCommunityStudies,
      expandCuratedStudies,
    ]
  );

  return {
    makeHeaderMenuItems,
    searchTerm,
    setSearchTerm: handleStudiesMenuSearch,
  };
}

/**
 * Effectful component which reloads DIY studies whenever "focused"
 */
function DiyStudiesDaemon(props: {
  isFocused: boolean;
  reloadDiyDatasets: () => void;
}) {
  useEffect(() => {
    if (props.isFocused) {
      props.reloadDiyDatasets();
    }
  }, [props.isFocused, props.reloadDiyDatasets]);

  return null;
}
