import { useEffect, useState } from 'react';

import { useWdkService } from '@veupathdb/wdk-client/lib/Hooks/WdkServiceHook';
import { projectId, vdiServiceUrl } from '../../config';

import { VdiService } from '../VdiService';
import { wrapWdkService } from './compatibility';
import { VdiPluginConfig, VdiServiceMetadata } from '../Model';

export function useVdiService(): VdiService | undefined {
  const [value, setValue] = useState<VdiService>();

  useWdkService(
    async (wdk) => {
      if (value) return;

      const wrapped = wrapWdkService({ vdiServiceUrl }, wdk);
      if (!wrapped)
        throw new Error('illegal state: could not wrap wdk service with vdi');

      setValue(wrapped.vdi);
    },
    [value]
  );

  return value;
}

export interface VdiMetadata {
  readonly plugins: VdiPluginConfig[];
  readonly serviceInfo: VdiServiceMetadata;
}

/**
 * TEMPORARY (do not commit): until the dev VDI service reports the
 * vdi-plugin-wrangler 'relational' data type, synthesize it by replacing the
 * 'stf' entry (the two service configs differ only by
 * name/category/projectIds; ClinEpiDB sites get 'relational' instead of 'stf').
 * No-op if the service already returns 'relational', or has no 'stf'.
 * Remove once the service handles it.
 */
function addTemporaryRelationalType(
  plugins: VdiPluginConfig[]
): VdiPluginConfig[] {
  if (projectId !== 'ClinEpiDB') return plugins;

  const hasType = (name: string) =>
    plugins.some((p) => p.dataTypes.some((dt) => dt.name === name));
  if (hasType('relational')) return plugins;

  return plugins.map((plugin) => ({
    ...plugin,
    dataTypes: plugin.dataTypes.map((dt) =>
      dt.name === 'stf' && dt.version === '1.0'
        ? { ...dt, name: 'relational', category: 'Relational Data' }
        : dt
    ),
  }));
}

export function useVdiMetadata(): VdiMetadata | undefined {
  enum State {
    None,
    Loading,
    Loaded,
  }

  const [state, setState] = useState(State.None);
  const [value, setValue] = useState<VdiMetadata>();

  const vdi = useVdiService();

  useEffect(
    () => {
      const load = async (vdi: VdiService) => {
        setValue({
          plugins: addTemporaryRelationalType(
            await vdi.getPluginList(projectId)
          ),
          serviceInfo: await vdi.getServiceMetadata(),
        });

        setState(State.Loaded);
      };

      if (vdi && !value && state === State.None) {
        setState(State.Loading);

        load(vdi).catch((e) => {
          console.error('failed to load vdi metadata', e);
          setState(State.None);
        });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [!!vdi, value, state]
  );

  return value;
}
