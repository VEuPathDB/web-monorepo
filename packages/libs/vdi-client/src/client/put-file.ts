import { union } from 'io-ts';
import { DatasetId, ProgressCallback, ServiceError } from '../model';
import { serverError } from '../model/responses/container-core/server-error';
import { simpleError } from '../model/responses/container-core/simple-errors';
import { Endpoints } from './api-urls';
import { VdiContext } from './context';
import { decode, Headers } from './utils';

export const putDocument = async (
  ctx: VdiContext,
  dataset: DatasetId,
  file: File,
  onProgress?: ProgressCallback,
) =>
  putFile(ctx, Endpoints.datasetDocument(ctx, dataset, encodeURI(file.name)), file, onProgress);

export const putVarProps = async (
  ctx: VdiContext,
  dataset: DatasetId,
  file: File,
  onProgress?: ProgressCallback,
) =>
  putFile(ctx, Endpoints.datasetPropertiesFile(ctx, dataset, encodeURI(file.name)), file, onProgress);

const putFile = (ctx: VdiContext, url: string, file: File, onProgress?: ProgressCallback): Promise<ServiceError | void> => {
  return decode(union([simpleError, serverError]), window.fetch(url, {
    method: 'PUT',
    headers: Headers.forWriteBinary(ctx),
    body: onProgress ? new Stream(file, onProgress) : file,
  }));
};

class Reader implements ReadableStreamDefaultReader<Uint8Array> {
  private bytesRead: number;
  private readonly totalBytes: number;
  private readonly onRead: ProgressCallback;
  private readonly delegate: ReadableStreamDefaultReader<Uint8Array>;

  constructor(
    totalBytes: number,
    onRead: ProgressCallback,
    delegate: ReadableStreamDefaultReader<Uint8Array>,
  ) {
    this.bytesRead = 0;
    this.totalBytes = totalBytes;
    this.onRead = onRead;
    this.delegate = delegate;
  }

  cancel(reason?: any): Promise<void> {
    return this.delegate.cancel(reason);
  }

  releaseLock(): void {
    this.delegate.releaseLock();
  }

  get closed(): Promise<undefined> {
    return this.delegate.closed;
  }

  async read(): Promise<ReadableStreamReadResult<Uint8Array>> {
    const res = await this.delegate.read();

    if (res.done) {
      this.onRead(this.totalBytes, this.totalBytes);
    } else {
      this.bytesRead += res.value?.byteLength ?? 0;
      this.onRead(this.bytesRead, this.totalBytes);
    }

    return res;
  }
}

class Stream implements ReadableStream<Uint8Array> {
  private readonly file: File;
  private readonly delegate: ReadableStream<Uint8Array>;
  private readonly callback: ProgressCallback;

  constructor(file: File, callback: ProgressCallback) {
    this.file = file;
    this.delegate = file.stream();
    this.callback = callback;
  }

  get locked(): boolean {
    return this.delegate.locked;
  }

  cancel(reason?: any): Promise<void> {
    return this.delegate.cancel(reason);
  }

  pipeThrough<T>(transform: ReadableWritablePair<T, Uint8Array>, options?: StreamPipeOptions): ReadableStream<T> {
    return this.delegate.pipeThrough(transform, options);
  }

  pipeTo(destination: WritableStream<Uint8Array>, options?: StreamPipeOptions): Promise<void> {
    return this.delegate.pipeTo(destination, options);
  }

  tee(): [ ReadableStream<Uint8Array>, ReadableStream<Uint8Array> ] {
    return this.delegate.tee();
  }

  getReader(options: { mode: "byob" }): ReadableStreamBYOBReader;
  getReader(): ReadableStreamDefaultReader<Uint8Array>;
  getReader(_?: ReadableStreamGetReaderOptions): ReadableStreamReader<Uint8Array> {
    return new Reader(this.file.size, this.callback, this.delegate.getReader());
  }
}

