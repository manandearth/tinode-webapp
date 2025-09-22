import React, { useState, useEffect, useRef } from 'react';
import HashNavigation from '../lib/navigation.js';
import { Drafty } from 'tinode-sdk';
import { makeImageUrl } from '../lib/blob-helpers.js';
import { previewFormatter } from '../lib/formatters.js';
import { allIcebreakers } from '../lib/utils.js';
import { FormattedMessage } from 'react-intl';
import LetterTile from '../widgets/letter-tile.jsx';
import Contact from '../widgets/contact.jsx';
import { DASHBOARD_CONTACTS } from '../config.js';
const DashboardMenu = (props) => {
  const { tinode, chatList, resetContactList, handleTopicSelected } = props;
  const [hover, setHover] = useState(false);
  const [unread, setUnread] = useState(0);
  const {drupalSettings, Drupal} = window;
  const messengerRoute = `${window.location.origin}/${drupalSettings.path.currentLanguage}/dashboard/messages`;
  const easyFindRoute = `${window.location.origin}/${drupalSettings.path.currentLanguage}/dashboard/easyfind`;

  const node = useRef();
  const buttonText = node.current?.parentElement.dataset.button;

  // makes sure latest messages are at the start of the array

  const topChats = chatList
        .filter(chat => !chat.private?.arch)
        .filter(chat => chat.seq > 0).reverse().slice(0, DASHBOARD_CONTACTS);
  const {is_family, is_premium } = drupalSettings.tinode;


const MessageLine = props => {
    const { chat, avatar, tinode, title, item, deleted } = props;
    const test1 = async ()  => {
      return new Promise(resolve => {
        const response = chat.getMessagesPage();
        resolve(response);
      });
    };
    async function loadMessages()  {
      const getParams = chat.startMetaQuery().withLaterDesc().withSub();
      getParams.withEarlierData(1);
      try{
        await chat.subscribe(getParams.build());
      } catch(e){
        console.warn('trying websocket again..');}
      finally {
        return;
      };
      // await c.getMeta({ what: "desc" })
    }
     loadMessages();

    const message = chat._messages.buffer[chat._messages.buffer.length -1];
    /*
      WE SUPPORT 2 TYPES OF MESSAGE CONTENT:
      message: {content: "foo"}
      message: {content: {txt: "foo"}}
     */
    const [preview, setPreview] = React.useState('');
    useEffect(() => {
      const text =
            message?.content?.txt?.startsWith('_gf_') || message?.content?.txt?.startsWith('_ap_') ?
            allIcebreakers.find(ib => ib.key === message.content.txt).trans.replace(/\s{2,}/g, ' ').trim().slice(0,50) :
            is_family && !is_premium ?
            ""
            :
            message?.content && typeof message?.content === 'string' ?
            message?.content.replace(/\s{2,}/g, ' ').trim().slice(0,50) :
            message?.content?.txt?.replace(/\s{2,}/g, ' ').trim().slice(0,50);
      setPreview(text);

    },[message]);

    const handleClickChat = () =>
          window.location.replace(`${messengerRoute}/conversation/${chat.public.druname}`);
    const msg = chat.latestMessage(true);

    return (
      <div className="empty-panel grid-x my-6 cursor-pointer" role="button" onClick={handleClickChat}>
          <Contact
            tinode={tinode}
            title={chat.public ? chat.public.fn : null}
            avatar={makeImageUrl(chat.public ? chat.public.photo : null)}
            comment={preview}
            unread={chat.unread}
            received={msg && msg._status}
            preview={preview}
            touched={chat.touched}
            item={chat.name}
            key={chat.name}
            fromDashboard={true}
          />
      </div>);
  };

  const [ready, setReady] = useState(false)
  useEffect(() => {
    resetContactList();
    setTimeout(setReady(true), 500);
  }, []);


  return <>
  {topChats.length > 0 && ready ?
   (
     <h4>
       <a className="no-print"
          href={messengerRoute}
          title="Messenger">
         <i className="apw-icon-message-on icon-xs mr-3 valign-m"></i>
       </a>

                {is_family ?
                 Drupal.t('apw.dashboard.panel.messenger.headline.hf')
                 :
                 Drupal.t('apw.dashboard.panel.messenger.headline.ap')}

     </h4>
   )
   :
   (<h4 className="pb3">
      <i className="apw-icon-message-on icon-xs mr-3 valign-m"></i>
{is_family ? Drupal.t('apw.messenger.overview.dashboard_panel.empty.headline.hf') : Drupal.t('apw.messenger.overview.dashboard_panel.empty.headline.ap')}
    </h4>)
  }
           {topChats.length > 0 && ready ?
            (<div className="text-center" ref={ node }>
               <div className="contact-box">
                 {topChats.map(chat =>
                   <MessageLine
                     chat={chat}
                     avatar={makeImageUrl(chat.public ? chat.public.photo : null)}
                     tinode={tinode}
                     title={chat.public ? chat.public.fn : null}
                     deleted={chat.deleted}
                   />
                   )}
               </div>
               <a className='button' href={messengerRoute}>{buttonText}</a>
             </div>)
            :
            (<div className="text-center" ref={ node }>
               <img className="px-14 pt-4" src="/themes/custom/aupairworld/images/conversations-placeholder-300.png" title="" />
             {is_family ?
             <>
                <p dangerouslySetInnerHTML={{ __html: Drupal.t('apw.messenger.overview.dashboard_panel.empty.text.hf')}}>
                </p>
                <a className='button' href={easyFindRoute}>{Drupal.t('apw.messenger.overview.dashboard_panel.empty.button.primary.hf')}</a>
              </>
              :
              <>
                <p dangerouslySetInnerHTML={{ __html: Drupal.t('apw.messenger.overview.dashboard_panel.empty.text.ap')}} >
                </p>
                <a className='button' href={easyFindRoute}>{Drupal.t('apw.messenger.overview.dashboard_panel.empty.button.primary.ap')}</a>
              </>
                 }
             </div>)
           }


         </>;
  };

export default DashboardMenu;
