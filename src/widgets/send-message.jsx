// Send message form.
import React from 'react';
import { defineMessages, injectIntl } from 'react-intl';
import { Drafty } from 'tinode-sdk';

import AudioRecorder from './audio-recorder.jsx';

import { KEYPRESS_DELAY } from '../config.js';
import { filePasted } from '../lib/blob-helpers.js';
import { replyFormatter } from '../lib/formatters.js';
import { postMessageSent } from '../lib/utils.js';
const messages = defineMessages({
  messaging_disabled: {
    id: 'messaging_disabled_prompt',
    defaultMessage: 'Please upgrade your account',
    description: 'Prompt in SendMessage in read-only topic'
  },
  type_new_message: {
    id: 'new_message_prompt',
    defaultMessage: 'New message',
    description: 'Prompt in send message field'
  },
  add_image_caption: {
    id: 'image_caption_prompt',
    defaultMessage: 'Image caption',
    description: 'Prompt in SendMessage for attached image'
  },
  file_attachment_too_large: {
    id: 'file_attachment_too_large',
    defaultMessage: 'The file size {size} exceeds the {limit} limit.',
    description: 'Error message when attachment is too large'
  },
  cannot_initiate_upload: {
    id: 'cannot_initiate_file_upload',
    defaultMessage: 'Cannot initiate file upload.',
    description: 'Generic error messagewhen attachment fails'
  },
});

class SendMessage extends React.PureComponent {
  constructor(props) {
    super(props);

    this.state = {
      quote: null,
      message: '',
      audioRec: false,
      audioAvailable: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
      // Make initial keypress time as if it happened 5001 milliseconds in the past.
      keypressTimestamp: new Date().getTime() - KEYPRESS_DELAY - 1,
      myUID: window.drupalSettings.tinode.id,
      topicName: window.location.hash?.split('/')[1],
    };

    this.handlePasteEvent = this.handlePasteEvent.bind(this);
    this.handleAttachImage = this.handleAttachImage.bind(this);
    this.handleAttachFile = this.handleAttachFile.bind(this);
    this.handleAttachAudio = this.handleAttachAudio.bind(this);
    this.handleSend = this.handleSend.bind(this);
    this.handleKeyPress = this.handleKeyPress.bind(this);
    this.handleMessageTyping = this.handleMessageTyping.bind(this);

    this.handleQuoteClick = this.handleQuoteClick.bind(this);

    this.formatReply = this.formatReply.bind(this);
  }

  componentDidMount() {
    if (this.messageEditArea) {
      this.messageEditArea.addEventListener('paste', this.handlePasteEvent, false);
    }

    this.setState({quote: this.formatReply()});
  }

  componentWillUnmount() {
    if (this.messageEditArea) {
      this.messageEditArea.removeEventListener('paste', this.handlePasteEvent, false);
    }
  }

  componentDidUpdate(prevProps) {
    if (this.messageEditArea && !window.matchMedia("(max-width: 767px)").matches) {
      this.messageEditArea.focus();
    }

    if (prevProps.topicName != this.props.topicName) {
      this.setState({message: '', audioRec: false, quote: null});
    }
    if (prevProps.reply != this.props.reply) {
      this.setState({quote: this.formatReply()});
    }
  }

  formatReply() {
    return this.props.reply ?
      Drafty.format(this.props.reply.content, replyFormatter, {
        formatMessage: this.props.intl.formatMessage.bind(this.props.intl),
        authorizeURL: this.props.tinode.authorizeURL.bind(this.props.tinode)
      }) : null;
  }

  handlePasteEvent(e) {
    if (this.props.disabled) {
      return;
    }
    // FIXME: handle large files too.
    if (filePasted(e,
      file => { this.props.onAttachImage(file); },
      file => { this.props.onAttachFile(file); },
      this.props.onError)) {

      // If a file was pasted, don't paste base64 data into input field.
      e.preventDefault();
    }
  }

  handleAttachImage(e) {
    if (e.target.files && e.target.files.length > 0) {
      this.props.onAttachImage(e.target.files[0]);
    }
    // Clear the value so the same file can be uploaded again.
    e.target.value = '';
  }

  handleAttachFile(e) {
    if (e.target.files && e.target.files.length > 0) {
      this.props.onAttachFile(e.target.files[0]);
    }
    // Clear the value so the same file can be uploaded again.
    e.target.value = '';
  }

  handleAttachAudio(url, preview, duration) {
    this.setState({audioRec: false});
    this.props.onAttachAudio(url, preview, duration);
  }

  handleSend(e) {
    e.preventDefault();
    const message = this.state.message.trim();
    if (typeof message === 'string' && message !== '') {
      postMessageSent({p: this.props.topicName || this.state.topicName , a: this.props.tinode._myUID || this.state.myUID});
    }
    if (message || this.props.acceptBlank || this.props.noInput) {
      this.props.onSendMessage(message);
      this.setState({message: ''}, () => {
        this.messageEditArea.style.height = 0;
      });
    }
  }

  /* Send on Enter + Shift key */
  handleKeyPress(e) {
    if (this.state.audioRec) {
      // Ignore key presses while audio is being recorded.
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    // Remove this if you don't want Enter + Shift to trigger send
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();

        this.handleSend(e);
      }
    }
  }

  handleMessageTyping(e) {
    this.handleMessageEditAreaResize(this.messageEditArea);
    const newState = {message: e.target.value};
    if (this.props.onKeyPress) {
      const now = new Date().getTime();
      if (now - this.state.keypressTimestamp > KEYPRESS_DELAY) {
        this.props.onKeyPress();
        newState.keypressTimestamp = now;
      }
    }
    this.setState(newState);
  }

  // expand height of textarea according to content
  handleMessageEditAreaResize(textarea) {
    const message = this.state.message.trim();
    
    // check if text area includes a line break or has more than one line AND it has not been manually altered by user
    if (textarea.style.width === '') {
      if (message.includes('\n') || textarea.scrollHeight - 4 > textarea.clientHeight) {
        textarea.style.height = 'auto';
        textarea.style.height = (textarea.scrollHeight) + 'px';
      }
    }
  }

  handleQuoteClick(e) {
    e.preventDefault();
    e.stopPropagation();
    if (this.props.reply && this.props.onQuoteClick) {
      const replyToSeq = this.props.reply.seq;
      this.props.onQuoteClick(replyToSeq);
    }
  }

  render() {
    const { formatMessage } = this.props.intl;
    const prompt = this.props.disabled ?
      formatMessage(messages.messaging_disabled) :
      (this.props.messagePrompt ?
        formatMessage(messages[this.props.messagePrompt]) :
        formatMessage(messages.type_new_message));

    const quote = this.state.quote ?
      (<div id="reply-quote-preview">
        <div className="cancel">
          <a href="#" onClick={(e) => {e.preventDefault(); this.props.onCancelReply();}}><i className="material-icons gray">close</i></a>
        </div>
        {this.state.quote}
      </div>) : null;
    const audioEnabled = this.state.audioAvailable && this.props.onAttachAudio;
    const notPremiumFamily = window.drupalSettings.tinode.is_family && !window.drupalSettings.tinode.is_premium;
    
    // Selected restrict not selected
    const selectedProfileId = this.props.tinode.getTopic(this.props.topic)?.public?.druname;
    const selectedArray = window.localStorage.appState && JSON.parse(window.localStorage.appState).selected;
    const isSelected = window.localStorage.appState && JSON.parse(window.localStorage.appState).ownProfile?.selected;
    const inSelectedArray = (id) => selectedArray.find(item => item.profile === String(id));
    
    return (
      <>
        {!this.props.noInput ? quote : null}
        <div id="send-message-panel">
              {this.props.onAttachFile && !this.state.audioRec ?
                <>
                  <a href="#" onClick={(e) => {
                    e.preventDefault();
                    if (notPremiumFamily  || (isSelected && !inSelectedArray(selectedProfileId))) {
                      return;
                    } else {
                      this.attachImage.click();}}
                    }
                     title="Add image"
                     className='message-icon message-icon--image'
                  >
               <i className={`${notPremiumFamily || (isSelected && !inSelectedArray(selectedProfileId)) ? 'disabled' : ''}`}></i>
                  </a>
                  <a href="#" onClick={(e) => {
                    e.preventDefault();
                    if (notPremiumFamily  || (isSelected && !inSelectedArray(selectedProfileId))) {
                      return;
                    } else {
                      this.attachFile.click();}}
                    }
                    title="Attach file"
                    className='message-icon message-icon--attach'
                  >
               <i className={`${notPremiumFamily || (isSelected && !inSelectedArray(selectedProfileId)) ? 'disabled' : ''}`}></i>
                  </a>
                </>
                :
                null}
              {this.props.noInput ?
                (quote || <div className="hr thin" />) :
                (this.state.audioRec ?
                 <AudioRecorder
                   enabled={!notPremiumFamily  || (isSelected && inSelectedArray(selectedProfileId))}
                   onDeleted={_ => this.setState({audioRec: false})}
                   onFinished={this.handleAttachAudio}/> :
                 notPremiumFamily  || (isSelected && !inSelectedArray(selectedProfileId)) ?
                 <textarea disabled id="sendMessage" /> :
                 <textarea id="sendMessage" placeholder={prompt}
                    value={this.state.message} onChange={this.handleMessageTyping}
                    onKeyPress={this.handleKeyPress}
                    ref={(ref) => {this.messageEditArea = ref;}}
                  />
                )}
              {this.state.message || !audioEnabled ?
                <a href="#" onClick={this.handleSend} title="Send" className='message-icon message-icon--send'>
                  <i></i>
                </a> :
               // TODO: ISSUE 896 - audio on SAFARI, therefore this is commented out
               /*
          !this.state.audioRec ?
               <a href="#" onClick={e => {
                 e.preventDefault();
                 if(notPremiumFamily){
                   return;
                 } else {
                   this.setState({audioRec: true})}}}
                  title="Voice">
               <i className={`material-icons ${notPremiumFamily ? 'disabled' : ''}`}>mic</i>
                  </a> :
                 */
                  null
              }
              <input type="file" ref={(ref) => {this.attachFile = ref;}}
                onChange={this.handleAttachFile} style={{display: 'none'}} />
              <input type="file" ref={(ref) => {this.attachImage = ref;}} accept="image/*"
                onChange={this.handleAttachImage} style={{display: 'none'}} />
              {/*
            </>
             :
            <div id="writing-disabled">{prompt}</div>
          }
                */}
        </div>
      </>
    );
  }
};

export default injectIntl(SendMessage);
