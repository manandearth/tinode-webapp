// ContactList: component for showing a list of contacts,
// such as a list of group members in a group chat.
import React, {useState, useEffect} from 'react';
import { defineMessages, injectIntl } from 'react-intl';

import { Drafty, Tinode } from 'tinode-sdk';

import Contact from './contact.jsx';
import ContactAction from './contact-action.jsx';

import { makeImageUrl } from '../lib/blob-helpers.js';
import HashNavigation from '../lib/navigation.js';
import { allIcebreakers } from '../lib/utils.js';
import { MESSAGE_PREVIEW_LENGTH } from '../config.js';
import {
  useCsrfTokenAction,
  useDashboardState,
  useProfileInteractionsAdditiveAction,
} from '../../provider.jsx';
import * as api from "../api/api";
import {
  useNavigate,
} from "react-router-dom";

const messages = defineMessages({
  badge_you: {
    id: 'badge_you',
    defaultMessage: 'you',
    description: 'Badge for indicating the current user'
  },
  badge_owner: {
    id: 'badge_owner',
    defaultMessage: 'owner',
    description: 'Badge for indicating the owner'
  },
  you: {
    id: 'you',
    defaultMessage: 'you',
    description: 'you'
  }
});

function ContactList (props) {
  const {
    intl,
    topicSelected,
    contacts,
    filter,
    filterFunc,
    myUserId,
    onAction,
    showMode,
    emptyListMessage,
    noScroll,
    onTopicSelected,
    showContextMenu,
    showOnline,
    showUnread,
    connected,
    tinode,
    tabSelected
  } = props;

    const { formatMessage } = intl;
    const showCheckmark = Array.isArray(topicSelected);
  const [contactNodes, setContactNodes] = useState([]);

  const {drupalSettings} = window;
  const {is_family, is_premium} = drupalSettings.tinode;
  const {callCsrfToken} = useCsrfTokenAction();
  const {callProfileInteractionsAdditive} = useProfileInteractionsAdditiveAction();
  const {state} = useDashboardState();
  const navigate = useNavigate();
  // open first topic if topic is not selected
  useEffect(() => {
    if (!topicSelected && contacts[0]){
      let urlHash;
      if (window.localStorage.lastTopic && contacts && contacts.find(c => c.name === window.localStorage.lastTopic)) {
        urlHash = HashNavigation.setUrlSidePanel(`/${window.location.hash, window.localStorage.lastTopic}`);
      } else {
        urlHash = HashNavigation.setUrlSidePanel(`/${window.location.hash, contacts[0].name}`);
      }
      HashNavigation.navigateTo(urlHash, navigate, true);
    }
  },[contacts]);

  const handleMessage = (msg, topic) => {
    const author = topic || msg.topic;
    const from = msg.from && msg.from.startsWith('usr') ? msg.from : `usr${msg.from}`;
    const fromMe = author && msg.from && author !== from;
    const isIcebreaker = (s) => typeof s == 'string' && (s.startsWith('_gf_') || s.startsWith('_ap_'));
    let message;
    if(typeof msg.content == 'string' && !(is_family && !is_premium) && !isIcebreaker(msg.content)) {
      message = `${fromMe ? formatMessage(messages.you) +': ' : ''}${msg.content}`.substr(0, MESSAGE_PREVIEW_LENGTH);
    } else if
      (isIcebreaker(msg.content))
       {
         message = `${fromMe ? formatMessage(messages.you) +': '  : ''}${
         allIcebreakers.find(ib => ib.key === msg.content).trans.replace(/\s{2,}/g, ' ')
}`.trim().slice(0,45);
       }
    else if(isIcebreaker(msg.content?.txt)) {
      message =  `${fromMe ? formatMessage(messages.you) + ': ' : ''}${
      allIcebreakers.find(ib => ib.key === msg.content.txt).trans.replace(/\s{2,}/g, ' ')
}` .trim().slice(0,45);
     }
    else if
        // not PM family can't see free text
        (is_family && !is_premium) {
          message = "";
        } else if (msg.content?.txt){
          message = `${fromMe ? formatMessage(messages.you) +': ' : ''}${msg.content.txt}`.substr(0, MESSAGE_PREVIEW_LENGTH);
        }
    else {
          message = Drafty.preview(`${fromMe ? formatMessage(messages.you) + ': ': ''}${msg.content}`, MESSAGE_PREVIEW_LENGTH);
    };
    return { message, fromMe }
  };

  useEffect(() =>
    {
      if (contacts && contacts.length > 0) {
      let result = [];
      contacts.map((c) => {
        if (c.action) {
          // Action item
          result = ([...result,
            <ContactAction
              title={c.title} action={c.action} values={c.values}
              key={c.action}
              onAction={onAction}
            />]);
        } else {
          // Normal contact
          const key = showMode ? c.user : (c.topic || c.user);
          // If filter function is provided, filter out the items
          // which don't satisfy the condition.
          if (filterFunc && filter) {
            const filterOn = [key];
            if (c.private && c.private.comment) {
              filterOn.push(('' + c.private.comment).toLowerCase());
            }
            if (c.public && c.public.fn) {
              filterOn.push(('' + c.public.fn).toLowerCase());
            }
            if (!filterFunc(filter, filterOn)) {
              return;
            }
          }

          const isChannel = Tinode.isChannelTopicName(key);
          const selected = showCheckmark ?
            (topicSelected.indexOf(key) > -1) :
            (topicSelected === key);
          const badges = [];
          if (showMode) {
            if (key == myUserId) {
              badges.push({name: formatMessage(messages.badge_you), color: 'green'});
            }
            if (c.acs && c.acs.isOwner()) {
              badges.push({name: formatMessage(messages.badge_owner), color: 'blue'});
            }
          }

          const comment = Array.isArray(c.private) ?
            c.private.join(',') : (c.private ? c.private.comment : null);
          let fromMe;
          let preview;
          let latestMsgDate = c.touched.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
          let forwarded;
          let deliveryStatus;
          if (!showMode && c.latestMessage) {
            let msg;

            if (c.latestMessage() && c.latestMessage().content) {
              msg = c.latestMessage();
            } else if (c._messages.buffer[c._messages.buffer.length - 2]) {
              msg = c._messages.buffer[c._messages.buffer.length - 2];
            }

            if (msg) {
              forwarded = msg.head ? msg.head.forwarded : null;
              deliveryStatus = msg._status || c.msgStatus(msg, true);
              if (msg.content) {
                preview = handleMessage(msg).message;
                fromMe = handleMessage(msg).fromMe;
              }
            }
            else {
              // Last message patch
              if (c.last_message) {
                deliveryStatus = c.msgStatus({...c, seq: c.last_message.seq, from: `usr${c.last_message.from}`}, true);
                preview = handleMessage(c.last_message, c.topic).message;
                fromMe = handleMessage(c.last_message, c.topic).fromMe;
              }
            }
          }

          result = ([...result,
            <Contact
              tinode={tinode}
              topic={c}
              title={c.public ? c.public.fn : null}
              avatar={makeImageUrl(c.public ? c.public.photo : null)}
              comment={comment}
              fromMe={fromMe}
              preview={preview}
              touched={c.touched}
              forwarded={forwarded}
              received={deliveryStatus}
              unread={showUnread ? c.unread : 0}
              now={c.online && connected}
              acs={c.acs}
              showMode={showMode}
              badges={badges}
              showCheckmark={showCheckmark}
              selected={topicSelected}
              showOnline={showOnline && !isChannel}
              isChannel={isChannel}
              showContextMenu={showContextMenu}
              isVerified={c.trusted && c.trusted.verified}
              isStaff={c.trusted && c.trusted.staff}
              isDangerous={c.trusted && c.trusted.danger}
              deleted={c._deleted}
              onSelected={onTopicSelected}
              item={key}
              index={contactNodes.length}
              key={key} />]);
        }

        setContactNodes(result);
        const scrollablePanel = document.querySelector(".scrollable-panel");
        if(!noScroll && scrollablePanel) {scrollablePanel.scrollTop = window.localStorage.getItem("contactsScrollPosition") || 0;}
      });
    }},[topicSelected, contacts]);

  const handleInteractions = (csrfToken, ids) => {
    api.postProfileInteractions(ids, csrfToken || state?.csrfToken)
      .then(res => {
        if (res && res.status === 200) {
          callProfileInteractionsAdditive(res.data);
        } else {
          if (res?.status === 403) {
            // resets the csrf token in local state when error, this requires a refresh but prevents a loop
            callCsrfToken('');
            console.error(res.data);
          }
        }
      });
  };

  const [interactionCallsDone, setInteractionCallsDone] = useState(false);

  const chunkContactIds = (ids) => {
    const chunkSize = 20;
    const result = [];
    for (let i = 0; i < ids.length; i += chunkSize) {
      result.push(ids.slice(i, i + chunkSize));
    }
    return result;
  };

  useEffect(() => {
    if (interactionCallsDone) return;

    if (contactNodes.length > 0) {
      const ids = contactNodes?.map(contact => contact?.props?.topic?.public?.druname);
      const chunkedIds = chunkContactIds(ids);

      if (state?.csrfToken && state.csrfToken !== '') {
        chunkedIds.map((idChunk) => {
          contactNodes.length && handleInteractions(undefined, idChunk);
        });
      } else {
        api.getCsrfToken().then((tokenRes) => {
          if (tokenRes.status === 200 && tokenRes.data) {
            callCsrfToken(tokenRes.data);
            chunkedIds.map((idChunk) => {
              contactNodes.length && handleInteractions(tokenRes.data, idChunk);
            });
          }
        });
      }
      setInteractionCallsDone(true);
    }
  }, [contactNodes]);

    return (
      <>
             <div className={noScroll ? "" : "contact-list-wrapper scrollable-panel"}>
        {contacts?.length === 0 ?
          <div className="center-medium-text"
            dangerouslySetInnerHTML={{__html: emptyListMessage}} />
          :
          null
        }
        {contactNodes.length > 0 ?
          <ul className="contact-box">
            {contactNodes}
          </ul>
          :
          null
        }
      </div>
      </>
    );
  }

export default injectIntl(ContactList);
