/* ContactsView holds all contacts-related stuff */
import React from 'react';
import { FormattedMessage, defineMessages } from 'react-intl';

import ContactList from '../widgets/contact-list.jsx';

import { updateFavicon } from '../lib/utils.js';

export default class ContactsView extends React.Component {
  constructor(props) {
    super(props);

    this.handleAction = this.handleAction.bind(this);

    this.state = ContactsView.deriveStateFromProps(props);
  }

  static deriveStateFromProps(props) {
    const contacts = [];
    let unreadThreads = 0;
    let archivedCount = 0;
    props.chatList.map((c) => {

      const blocked = c.acs && !c.acs.isJoiner();
      const emptyChat = !window.location.href.includes(c.name) && !c.seq;
      const newestChat = localStorage.getItem('newestChat');
      // Show only blocked contacts only when props.blocked == true.
      if (blocked && props.blocked) {
        contacts.push(c);
      }
      if (blocked || props.blocked) {
        return;
      }
      if (c.private && c.private.arch) {
        if (props.archive) {
          contacts.push(c);
        } else {
          archivedCount ++;
        }

      } else if (!props.archive && (!emptyChat || c.topic === newestChat) ) {
        if(window.location.hash.includes(c.topic) && !c.seq)
        { window.localStorage.setItem('newestChat', c.name);}
        contacts.push(c);
        unreadThreads += c.unread > 0 ? 1 : 0;
      }
    });

    contacts.sort((a, b) => {
      return (b.touched || 0) - (a.touched || 0);
    });

    return {
      fullContactList: contacts,
      contactList: contacts,
      unreadThreads: unreadThreads
    };
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevProps.chatList != this.props.chatList ||
        prevProps.archive != this.props.archive ||
        prevProps.blocked != this.props.blocked ||
        prevProps.tabSelected != this.props.tabSelected ||
          prevProps.pinned != this.props.pinned) {
      const newState = ContactsView.deriveStateFromProps(this.props);
      const pinnedContactList = this.state.contactList.filter(c =>
        this.props.pinned?.includes(c.name));
      this.setState({...newState, pinnedContactList: pinnedContactList});
      if (newState.unreadThreads != prevState.unreadThreads) {
        updateFavicon(newState.unreadThreads);
      }
    }
  }

  componentWillUnmount() {
        { window.localStorage.setItem('newestChat', '');}
  }

  handleAction(action_ignored) {
    this.props.onShowArchive();
  }

  render() {
     const isPinnedTab = this.props.tabSelected === 'pinned';
  const contacts = isPinnedTab
    ? this.state.pinnedContactList
    : this.state.contactList;

  const emptyListMessage =
    contacts.length === 0
      ? (isPinnedTab
          ? Drupal.t("apw.messenger.nopinnedchats")
          : Drupal.t("apw.messenger.noactivechats"))
      : '';

    return (
    <ContactList
      tinode={this.props.tinode}
      tabSelected={this.props.tabSelected}
      connected={this.props.connected}
      contacts={this.props.tabSelected === 'pinned' ? this.state.pinnedContactList : this.state.contactList}
      emptyListMessage={emptyListMessage}
      topicSelected={this.props.topicSelected}
      myUserId={this.props.myUserId}
      showOnline={true}
      showUnread={true}
      onTopicSelected={this.props.onTopicSelected}
      showContextMenu={this.props.showContextMenu}
      onAction={this.handleAction} />
    );
  }
};
