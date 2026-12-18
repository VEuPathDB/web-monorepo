import { DatasetId, DatasetRootFile, DatasetRootFiles, ServiceError } from '../model';
import { errorUnion } from '../model/responses/container-core/service-error-union';
import { getMetadataResponse } from '../model/responses/datasets/get-metadata-file';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decodeResponse, Headers, using } from './utils';


export const getUploadFile = async (ctx: VdiContext, dataset: DatasetId) =>
  getRootFile(ctx, dataset, DatasetRootFiles.Upload);


export const getDocumentFile = async (ctx: VdiContext, dataset: DatasetId, fileName: string) =>
  handleFileDownload(fileName, await window.fetch(
    Endpoints.datasetDocument(ctx, dataset, fileName),
    { headers: Headers.forRead(ctx) },
  ));


export const getRootFile = async (ctx: VdiContext, dataset: DatasetId, fileName: DatasetRootFile) =>
  handleFileDownload(fileName, await window.fetch(
    Endpoints.datasetFile(ctx, dataset, fileName),
    { headers: Headers.forRead(ctx) },
  ));


export const getPropsFile = async (ctx: VdiContext, dataset: DatasetId, fileName: string) =>
  handleFileDownload(fileName, await window.fetch(
    Endpoints.datasetPropertiesFile(ctx, dataset, fileName),
    { headers: Headers.forRead(ctx) },
  ));


export const getMetaFile = async (ctx: VdiContext, dataset: DatasetId, download: boolean = true)=>
  download
    ? getRootFile(ctx, dataset, DatasetRootFiles.Metadata)
    : decodeResponse(getMetadataResponse, await window.fetch(
      Endpoints.datasetFile(ctx, dataset, DatasetRootFiles.Metadata),
      { headers: Headers.forRead(ctx) },
    ));


const handleFileDownload = async (
  fileName: string,
  response: Response,
): Promise<ServiceError | void> => {
  if (!response.ok) {
    let body: any = undefined;

    try {
      body = JSON.parse(await response.text())
    } catch (_: unknown) {
      throw new Error('illegal state: unexpected response from request to vdi');
    }

    return decodeResponse(errorUnion, body);
  }

  response.blob()
    .then(blob => {
      const url = URL.createObjectURL(blob);
      using(document.createElement('a'), a => {
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      });
      URL.revokeObjectURL(url);
    });
};