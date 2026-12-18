import {
  DatasetDetails,
  DatasetListEntry,
  InstallStatusCodes,
  InstallStatusInfo,
  Visibilities,
  WdkUserId,
} from '../model';

type Dataset = DatasetDetails | DatasetListEntry;

const ifPresent = <T, R>(value: T | null | undefined, fn: (value: T) => R): R | null =>
  value !== null && value !== undefined ? fn(value) : null;

/**
 * Tests whether the given dataset's owner user id matches the given user id.
 */
const isOwnedBy = (dataset: Dataset, userId: WdkUserId): boolean =>
  dataset.owner.userId === userId;

/**
 * Tests whether the given dataset is installed.
 *
 * If an `installTarget` value is provided, this function confirms that the
 * dataset is installed into a project with a matching identifier.
 *
 * If an `installTarget` value is _not_ provided, this function tests if the
 * dataset successfully installed into any install target.
 */
const isInstalled = (dataset: Dataset, installTarget: string | null = null): boolean =>
  true === ifPresent(
    dataset.status.install,
    install => installTarget == null
      ? install.some(statusIsComplete)
      : ifPresent(
        install.find(it => it.installTarget === installTarget),
        statusIsComplete,
      ),
  );

const statusIsComplete = ({ data, meta }: InstallStatusInfo) =>
  data?.status === InstallStatusCodes.Complete && meta.status === InstallStatusCodes.Complete;

const isPublic = (dataset: Dataset): boolean =>
  dataset.visibility === Visibilities.Public;

export const Dataset = {
  isInstalled,
  isOwnedBy,
  isPublic,
} as const;