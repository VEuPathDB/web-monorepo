import {
  DatasetId,
  DeleteDatasetResponse,
  GetDatasetFilesResponse,
  GetDatasetListQueryParams,
  GetDatasetListResponse,
  GetDatasetMetadataResponse,
  GetDatasetResponse,
  GetPluginListResponse,
  GetServiceInformationResponse,
  GetUserInfoResponse,
  PatchDatasetRequest,
  PatchDatasetResponse,
  PostDatasetRequest,
  PostDatasetResponse,
  ProgressCallback,
  PutDatasetRequest,
  PutDatasetResponse,
  PutShareOfferRequest,
  PutShareOfferResponse,
  PutShareReceiptRequest,
  PutShareReceiptResponse,
  ServiceError,
  ShareOfferFilter,
  ShareOfferListResponse,
  WdkUserId,
} from '../model';


export type VdiClient = {
  deleteDataset(id: DatasetId): Promise<DeleteDatasetResponse>;

  deleteDatasetDocument(id: DatasetId, fileName: string): Promise<ServiceError | void>;

  deleteVariablePropertiesFile(id: DatasetId, fileName: string): Promise<ServiceError | void>;

  getDatasetDetails(id: DatasetId): Promise<GetDatasetResponse>;

  getDatasetDocument(id: DatasetId, fileName: string): Promise<ServiceError | void>;

  /**
   * Triggers a download of the raw `vdi-meta.json` file for the target dataset.
   *
   * @param id Dataset ID.
   */
  getDatasetMetaFile(id: DatasetId): Promise<ServiceError | void>;

  /**
   * Fetches and decodes the target dataset's `vdi-meta.json` file for
   * programmatic use.
   *
   * @param id Dataset ID.
   *
   * @param download Whether a browser download should be triggered. If `false`,
   * the client will decode the json for programatic use.
   */
  getDatasetMetaFile(id: DatasetId, download: false): Promise<GetDatasetMetadataResponse>;

  /**
   * Triggers a download of the raw `vdi-meta.json` file for the target dataset.
   *
   * @param id Dataset ID.
   *
   * @param download Whether a browser download should be triggered. If `false`,
   * the client will decode the json for programatic use.
   */
  getDatasetMetaFile(id: DatasetId, download: true): Promise<ServiceError | void>;

  /**
   * Fetches the raw `vdi-meta.json` file for a target dataset and either
   * triggers a browser download, or decodes the JSON content for programatic
   * use.
   *
   * @param id Dataset ID.
   *
   * @param download Whether a browser download should be triggered. If `false`,
   * the client will decode the json for programatic use.
   */
  getDatasetMetaFile(id: DatasetId, download?: boolean): Promise<GetDatasetMetadataResponse | ServiceError | void>;

  getDatasetUploadFile(id: DatasetId): Promise<ServiceError | void>;

  /**
   * Fetches information about the plugins currently enabled in the VDI service.
   *
   * @param installTarget Optionally filter the result to only plugins enabled
   * on this target project.
   */
  getPluginList(installTarget?: string): Promise<GetPluginListResponse>;

  getUserMetadata(): Promise<GetUserInfoResponse>;

  /**
   * Fetches a listing of all the shares that have been offered to the current
   * user.
   *
   * @param filter Optionally filter list results to records matching this
   * criteria.
   */
  getUserShareOffers(filter?: ShareOfferFilter): Promise<ShareOfferListResponse>;

  getVariablePropertiesFile(id: DatasetId, fileName: string): Promise<ServiceError | void>;

  getDatasetFiles(id: DatasetId): Promise<GetDatasetFilesResponse>;

  getDatasetList(query?: GetDatasetListQueryParams): Promise<GetDatasetListResponse>;

  getPublicDatasetList(): Promise<GetDatasetListResponse>;

  getServiceInformation(): Promise<GetServiceInformationResponse>;

  patchDataset(id: DatasetId, body: PatchDatasetRequest): Promise<PatchDatasetResponse>;

  postDataset(request: PostDatasetRequest, onProgress?: ProgressCallback): Promise<PostDatasetResponse>;

  putDataset(id: DatasetId, request: PutDatasetRequest, onProgress?: ProgressCallback): Promise<PutDatasetResponse>;

  putDatasetDocument(id: DatasetId, file: File): Promise<ServiceError | void>;

  putVariablePropertiesFile(id: DatasetId, file: File, onProgress?: ProgressCallback): Promise<ServiceError | void>;

  /**
   * Creates/replaces a share offer for a target dataset to the target recipient
   * user.
   *
   * @param datasetId Dataset ID
   * @param recipient Recipient user ID
   * @param offer Request payload
   */
  putDatasetShareOffer(
    datasetId: DatasetId,
    recipient: WdkUserId,
    offer: PutShareOfferRequest,
  ): Promise<PutShareOfferResponse>;

  putDatasetShareReceipt(
    datasetId: DatasetId,
    recipient: WdkUserId,
    offer: PutShareReceiptRequest,
  ): Promise<PutShareReceiptResponse>;
};