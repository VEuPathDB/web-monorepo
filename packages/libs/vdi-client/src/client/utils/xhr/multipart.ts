import { XHRConfig, XHRMethod } from './config';
import { asyncXHR } from './promise';
import { XhrResponse } from './XhrResponse';

export enum FieldType { JSON, URL, File }

export type MultipartField = {
  readonly fieldName: string;
} & (
  | {
      readonly type: FieldType.JSON;
      readonly content: any;
    }
  | {
      readonly type: FieldType.URL;
      readonly content: string;
    }
  | {
      readonly type: FieldType.File;
      readonly content: Blob;
      readonly fileName?: string;
    }
);

export const jsonField = (name: string, content: any): MultipartField =>
  ({ type: FieldType.JSON, fieldName: name, content });
export const urlField = (name: string, content: string): MultipartField =>
  ({ type: FieldType.URL, fieldName: name, content });
export const fileField = (name: string, content: File): MultipartField =>
  ({ type: FieldType.File, fieldName: name, content });
export const fileArray = (name: string, files: ReadonlyArray<File>) =>
  files.map(it => fileField(name, it));

export interface MultipartConfig extends Omit<XHRConfig, 'method' | 'body'> {
  readonly method?: XHRMethod;

  readonly fields: ReadonlyArray<MultipartField>;
}

export const sendMultipartRequest = (
  config: MultipartConfig
): Promise<XhrResponse> => {
  const formData = new FormData();

  for (const field of config.fields) {
    let content: Blob;
    let fileName: string | undefined;

    switch (field.type) {
      case FieldType.JSON:
        content = new Blob([JSON.stringify(field.content)], {
          type: 'application/json',
        });
        break;
      case FieldType.URL:
        content = new Blob([field.content], { type: 'text/plain' });
        break;
      case FieldType.File:
        content = field.content;
        fileName = field.fileName;
        break;
    }

    formData.append(field.fieldName, content, fileName);
  }

  return asyncXHR({
    url: config.url,
    method: config.method ?? 'POST',
    headers: config.headers,
    body: formData,
    contentType: 'multipart/form-data',
    onProgress: config.onProgress,
  });
};
