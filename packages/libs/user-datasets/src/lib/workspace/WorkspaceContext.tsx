import {
  ServiceInformation,
  VdiClient,
  VdiPluginInfo,
} from '@veupathdb/vdi-client';
import { User } from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import { createContext, ReactNode, useContext } from 'react';
import { DatasetWorkspaceConfig } from '../config';
import { Possible, requireValue } from '../util';

export type VdiBundle = {
  readonly client: VdiClient;
  readonly serviceInfo: ServiceInformation;
  readonly plugins: ReadonlyArray<VdiPluginInfo>;
};

export type WorkspaceContext = {
  readonly user: User;
  readonly vdi: VdiBundle;
  readonly workspaceConfig: DatasetWorkspaceConfig;
  readonly helpRoute: string;
};

const context = createContext<Possible<WorkspaceContext>>(undefined);

export const useWorkspaceContext = (): WorkspaceContext =>
  requireValue(
    useContext(context),
    () =>
      new Error(
        'useWorkspaceContext cannot be used outside the WorkspaceContext component'
      )
  );

export type WorkspaceContextProps = {
  readonly value: WorkspaceContext;
  readonly children: ReactNode;
};

export const WorkspaceContextProvider = (props: WorkspaceContextProps) => (
  <context.Provider {...props} />
);
