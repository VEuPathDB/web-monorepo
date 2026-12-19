import { DatasetStatusInfo } from '../Service';
import { getInstallSubStatuses, isInstallComplete } from './install-status';

const PROJECT = 'ClinEpiDB';

type InstallEntry = NonNullable<DatasetStatusInfo['install']>[number];

function status(
  install: DatasetStatusInfo['install'],
  importStatus = 'complete'
): DatasetStatusInfo {
  return {
    upload: { status: 'success' },
    import: { status: importStatus },
    install,
  } as DatasetStatusInfo;
}

function entry(meta: string, data?: string, target = PROJECT): InstallEntry {
  return {
    installTarget: target,
    meta: { status: meta },
    ...(data != null ? { data: { status: data } } : {}),
  } as InstallEntry;
}

describe('getInstallSubStatuses', () => {
  it('reads a missing data entry as running', () => {
    expect(getInstallSubStatuses(entry('complete'))).toEqual({
      meta: 'complete',
      data: 'running',
    });
  });

  it('passes reported statuses through unchanged', () => {
    expect(
      getInstallSubStatuses(entry('complete', 'failed-validation'))
    ).toEqual({ meta: 'complete', data: 'failed-validation' });
  });
});

describe('isInstallComplete', () => {
  it('is true when meta and data are both complete', () => {
    expect(
      isInstallComplete(status([entry('complete', 'complete')]), PROJECT)
    ).toBe(true);
  });

  it('is false when meta is complete but data has not been reported yet', () => {
    expect(isInstallComplete(status([entry('complete')]), PROJECT)).toBe(false);
  });

  it('is false while data is still running', () => {
    expect(
      isInstallComplete(status([entry('complete', 'running')]), PROJECT)
    ).toBe(false);
  });

  it('is false when meta failed even though data is complete', () => {
    expect(
      isInstallComplete(
        status([entry('failed-installation', 'complete')]),
        PROJECT
      )
    ).toBe(false);
  });

  it('is false when only another project is installed', () => {
    expect(
      isInstallComplete(
        status([entry('complete', 'complete', 'ToxoDB')]),
        PROJECT
      )
    ).toBe(false);
  });

  it('is false until import is complete', () => {
    expect(
      isInstallComplete(
        status([entry('complete', 'complete')], 'in-progress'),
        PROJECT
      )
    ).toBe(false);
  });

  it('is false with no status or no install entries', () => {
    expect(isInstallComplete(undefined, PROJECT)).toBe(false);
    expect(isInstallComplete(status(undefined), PROJECT)).toBe(false);
  });
});
