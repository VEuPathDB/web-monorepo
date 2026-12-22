import Banner, { BannerProps } from '@veupathdb/coreui/lib/components/banners/Banner';
import React, { ReactElement } from 'react';
import { Link, useRouteMatch } from 'react-router-dom';

const InfoBanner = (): ReactElement => {
  const { url: baseUrl } = useRouteMatch();

  const bannerConfig: BannerProps = React.useMemo(
    () => ({
      type: 'info',
      message: (
        <>
          Before uploading your dataset, please be sure your <strong>files are formatted </strong> according to the
          instructions listed in the{' '}
          <Link
            to={{ pathname: `${baseUrl}/help` }}
            style={{ fontWeight: 'bold' }}
          >
            "My datasets help"
          </Link>{' '}
          tab.
        </>
      ),
    }),
    [baseUrl],
  );

  return <Banner banner={bannerConfig} />;
};

export default InfoBanner;