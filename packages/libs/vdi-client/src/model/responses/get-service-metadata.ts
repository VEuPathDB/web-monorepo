import * as io from 'io-ts';
import { stringArray } from '../common/utility-types';
import { serverError } from './container-core/server-error';
import { simpleError } from './container-core/simple-errors';

export type ServiceInformation = io.TypeOf<typeof serviceMetadata>;
const serviceMetadata = io.type({
  buildInfo: io.type({
    gitTag: io.string,
    gitCommit: io.string,
    gitBranch: io.string,
    gitUrl: io.string,
    buildId: io.string,
    buildNumber: io.string,
    buildTime: io.string,
  }),

  configuration: io.type({
    api: io.type({
      maxUploadSize: io.number,
      userMaxStorageSize: io.number,
    }),

    daemons: io.type({
      reconciler: io.type({
        enabled: io.boolean,
        fullRunInterval: io.string,
        slimRunInterval: io.string,
        performDeletes: io.boolean,
      }),
    }),

    installTargets: io.readonlyArray(io.type({
      id: io.string,
      name: io.string,
    })),
  }),

  features: io.type({ supportedArchiveTypes: stringArray }),
});

export type GetServiceInformationResponse = io.TypeOf<typeof getServiceMetadataResponse>;
export const getServiceMetadataResponse = io.union([
  serviceMetadata,
  simpleError,
  serverError,
]);

type Infer<T> = T extends ReadonlyArray<infer K> ? K : never;

export type BuildInfo = ServiceInformation['buildInfo'];
export type ServiceConfig = ServiceInformation['configuration'];
export type APISettings = ServiceConfig['api'];
export type DaemonConfigurations = ServiceConfig['daemons'];
export type ReconcilerConfig = DaemonConfigurations['reconciler'];
export type InstallTarget = Infer<ServiceConfig['installTargets']>;