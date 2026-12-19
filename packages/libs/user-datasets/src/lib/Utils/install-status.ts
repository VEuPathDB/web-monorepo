import { DatasetStatusInfo } from '../Service';
import type {
  DatasetInstallStatus,
  DatasetInstallStatusInfo,
} from '../Service/Model/response-decoders';

/**
 * The meta and data install statuses of one install target, with a missing
 * `data` entry read as `'running'`.
 *
 * VDI reports the meta install before the data install has an entry, so for a
 * while a target can have `meta: complete` and no `data` at all. The dataset is
 * not usable yet. The status row, the poller and the "installed" check all go
 * through this one function, so they agree on that gap: if each made its own
 * call, the page could show "ready to use" and stop polling while its
 * Explore/View links stayed hidden.
 */
export function getInstallSubStatuses(entry: DatasetInstallStatusInfo): {
  meta: DatasetInstallStatus;
  data: DatasetInstallStatus;
} {
  return {
    meta: entry.meta.status,
    data: entry.data?.status ?? 'running',
  };
}

/** True once import and both install phases are complete for `projectId`. */
export function isInstallComplete(
  status: DatasetStatusInfo | undefined,
  projectId: string
): boolean {
  if (status?.import?.status !== 'complete') return false;

  const entry = status.install?.find((it) => it.installTarget === projectId);
  if (entry == null) return false;

  const { meta, data } = getInstallSubStatuses(entry);
  return meta === 'complete' && data === 'complete';
}
