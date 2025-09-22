/* This is just a static page to display when easyfind has no results. */
import React from 'react';
import { FormattedMessage } from 'react-intl';

import { APP_NAME } from '../config.js';
import { helpPath } from '../lib/utils.js';

export default function emptyEasyfind(props) {
  const version = APP_NAME + ' ( For AuPAirWorld )';
  const { drupalSettings, location } = window;
  const lang = drupalSettings?.path.currentLanguage;
  const isMobile = window.innerWidth <= 960;

  return (
    <div id="dummy-view" className='bg-theme-primary-100'>
      <div>
        <div className="dashboard__title text-center empty-easyfind">
          {Drupal.t('apw.dashboard.empty.easyfind.headline')}
        </div>
        <div className="apw--image_bg apw--no_easyfind_bg"></div>
        <p className="apw--no_easyfind_text">
          {Drupal.t('apw.dashboard.empty.easyfind.text')}
        </p>
        {isMobile &&
          <qz-button onClick={() => props.onHideMessagesView()} className="mt-3">
            {Drupal.t('apw.dashboard.empty.easyfind.back')}
          </qz-button>
        }
      </div>
    </div>
  );
}
