import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import  { Context } from '../lib/state-context.js';
const HeaderMenu = (props) => {
  const { chatList, resetContactList, smallScreen, mode } = props;
  const navigate = useNavigate();
  const [hover, setHover] = useState(false);
  const [unread, setUnread] = useState({value: 0, ts: new Date()});

  const {drupalSettings} = window;

    const badge = document.querySelector("#user-dropdown-container > a > qz-badge");
  useEffect(() => {
    const update = chatList?.filter(chat => !chat.private?.arch)
        .filter(chat => chat.unread > 0).filter(chat => {
          const author = chat.topic;
          if(chat.last_message?.from){
          const from = chat.last_message.from.startsWith('usr') ? chat.last_message?.from : `usr${chat.last_message?.from}`;
          const fromMe = author && chat.last_message?.from && author !== from;
          return !fromMe;
          } else {return true};
        });
    if(badge){
      if(update?.length > 0) {
      badge.setAttribute('value', update.length);
      } else {
        badge?.removeAttribute('value');
      }
    }
  },[chatList, badge]);

  useEffect(() => {
    if(badge){
      badge.addEventListener('click', (e) =>{
      e.preventDefault(); 
      if(!window.location.pathname.includes('messages')){
        navigate('/messages');
      } else {
        return;
      }
      });} 
  } ,[badge]);

  const unreadChatList = chatList?.filter(chat => !chat.private?.arch)
        .filter(chat => chat.unread > 0).filter(chat => {
          const author = chat.topic;
          if(chat.from){
          const from = chat.from.startsWith('usr') ? chat.from : `usr${chat.from}`;
          const fromMe = author && chat.from && author !== from;
          return !fromMe;
          }
          if(chat.last_message){ return `usr${chat.last_message.from}` === chat.topic }}
        );
  const messengerRoute = `${window.location.origin}/${drupalSettings.path.currentLanguage}/dashboard/messages`;
  const {unreadState, setUnreadState } = useContext(Context);
  useEffect(() => {
    resetContactList && resetContactList();
  }, []);

 const parsedValue = () => {
    if (unreadState){
      if (typeof unreadState?.value === 'number')
      {return unreadState.value} else {
        return JSON.parse(unreadState).value}
    }
  };

  useEffect(() => {
    const unreadLength = unreadChatList?.length;
    if(unreadLength > 0){
      setUnreadState(unreadLength);
    } else if (mode === 'full') {
      setUnreadState(0);
    }
  },[chatList]);

   return<></>;
};

export default HeaderMenu;
