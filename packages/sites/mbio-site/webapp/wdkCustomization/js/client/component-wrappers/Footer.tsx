import React from 'react';
import Footer from '@veupathdb/web-common/lib/components/Footer';

export default function SiteFooter() {
  return (
    <Footer
      siteAck={{
        linkTo: 'http://www.vet.upenn.edu/',
        imageLocation: '/a/images/PrivateLogo.png',
      }}
    />
  );
}
