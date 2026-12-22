import { User } from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import { ApiRequest } from './FetchClient';

/** Helper to create a request with a JSON body. */
export function createJsonRequest<T>(init: ApiRequest<T>): ApiRequest<T> {
  return {
    ...init,
    body: JSON.stringify(init.body),
    headers: {
      ...init.headers,
      'Content-Type': 'application/json',
    },
  };
}

/** Helper to create a request with a plain text body. */
export function createPlainTextRequest<T>(init: ApiRequest<T>): ApiRequest<T> {
  return {
    ...init,
    headers: {
      ...init.headers,
      'Content-Type': 'text/plain',
    },
  };
}

export interface AuthorizationToken {
  type: 'wdk' | 'bearer';
  value: string;
}

export const findAuthorizationToken = (user: User): AuthorizationToken => {
  const cookies = Object.fromEntries(
    document.cookie
      .split('; ')
      .map((entry) => entry.split(/=(.*)/).slice(0, 2))
  );

  if ('Authorization' in cookies) {
    return {
      type: 'bearer',
      value: cookies.Authorization,
    };
  }

  const authKeyValue = user.isGuest
    ? String(user.id)
    : cookies.wdk_check_auth;
  if (authKeyValue == null) {
    throw new Error(
      `Tried to retrieve a non-existent WDK auth key for user ${user.id}`
    );
  }
  return {
    type: 'wdk',
    value: authKeyValue,
  };
};
