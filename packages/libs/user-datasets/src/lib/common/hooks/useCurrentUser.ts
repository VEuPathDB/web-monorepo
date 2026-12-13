import * as Redux from 'react-redux';
import * as Store from '../../store/types';
import * as WDK from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import { Possible } from '../../utils/types';

export const useCurrentUser = (): Possible<WDK.User> =>
  Redux.useSelector((state: Store.StateSlice) => state.globalData.user);
