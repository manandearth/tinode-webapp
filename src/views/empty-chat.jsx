/* This is just a static page to display when no conversation is selected. */
import React from 'react';
import { FormattedMessage } from 'react-intl';

import { Tinode } from 'tinode-sdk';

import { APP_NAME } from '../config.js';
import { helpPath } from '../lib/utils.js';
import { useNavigate } from "react-router-dom";

export default function EmptyChat() {
  const version = APP_NAME + ' ( For AuPAirWorld )';
  const { drupalSettings, location } = window;
  const lang = drupalSettings?.path.currentLanguage;
  const navigate = useNavigate();
  const link = {
    en: "/my-aupairworld/easyfind",
    de: "/de/mein-aupairworld/easyfind",
    it: "/it/il-mio-aupairworld/easyfind",
    es: "/es/mi-aupairworld/easyfind",
    fr: "/fr/mon-aupairworld/easyfind",
  };
  return (
    <div id="dummy-view" className='bg-theme-primary-100'>
      <div class="text-center">
        <div className="dashboard__title text-center empty-easyfind">
          {Drupal.t('apw.dashboard.empty.chat.headline')}
        </div>
        <div className="apw--image_bg apw--no_message_bg"></div>
        <p
          className="apw--no_message_text"
          dangerouslySetInnerHTML={{ __html: Drupal.t('apw.dashboard.empty.chat.text_one') }}
        ></p>
        <p
          className="apw--no_message_text text-center mx-auto max-w-2xl"
          dangerouslySetInnerHTML={{ __html: Drupal.t('apw.dashboard.empty.chat.text_two') }}
        ></p>
        <qz-button onClick={() => navigate("/easyfind")}>{Drupal.t("apw.dashboard.empty.go_to_easyfind")}</qz-button>
      </div>
    </div>
  );
}
