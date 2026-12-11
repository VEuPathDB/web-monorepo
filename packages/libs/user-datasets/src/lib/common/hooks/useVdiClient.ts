import { newVdiClient, VdiClient } from '@veupathdb/vdi-client';
import { Seq } from '@veupathdb/wdk-client/lib/Utils/IterableUtils';
import { User } from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import { useEffect, useState } from 'react';
import { useCurrentUser } from '../../Hooks/global-state';
import { Possible, requireValue } from '../../utils';
import { vdiServiceUrl } from '../../window-context';

export const useVdiClient = (): Possible<VdiClient> => {
  const [client, setClient] = useState<VdiClient>();
  const user = useCurrentUser();

  useEffect(() => {
    if (client || !user) return;

    setClient(newVdiClient(vdiServiceUrl, getAuthToken(user)));
  }, [user, client, setClient]);

  return client;
};

const getAuthToken = (user: User): string => {
  const cookies = Seq.from(document.cookie.split('; '))
    .map((it) => it.split('=', 2))
    .filter((it) => it.length === 2 && it[0] === 'Authorization')
    .reduce((a, [k, v]) => {
      a[k] = v;
      return a;
    }, {} as Record<string, string>);

  if ('Authorization' in cookies) {
    return cookies.Authorization;
  }

  if (user.isGuest) {
    return String(user.id);
  }

  return requireValue(cookies['wdk_check_auth']);
};
