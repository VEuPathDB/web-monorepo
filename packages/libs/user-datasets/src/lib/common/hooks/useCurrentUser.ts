import * as WDK from '@veupathdb/wdk-client/lib/Utils/WdkUser';
import * as Redux from 'react-redux';
import { Possible } from 'ud-utils/types';
import * as Store from '../../store/types';

export const useCurrentUser = (): Possible<WDK.User> =>
  Redux.useSelector((state: Store.StateSlice) => state.globalData.user);
