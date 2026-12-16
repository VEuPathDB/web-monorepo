import { DatasetDetails, DatasetId, ErrorCodes, FileInfo, VdiClient } from '@veupathdb/vdi-client';
import { transitionToInternalPage } from '@veupathdb/wdk-client/lib/Actions/RouterActions';
import Loading from '@veupathdb/wdk-client/lib/Components/Loading';
import NotFound from '@veupathdb/wdk-client/lib/Views/NotFound/NotFound';
import React, { JSXElementConstructor, ReactElement, useCallback, useEffect, useMemo } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory, useLocation, useRouteMatch } from 'react-router-dom';
import { useToggle } from 'ud-common/hooks';
import { useWorkspaceContext } from 'ud-common/workspace-context';
import { DatasetTypeConfig } from 'ud-config';
import { findDatasetTypeConfig, ifDefined, isNonEmpty, promotedTypeConfigs, RequestStatus, States } from 'ud-utils';
import { Nullable, Optional, Possible } from 'ud-utils/types';
import { projectId } from 'window-context';
import { UpdateFormController } from '../update/UpdateFormController';
import { BigwigPostfixSections } from './components/bigwig';
import { AllDatasetsLink } from './components/header';
import { MakePublicModal } from './components/MakePublicModal';
import { ManagementView } from './components/ManagementView';
import { DatasetSharingModalWrapper } from './components/SharingModal';
import { useDatasetFetchState, useDatasetSearchFetchState } from './ManagementViewHooks';
import { CommunityPromotability } from './model';
import { fetchDataset } from './redux/fetch-dataset';

export type ManagementViewControllerProps = {
  /**
   * VDI-generated ID of the dataset being viewed.
   */
  readonly datasetId: DatasetId;

  /**
   * Whether the 'All Datasets' breadcrumb link should be shown at the top of
   * the management view.
   */
  readonly showAllDatasetsLink?: boolean;

  /**
   * Whether the dataset name should be included in the dataset attributes
   * section at the top of the dataset management page.
   */
  readonly showDatasetNameAttribute?: boolean;
};

export const ManagementViewController = ({
  datasetId,
  showAllDatasetsLink = false,
  showDatasetNameAttribute = false,
}: ManagementViewControllerProps): ReactElement => {
  const dispatch = useDispatch();

  const {
    dataNoun,
    user: currentUser,
    vdi,
    workspaceConfig: { baseDatasetTypeConfigs },
  } = useWorkspaceContext();

  const { url: baseUrl } = useRouteMatch();

  const location = useLocation();
  const history = useHistory();

  const datasetFetch = useDatasetFetchState();

  const dataset = States.isSuccess(datasetFetch)
    ? datasetFetch.result
    : undefined;

  const isOwner = ifDefined(dataset, it => it.owner.userId === currentUser.id, false);

  const searchFetch = useDatasetSearchFetchState();
  const searches = searchFetch.status === RequestStatus.Success
    ? searchFetch.result
    : undefined;

  const datasetTypes = useMemo(
    () => Array.from(promotedTypeConfigs(baseDatasetTypeConfigs, vdi.plugins)),
    [baseDatasetTypeConfigs, vdi.plugins],
  );

  const vdiTypeConfig = ifDefined(dataset?.type, (it) =>
    findDatasetTypeConfig(it, datasetTypes),
  );

  const singularDataNoun = dataNoun.singular.toLowerCase();

  const isInstalled = dataset != null && testIsInstalled(dataset);

  const handleDelete = useCallback(
    () => {
      if (dataset)
        deleteDataset(vdi.client, isOwner, singularDataNoun, dataset)
          .then(() => dispatch(transitionToInternalPage(baseUrl)));
    },
    [vdi.client, dataset, isOwner, singularDataNoun, baseUrl, dispatch],
  );

  const [sharingModalVisible, showSharingModal, hideSharingModal] = useToggle();
  const [publicModalVisible, showPublicModal, hidePublicModal] = useToggle();

  const promotability = useMemo(
    () => testCommunityPromotability(isInstalled, vdiTypeConfig, dataset?.files.datasetProperties),
    [isInstalled, vdiTypeConfig, dataset?.files.datasetProperties],
  );

  useEffect(
    () => { dispatch(fetchDataset(datasetId)); },
    [datasetId, dispatch],
  );

  switch (datasetFetch.status) {
    case RequestStatus.Error:
      if (datasetFetch.error.status === ErrorCodes.NotFound)
        return <NotFound>{showAllDatasetsLink && <AllDatasetsLink />}</NotFound>;

      // FIXME: show user something indicating that we done goofed
      throw new Error('we done goofed');

    case undefined:
    case RequestStatus.Pending:
    default:
      if (!dataset) {
        return <Loading />;
      }
  }

  let modal: Nullable<ReactElement>;

  if (location.pathname.endsWith(EDIT_MODAL_SUFFIX)) {
    modal = (
      <UpdateFormController
        datasetId={datasetId}
        closeModal={() => history.goBack()}
        isPromotingToPublic={location.search.indexOf('updateToPublic') > -1}
        datasetTypes={datasetTypes}
      />
    );
  } else if (publicModalVisible) {
    modal = (
      <MakePublicModal
        dataset={dataset}
        onClose={hidePublicModal}
        onFixErrors={() => {
          showPublicModal();
          history.push({
            pathname: makeEditPath(baseUrl, datasetId),
            search: '?updateToPublic',
          });
        }}
      />
    );
  } else if (sharingModalVisible) {
    modal = (
      <DatasetSharingModalWrapper
        dataset={dataset}
        onClose={() => hideSharingModal()}
      />
    );
  } else {
    modal = null;
  }

  let postfixSections: Possible<JSXElementConstructor<any>> = undefined;

  switch (dataset.type.name) {
    case 'bigwigs':
    case 'bigwigfiles':
    case 'rnaseq':
      postfixSections = () => (
        <BigwigPostfixSections
          dataNoun={dataNoun}
          isInstalled={isInstalled}
          dataset={dataset}
        />
      );
      break;
  }

  return (
    <>
      <ManagementView
        includeAllLink={showAllDatasetsLink}
        includeDatasetName={showDatasetNameAttribute}
        datasetId={dataset.datasetId}
        vdi={vdi.client}
        datasetFiles={dataset.files}
        userIsOwner={isOwner}
        isEditable={vdiTypeConfig != null}
        isInstalled={isInstalled}
        questions={searches}
        tryDeleteDataset={handleDelete}
        openPromotionModal={showPublicModal}
        openSharingModal={showSharingModal}
        promotability={promotability}
        postfixSections={postfixSections}
      />
      {modal}
    </>
  );
};

const EDIT_MODAL_SUFFIX = '/edit';

const makeEditPath = (baseUrl: string, datasetId: DatasetId) =>
  `${baseUrl}/${datasetId}${EDIT_MODAL_SUFFIX}`;

const testCommunityPromotability = (
  isInstalled: boolean,
  typeConfig: Optional<DatasetTypeConfig>,
  propFiles: Optional<ReadonlyArray<FileInfo>>,
): CommunityPromotability => {
  if (isInstalled) {
    return CommunityPromotability.NotInstalled;
  }

  if (!typeConfig) {
    return CommunityPromotability.UnknownError;
  }

  if (typeConfig.vdiConfig.usesDataProperties) {
    return isNonEmpty(propFiles)
      ? CommunityPromotability.CanPromote
      : CommunityPromotability.MissingDatasetProperties;
  }

  return CommunityPromotability.CanPromote;
};

const testIsInstalled = ({
  status: { import: importStatus, install: installStatuses = [] },
}: DatasetDetails): boolean =>
  importStatus?.status === 'complete'
  && installStatuses.some(it => it.installTarget === projectId
    && it.data?.status === 'complete'
    && (it.meta == null || it.meta.status === 'complete'),
  );

const deleteDataset = async (
  vdi: VdiClient,
  isOwner: boolean,
  dataNoun: string,
  { datasetId, visibility, shares }: DatasetDetails,
): Promise<boolean> => {
  let question: string;

  if (isOwner) {
    question = `Are you sure you want to remove this ${dataNoun}?`;
  } else {
    question = `Are you sure you want to delete this ${dataNoun}?`;

    const isPublic = visibility === 'public';
    const isShared = isNonEmpty(shares);

    if (isPublic) {
      question +=
        ' It will no longer be visible to the community' +
        (isShared ? ', and' : '.');
    }

    if (isShared) {
      const len = shares.length;
      question +=
        `${len} collaborator${len === 1 ? '' : 's'} you've shared` +
        'with will lose access.';
    }
  }

  return window.confirm(question)
    ? vdi.deleteDataset(datasetId).then(() => true)
    : Promise.resolve(false);
};
