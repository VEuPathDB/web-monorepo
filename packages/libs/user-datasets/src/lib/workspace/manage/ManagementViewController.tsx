import { DatasetDetails, DatasetId, VdiClient } from '@veupathdb/vdi-client';
import { transitionToInternalPage } from '@veupathdb/wdk-client/lib/Actions/RouterActions';
import Loading from '@veupathdb/wdk-client/lib/Components/Loading';
import { User } from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import NotFound from '@veupathdb/wdk-client/lib/Views/NotFound/NotFound';
import React, {
  JSXElementConstructor,
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
} from 'react';
import { useDispatch } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';
import { DatasetTypeConfig } from '../../Common/Configuration';
import { projectId } from '../../config';
import { useUserDatasetRouterContext } from '../../Controllers/UserDatasetRouterContext';
import {
  findDatasetTypeConfig,
  ifDefined,
  isNonEmpty,
  Nullable,
  Optional,
  Possible,
  promotedTypeConfigs,
} from '../../util';
import { useToggle } from '../../public';
import { UpdateFormController } from '../update/UpdateFormController';
import { FetchDataset, FetchSearches } from './actions';
import { fetchDataset } from './actions/fetch-dataset';
import { BigwigPostfixSections } from './components/bigwig';
import { AllDatasetsLink } from './components/header/AllDatasetsLink';
import { MakePublicModal } from './components/MakePublicModal';
import { ManagementView } from './components/ManagementView';
import { DatasetSharingModalWrapper } from './components/SharingModal';
import {
  useDatasetFetchState,
  useDatasetSearchFetchState,
} from './ManagementViewHooks';
import { CommunityPromotability } from './model';

export type ManagementViewControllerProps = {
  readonly currentUser: User;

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
  currentUser,
  showAllDatasetsLink = false,
  showDatasetNameAttribute = false,
}: ManagementViewControllerProps): ReactElement => {
  const dispatch = useDispatch();

  const {
    vdiMetadata,
    workspaceConfig: { baseDatasetTypeConfigs, uploadFormConfigurators },
    workspaceTitle,
    dataNoun,
    baseUrl,
    vdiService,
    ...routerContext
  } = useUserDatasetRouterContext();
  const { plugins } = vdiMetadata;

  const location = useLocation();
  const history = useHistory();

  const datasetFetch = useDatasetFetchState();
  const dataset =
    datasetFetch.status === FetchDataset.Status.Success
      ? datasetFetch.dataset
      : undefined;
  const isOwner = ifDefined(
    dataset,
    (it) => it.owner.userId === currentUser.id,
    false
  );

  const searchFetch = useDatasetSearchFetchState();
  const searches =
    searchFetch.status === FetchSearches.Status.Success
      ? searchFetch.searches
      : undefined;

  const datasetTypes = useMemo(
    () => Array.from(promotedTypeConfigs(baseDatasetTypeConfigs, plugins)),
    [baseDatasetTypeConfigs, plugins]
  );

  const vdiTypeConfig = ifDefined(dataset?.type, (it) =>
    findDatasetTypeConfig(it, datasetTypes)
  );

  const singularDataNoun = dataNoun.singular.toLowerCase();

  const isInstalled = dataset != null && testIsInstalled(dataset);

  const handleDelete = useCallback(() => {
    if (vdiService && dataset)
      deleteDataset(vdiService, isOwner, singularDataNoun, dataset).then(() =>
        dispatch(transitionToInternalPage(baseUrl))
      );
  }, [vdiService, dataset, isOwner, singularDataNoun, baseUrl, dispatch]);

  const [sharingModalVisible, showSharingModal, hideSharingModal] = useToggle();
  const [publicModalVisible, showPublicModal, hidePublicModal] = useToggle();

  useEffect(() => {
    dispatch(fetchDataset(datasetId));
  }, [datasetId, dispatch]);

  switch (datasetFetch.status) {
    case FetchDataset.Status.NotFound:
      return <NotFound>{showAllDatasetsLink && <AllDatasetsLink />}</NotFound>;

    case FetchDataset.Status.Error:
      // FIXME: show user something indicating that we done goofed
      throw new Error('we done goofed');

    case undefined:
    case FetchDataset.Status.Pending:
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
        formConfigs={uploadFormConfigurators}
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
        dataset={dataset}
        userIsOwner={isOwner}
        isEditable={vdiTypeConfig != null}
        isInstalled={isInstalled}
        dataNoun={singularDataNoun}
        enableCommunityPromotion={routerContext.enablePublicUserDatasets}
        detailsPageTitle={routerContext.detailsPageTitle}
        questions={searches}
        tryDeleteDataset={handleDelete}
        openPromotionModal={showPublicModal}
        openSharingModal={showSharingModal}
        promotability={testCommunityPromotability(
          isInstalled,
          vdiTypeConfig,
          dataset
        )}
        vdiMetadata={vdiMetadata}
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
  dataset: DatasetDetails
): CommunityPromotability => {
  if (isInstalled) return CommunityPromotability.NotInstalled;

  if (!typeConfig) return CommunityPromotability.UnknownError;

  if (typeConfig.vdiConfig.usesDataProperties) {
    return isNonEmpty(dataset.files.datasetProperties)
      ? CommunityPromotability.CanPromote
      : CommunityPromotability.MissingDatasetProperties;
  }

  return CommunityPromotability.CanPromote;
};

const testIsInstalled = ({
  status: { import: importStatus, install: installStatuses = [] },
}: DatasetDetails): boolean =>
  importStatus?.status === 'complete' &&
  installStatuses.some(
    (it) =>
      it.installTarget === projectId &&
      it.data?.status === 'complete' &&
      (it.meta == null || it.meta.status === 'complete')
  );

const deleteDataset = async (
  vdi: VdiClient,
  isOwner: boolean,
  dataNoun: string,
  { datasetId, visibility, shares }: DatasetDetails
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
