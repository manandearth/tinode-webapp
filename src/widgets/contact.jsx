// A single topic or user.
import React from 'react';
import { FormattedMessage, injectIntl } from 'react-intl';

import ContactBadges from './contact-badges.jsx';
import LetterTile from './letter-tile.jsx';
import UnreadBadge from './unread-badge.jsx';

import { Drafty } from 'tinode-sdk';

import { previewFormatter } from '../lib/formatters.js';
import { deliveryMarker } from '../lib/utils.js';

function Contact(props) {

  
  function handleClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (props.onSelected) {
      // Index props.index is used by GroupManager.
      props.onSelected(props.item, props.index);
    }
  }

  function handleContextClick(e) {
    e.preventDefault();
    e.stopPropagation();
    props.showContextMenu({ topicName: props.item, y: e.pageY, x: e.pageX });
  }

  let title = props.title;
// Handle no topic
  React.useEffect(() => {
    try { if(!title)
      throw Object.assign(new Error(
        `unnamed topic in the contact component`,
        {data: {
          user: window.drupalSettings.user.uid,
          topic: title
        }
        }
      ));
        } catch (e) {
          console.error(e);
        }; 
  },[]);
  
 
    if (!title) {
      title = <i><FormattedMessage id="unnamed_topic" defaultMessage="Unnamed"
        description="Title shown when the topic has no name" /></i>;
    } else if (title.length > 30) {
      // FIXME: this is probably wrong for RTL languages.
      title = title.substring(0, 28) + '…';
    }
    const online = props.now ? 'online' : 'offline';
    const avatar = props.avatar ? props.avatar : true;
    const badges = props.badges ? props.badges.slice() : [];
    const icon_badges = [];
    if (props.isVerified) {
      icon_badges.push({icon: 'verified', color: 'verified-color'});
    }
    if (props.isStaff) {
      icon_badges.push({icon: 'staff', color: 'staff-color'});
    }
    if (props.isDangerous) {
      icon_badges.push({icon: 'dangerous', color: 'danger-color'});
    }
    if (props.acs) {
      if (props.showMode) {
        badges.push({name: props.acs.getMode(), key: 'mode'});
      }
      if (props.acs.isMuted()) {
        icon_badges.push({icon: 'muted'});
      }
      if (!props.acs.isJoiner()) {
        icon_badges.push({icon: 'banned'});
      }
    }

    // The props.preview contains alreay shortened Drafty or string.
    let preview;
    if (typeof props.preview == 'string') {
      preview = props.preview;
    } else if (typeof props.preview == 'object') {
      preview = <>{Drupal.t('apw.dashboard.profile.messenger_file')}</>
    } else if (Drafty.isValid(props.preview)) {
      preview = React.createElement(React.Fragment, null, Drafty.format(props.preview, previewFormatter,
        {formatMessage: props.intl.formatMessage}));
    } else if (props.preview) {
      preview =
        <><i className="material-icons gray">warning_amber</i> <i className="gray">
          <FormattedMessage id="invalid_content"
            defaultMessage="invalid content" description="Shown when the message is unreadable" /></i>
        </>;
    }
    const icon = props.received && deliveryMarker(props.received);
    const marker = icon ? <i className={'material-icons small space-right' +
      (icon.color ? ' ' + icon.color : '')}>{icon.name}</i> : null;
    const titleClass = 'contact-title' + (props.deleted ? ' deleted' : '');

    // displays date
  const today = new Date();
  let latestMsgDate;

    // if message has been sent today, display time
    // if message has been sent before, display date
    if(props.touched.toLocaleDateString() === today.toLocaleDateString()) {
      latestMsgDate = props.touched.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    } else {
      latestMsgDate = props.touched.toLocaleDateString()
    }
    
    return (
      <li 
        className={`${!props.showCheckmark && props.selected === props.item ? 'selected' : ''}${props.unread > 0 && !props.fromMe ? 'has-unread' : ''}`} 
        onClick={props.fromDashboard ? null : handleClick}>
        <div className="avatar-box">
          <LetterTile
            tinode={props.tinode}
            avatar={avatar}
            title={props.title}
            topic={props.item}
            deleted={props.deleted} />
          {props.deleted ? <i className="deleted material-icons">cancel</i> :
            props.showOnline ? <span className={online} /> :
            (props.showCheckmark && props.selected) ?
            <i className="checkmark material-icons">check_circle</i>
            : null}
        </div>
        <div className="text-box">
          <div className='contact-info'>
            <span className={titleClass}>{title}</span>

            {props.isChannel ? <img src="/img/channel.png" className="channel" alt="channel" /> : null}
            <ContactBadges badges={icon_badges} />
            
            {props.showMode ?
              <span><ContactBadges badges={badges} /></span> :
            props.small ? null : <div className="contact-comment">{
              /* Here is where the marker ticks will go (currently disabled)
                Just pass them as: {marker}
              */
            }<span>{preview || props.comment || '\u00A0'}</span>
              </div>}
          </div>
          <div className="contact-date flex flex-col gap-2">
            <span>{latestMsgDate}</span>
            <div className="flex items-center gap-1 min-h-5">
              <UnreadBadge count={props.unread} />
              {props.showContextMenu ?
                <span className="menuTrigger">
                  <a href="#" onClick={handleContextClick}>
                    <i className="material-icons">expand_more</i>
                  </a>
                </span> : null}
            </div>
          </div>
        </div>
      </li>
    );
};

export default injectIntl(Contact);
