import { ServiceInformation, VdiClient, VdiPluginInfo } from '@veupathdb/vdi-client';
import { User } from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import { createContext, ReactNode, useContext } from 'react';
import { DataNoun, DatasetWorkspaceConfig } from '../config';
import { IllegalStateError, requireValue } from '../utils';
import { Possible, Producer } from '../utils/types';

export type VdiBundle = {
  readonly client: VdiClient;
  readonly serviceInfo: ServiceInformation;
  readonly plugins: ReadonlyArray<VdiPluginInfo>;
};

export type WorkspaceContext = {
  readonly user: User;
  readonly vdi: VdiBundle;
  readonly workspaceConfig: DatasetWorkspaceConfig;
  readonly dataNoun: DataNoun;
  readonly managementViewTitle: string;
  readonly helpRoute: string;
  readonly helpTabContents?: Producer<ReactNode>;
  readonly communityDatasetsEnabled: boolean;
  readonly workspaceTitle: string;
};

const context = createContext<Possible<WorkspaceContext>>(undefined);

export const useWorkspaceContext = (): WorkspaceContext =>
  requireValue(
    useContext(context),
    () => new IllegalStateError('useWorkspaceContext cannot be used outside the WorkspaceContext component'),
  );

export const ContextProvider = context.Provider;
