import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

import HomePage from './Home';

interface RootState {
  globalData: { siteConfig: { displayName?: string } };
}

export default function IndexController() {
  const displayName = useSelector(
    (state: RootState) => state.globalData.siteConfig.displayName
  );

  useEffect(() => {
    document.title = displayName ?? '';
  }, [displayName]);

  return <HomePage />;
}
