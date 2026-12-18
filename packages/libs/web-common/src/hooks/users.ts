import { RootState } from '@veupathdb/wdk-client/lib/Core/State/Types';
import { isEqual } from 'lodash';
import { useSelector } from 'react-redux';

export const useCurrentUser = () => useSelector(
  ({ globalData: { user } }: RootState) => user,
  isEqual,
);