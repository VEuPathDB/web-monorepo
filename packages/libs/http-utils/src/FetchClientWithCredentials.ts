import { memoize, once } from 'lodash';
import { WdkService } from '@veupathdb/wdk-client/lib/Core';
import { User } from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import { ApiRequest, FetchApiOptions, FetchClient } from './FetchClient';
import { AuthorizationToken, findAuthorizationToken } from './helpers';

interface Constructor<M> {
  new (...args: any[]): M;
}

const getMemoizedInstance = memoize(function getInstance<
  T extends FetchClientWithCredentials
>(ctor: Constructor<T>, baseUrl: string, wdkService: WdkService) {
  return new ctor({ baseUrl }, wdkService);
});

export class FetchClientWithCredentials extends FetchClient {
  public static getClient<T extends FetchClientWithCredentials>(
    this: Constructor<T>,
    baseUrl: string,
    wdkService: WdkService
  ) {
    return getMemoizedInstance(this, baseUrl, wdkService);
  }

  protected readonly getUser = once(() => this.wdkService.getCurrentUser());

  private readonly findAuthorizationToken = once(
    async () => findAuthorizationToken(await this.getUser())
  );

  protected async findAuthorizationHeaders(): Promise<Record<string, string>> {
    const authKey = await this.findAuthorizationToken();
    return authKey.type === 'bearer'
      ? {
          Authorization: 'Bearer ' + authKey.value,
        }
      : {
          'Auth-Key': authKey.value,
        };
  }

  protected async findAuthorizationQueryParams(): Promise<URLSearchParams> {
    const authKey = await this.findAuthorizationToken();
    return new URLSearchParams(
      authKey.type === 'bearer'
        ? `access_token=${authKey.value}`
        : `Auth-Key=${authKey.value}`
    );
  }

  constructor(
    options: FetchApiOptions,
    protected readonly wdkService: WdkService
  ) {
    super(options);
  }

  protected async fetch<T>(apiRequest: ApiRequest<T>): Promise<T> {
    const apiRequestWithAuth: ApiRequest<T> = {
      ...apiRequest,
      headers: {
        ...(apiRequest.headers ?? {}),
        ...(await this.findAuthorizationHeaders()),
      },
    };

    return super.fetch(apiRequestWithAuth);
  }

  protected async fetchWithUser<T>(
    callback: (user: User) => ApiRequest<T>
  ): Promise<T> {
    return this.fetch(callback(await this.getUser()));
  }
}
