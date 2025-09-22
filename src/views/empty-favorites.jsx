/* This is just a static page to display when user has no favorites. */
import React from 'react';
import { FormattedMessage } from 'react-intl';
import { useNavigate } from "react-router-dom";

import { APP_NAME } from '../config.js';
import { helpPath } from '../lib/utils.js';

export default function emptyFavorites() {
  const version = APP_NAME + ' ( For AuPAirWorld )';
  const { drupalSettings, location } = window;
  const lang = drupalSettings?.path.currentLanguage;
  const navigate = useNavigate();

  return (
    <div id="dummy-view" className='dummy-view--favorites bg-theme-primary-100'>
      <div>
        <div className="dashboard__title text-center empty-easyfind">
          {Drupal.t('apw.dashboard.empty.favorites.headline')}
        </div>
        <div className="apw--image_bg apw--no_favorites_bg"></div>
        <p className="apw--no_favorites_text">
          {Drupal.t('apw.dashboard.empty.favorites.text')}
        </p>
        <div className='text-center'>
          <qz-button 
            onClick={() => navigate("/easyfind")}>
            {Drupal.t("apw.dashboard.empty.go_to_easyfind")}
          </qz-button>
        </div>
      </div>
    </div>
  );
}
