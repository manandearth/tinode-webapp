/* This is just a static page to display when user has no favorites. */
import React from 'react';
import { FormattedMessage } from 'react-intl';
import { useNavigate } from "react-router-dom";

import { APP_NAME } from '../config.js';
import { helpPath } from '../lib/utils.js';

export default function emptySelected() {
  const version = APP_NAME + ' ( For AuPAirWorld )';
  const { drupalSettings, location } = window;
  const lang = drupalSettings?.path.currentLanguage;
  const navigate = useNavigate();
  const isFamily = drupalSettings?.tinode.is_family;

  return (
    <div id="dummy-view" className='dummy-view--empty-selected'>
      {isFamily ?
       <div>
         {/* FAMILY */}
         <div className="dashboard__title-empty text-center">
           {Drupal.t('apw.dashboard.empty.selected.family.headline')}
         </div>
         <div className="apw--image_bg apw--no_favorites_bg"></div>
         <p className="apw--no_favorites_text">
           {Drupal.t('apw.dashboard.empty.selected.family.text')}
         </p>
       </div>
       :
       <div>
         {/* AUPAIR */}
         <div className="dashboard__title-empty text-center">
           {Drupal.t('apw.dashboard.empty.selected.aupair.headline')}
         </div>
         <div className="apw--image_bg apw--no_favorites_bg"></div>
         <p className="apw--no_favorites_text">
           {Drupal.t('apw.dashboard.empty.selected.aupair.text')}
         </p>
       </div>
      }
    </div>
  );
}
