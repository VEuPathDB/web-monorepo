import React from 'react';
import { FeaturedTools } from '@veupathdb/web-common/lib/components/homepage/FeaturedTools';

import '@veupathdb/web-common/lib/App/Home/HomePage.scss';

export default function HomePage() {
  return (
    <div className="HomePage">
      <div className="Showcase-Section">
        <FeaturedTools />
      </div>
    </div>
  );
}
