import * as Redux from 'react-redux';
import * as Store from '../StoreModules/types';
import * as WDK from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import { Possible } from '../util';

export const useCurrentUser = (): Possible<WDK.User> =>
  Redux.useSelector((state: Store.StateSlice) => state.globalData.user);
