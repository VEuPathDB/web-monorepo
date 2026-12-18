import { DatasetId, WdkUserId } from '../model';
import { VdiContext } from './context';

const DS_INFIX = "/datasets/";

export const Endpoints = {
  dataset: (ctx: VdiContext, dataset: DatasetId) => ctx.url + DS_INFIX + dataset,

  datasetFiles: (ctx: VdiContext, dataset: DatasetId) => ctx.url + DS_INFIX + dataset + "/files",

  datasetFile: (ctx: VdiContext, dataset: DatasetId, file: string) =>
    ctx.url + DS_INFIX + dataset + "/files/" + file,

  datasetDocument: (ctx: VdiContext, dataset: DatasetId, file: string) =>
    ctx.url + DS_INFIX + dataset + "/files/documents/" + file,

  datasetPropertiesFile: (ctx: VdiContext, dataset: DatasetId, file: string) =>
    ctx.url + DS_INFIX + dataset + "/files/dataset-properties/" + file,

  datasets: (ctx: VdiContext) => ctx.url + "/datasets",

  plugins: (ctx: VdiContext) => ctx.url + "/plugins",

  publicDatasets: (ctx: VdiContext) => ctx.url + "/datasets/community",

  serviceMeta: (ctx: VdiContext) => ctx.url + "/service-meta",

  shareOffer: (ctx: VdiContext, dataset: DatasetId, recipient: WdkUserId) =>
    ctx.url + DS_INFIX + dataset + "/shares/" + recipient + "/offer",

  shareReceipt: (ctx: VdiContext, dataset: DatasetId, recipient: WdkUserId) =>
    ctx.url + DS_INFIX + dataset + "/shares/" + recipient + "/receipt",

  userSelf: (ctx: VdiContext) => ctx.url + "/users/self",
  userShareOffers: (ctx: VdiContext) => ctx.url + "/users/self/share-offers",
} as const;