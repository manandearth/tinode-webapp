// Single chat message bubble, sent or received.

import React from 'react';
import { FormattedMessage, injectIntl } from 'react-intl';
import { Drafty, Tinode } from 'tinode-sdk';

import { fullFormatter } from '../lib/formatters.js';
import { sanitizeUrl, postIcebreaker, authorsList } from '../lib/utils.js';
/*  handleFormButtonClick(e) {
    e.preventDefault();
    const data = {
      seq: this.props.seq
    };
    data.resp = {};
    if (e.target.dataset.name) {
      data.resp[e.target.dataset.name] = e.target.dataset.val ? e.target.dataset.val :
        e.target.dataset.val === undefined ? 1 : '' + e.target.dataset.val;
    }
    if (e.target.dataset.act == 'url') {
      data.ref = sanitizeUrl(e.target.dataset.ref) || 'about:blank';
    }
    const text = e.target.dataset.title || 'unknown';
    this.props.onFormResponse(e.target.dataset.act, text, data);
  }

  handleContextClick(e) {
    e.preventDefault();
    e.stopPropagation();
    const menuItems = [];
    if (this.props.received == Tinode.MESSAGE_STATUS_FAILED) {
      menuItems.push('menu_item_send_retry');
    }
    if (this.props.userIsWriter &&
        this.props.received > Tinode.MESSAGE_STATUS_FAILED &&
        this.props.received < Tinode.MESSAGE_STATUS_DEL_RANGE) {
      menuItems.push('menu_item_reply');
    }
    menuItems.push('menu_item_forward');

    this.props.showContextMenu({
      seq: this.props.seq,
      content: this.props.content,
      userFrom: this.props.userFrom,
      userName: this.props.userName,
      y: e.pageY,
      x: e.pageX,
      pickReply: this.props.pickReply
    }, menuItems);
  }

  handleProgress(ratio) {
    this.setState({progress: ratio});
  }

  handleCancelUpload() {
    this.props.onCancelUpload(this.props.seq, this.props.uploader);
  }

  handleQuoteClick(e) {
    e.preventDefault();
    e.stopPropagation();
    const replyToSeq = this.props.replyToSeq;
    if (replyToSeq) {
      this.props.onQuoteClick(replyToSeq);
    }
  }
*/

const recipient = window.location.hash.split('#/')[1];
const Icebreaker = props => {
  const { icebreaker, topic } = props;
  
  const handleClickIcebreaker = icebreaker => {
    props.subscribe(topic);
    postIcebreaker({
      data:{
        key: icebreaker.key,
        destination: topic.topic,
      }
      
    }
    );
  };
  
  return (
    <li className="chat-box left-side">
      <div className="">
        <div className="bubble tip">
            <div className="content-meta">
              <div className="message-content" onClick={() => handleClickIcebreaker(icebreaker)}>
                {icebreaker.trans}
              </div>
            </div>
        </div>
        </div>
    </li>
  );
};

const Icebreakers = props => {
  const { tinode, topic, aupairSentMessage, subscribe } = props; 
  const { drupalSettings } = window;
  const { icebreakers, is_family, is_premium } = drupalSettings.tinode;
  const premiumMessageLimit = topic?.seq >= 2 && authorsList(topic).length > 1;
  const notPremiumFamily = is_family && !is_premium && premiumMessageLimit;
  
  const initMessageWasSent = 
        (aupairSentMessage && !is_family);

  const iSentMessage =
        authorsList(topic).includes(tinode._myUID);
  
  const icebreakerInitList = is_family ? icebreakers.initial?.gf_to_ap : icebreakers.initial?.ap_to_gf;
  const icebreakerFollowUpList = is_family ? icebreakers.followup?.gf_to_ap : icebreakers.followup?.ap_to_gf;
  const chatStarted = tinode && topic?.seq > 0;
  const chatList = !topic || aupairSentMessage ?
        [] :
        !chatStarted ?
    icebreakerInitList :
    premiumMessageLimit || iSentMessage ? [] :
    icebreakerFollowUpList;
  return chatList?.map(icebreaker => <Icebreaker subscribe={subscribe} topic={topic} icebreaker={icebreaker}/>);
      };

export default Icebreakers;
