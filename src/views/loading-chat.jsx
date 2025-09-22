/* This is just a static page to display when no conversation is selected. */
import React from 'react';
import { FormattedMessage } from 'react-intl';

import { Tinode } from 'tinode-sdk';

import { APP_NAME } from '../config.js';
import { helpPath } from '../lib/utils.js';

export default function LoadingChat () {
  const version = APP_NAME + ' ( For AuPAirWorld )';
  const { drupalSettings, location } = window;
  const lang = drupalSettings?.path.currentLanguage;

 
  return (
      <div id="dummy-view" className='bg-theme-primary-100'>
        <div>
            <div className="apw--image_bg apw--no_message_bg"></div>
          <h2 className="text-center">
            <FormattedMessage
              id="loading_headline"
            />
          </h2>
 <p className="apw--loading_message_text text-center">
         <FormattedMessage
        id="loading_line_one"
        defaultMessage="If loading does not finish, this means no connection could be established between your account and our server."/>
</p>
          <p className="apw--loading_message_text text-center">
         <FormattedMessage
        id="loading_line_two"
        defaultMessage="This could be the result of problems with your internet connection or be caused by your use of a VPN, Ad Blocker or particular firewall settings. Please check your connections and try again."/>
          </p>
<p className="apw--loading_message_text text-center">
         <FormattedMessage
        id="loading_line_three"
        defaultMessage="You can find more info in the <a>Help Center</a>"
              values={
          {
            a: (...chunks) => <a href={`${location.origin}${helpPath[lang] || helpPath['en']}`}>{chunks}</a>,
          }
              }/>
</p>
          
        </div>
      </div>
    );
  }
