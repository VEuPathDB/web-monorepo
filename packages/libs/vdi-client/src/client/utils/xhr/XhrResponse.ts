export class XhrResponse {
  readonly responseCode: number;
  readonly headers: Map<string, string>;
  private readonly responseBody: any;
  private readonly responseType: XMLHttpRequestResponseType;

  constructor(xhr: XMLHttpRequest) {
    const headers = this.headers = new Map();

    xhr.getAllResponseHeaders()
      .split('\r\n')
      .map((v) => v.split(':', 2))
      .forEach((v) => headers.set(v[0], v.length < 2 ? '' : v[1]));

    this.responseCode = xhr.status;
    this.responseType = xhr.responseType;
    this.responseBody = xhr.response;
  }

  get isErrorResponse(): boolean {
    return this.responseCode > 399;
  }

  get contentType(): string | undefined {
    return this.headers.get('Content-Type');
  }

  async resolveBody(): Promise<any> {
    let bodyText: string | undefined = undefined;

    switch (this.responseType) {
      case 'blob':
        bodyText = new TextDecoder('utf-8')
          .decode(await (this.responseBody as Blob).arrayBuffer());
        break;

      case 'arraybuffer':
        bodyText = new TextDecoder('utf-8')
          .decode(this.responseBody as ArrayBuffer);
        break;

      case 'document':
      case 'json':
        return this.responseBody;

      case 'text':
        bodyText = this.responseBody as string | undefined;
    }

    if (bodyText == null)
      return undefined;

    try {
      return JSON.parse(bodyText);
    } catch (_: unknown) {
      return bodyText;
    }
  }
}
