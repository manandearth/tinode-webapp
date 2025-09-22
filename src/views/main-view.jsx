import React, {useState, useEffect, Suspense} from 'react';
import {IconButton } from 'rsuite';
import {useNavigate, useLocation} from "react-router-dom";
import * as api from '../api/api.js';
import MessagesView from './messages-view.jsx';
import FavoritesView from './favorites-view.jsx';
import SelectedView from './SelectedView.jsx';
import EasyFindView from './easyfind-view.jsx';
import ProfileModal from '../widgets/profile-modal.jsx';
import ProfileSkeleton from "../skeletons/profileSkeleton.jsx";
import {
  useSelectProfileAction,
  useCsrfTokenAction,
  useProfileInteractionsAction,
  useProfileInteractionsAdditiveAction,
  useDashboardState
} from '../../provider.jsx';
import Alerts from './alerts.jsx';


const MainView = (props) => {
  const isMobile = window.innerWidth <= 960;
  const currentState = window.localStorage.appState && JSON.parse(window.localStorage.appState);
  const {state} = useDashboardState();
  const selected = state?.ownProfile?.selected;
  const navigate = useNavigate();
  const location = useLocation();
  const {callSelectedProfile} = useSelectProfileAction();
  const {callCsrfToken} = useCsrfTokenAction();
  const {callProfileInteractions} = useProfileInteractionsAction();
  const {callProfileInteractionsAdditive} = useProfileInteractionsAdditiveAction();
  const [view, setView] = useState( selected ? 'selected' : 'easyfind');
  const [openModal, setOpenModal] = useState(false);
  const redirectToConversation = (profileId) => {

    const postConversation = (token) =>
      api.postConversation(String(profileId), token).then((res) => {
        if (res.status === 200) {
          props.onTopicSelected(res.data.conversation_id);
          props.tinode.reconnect();
          setOpenModal(false);
        } else {
          api.getCsrfToken().then((tokenRes) => callCsrfToken(tokenRes.data).then(() => postConversation(tokenRes.data))
          );
        }
        return res;
      })

    if (currentState?.csrfToken && currentState.csrfToken !== '') {
      postConversation(currentState.csrfToken).then((res) => {
        setTimeout(() => {
          window.localStorage.setItem('lastTopic', res.data.conversation_id);
          props.onTopicSelected(res.data.conversation_id);
          navigate(`/messages#/${res.data.conversation_id}`);
        } , 700);

      }
      );
    } else {
      api.getCsrfToken().then((tokenRes) => {
        if (tokenRes.status === 200 && tokenRes.data) {
          callCsrfToken(tokenRes.data);
          postConversation(tokenRes.data);
        }
      })
        .then(() => setTimeout(() =>navigate('/messages')), 1000);
    }
  };

  const handleInteractions = (csrfToken, ids, additive) => {
    api.postProfileInteractions(ids, csrfToken || currentState?.csrfToken)
      .then(res => {
        if (res && res.status === 200) {
          if (additive) {
            callProfileInteractionsAdditive(res.data);
          } else {
            callProfileInteractions(res.data);
          }
        } else {
          if (res?.status === 403) {
            // resets the csrf token in local state when error, this requires a refresh but prevents a loop
            callCsrfToken('');
            console.error(res.data);
          }
        }
      });
  };

  const CloseButton = () => {
    const callback = () => {
      if(isProfileUrl) {
        selected ? navigate('/selected') : navigate('/easyfind');
        setOpenModal(false);
      } else {
        setOpenModal(false);
      }
    };
      return(<IconButton circle icon={<qz-icon className="mr-0" name="arrow-left"></qz-icon>} onClick={() => callback()}>
           </IconButton>);
  };

  const openProfileModal = (id, urlField, page) => {
    id && callSelectedProfile(id);
    setOpenModal(true);
  };

  useEffect(() => {
    const subroute = window.location.pathname.split('/')[3];
    if (
      ['profile', 'easyfind', 'messages', 'favorites', 'selected'].includes(subroute)) {
      setView(subroute);
    }
  }, [window.location.pathname]);

  const isProfileUrl = window.location.pathname.includes("/profile");
  useEffect(() => {
    isProfileUrl ? setOpenModal(true) : setOpenModal(false);
  },[isProfileUrl, location]);

  function clearHashAndNavigate(to) {
    navigate(to);
  }
  function waitForElement(selector, timeout = 3000) {
    return new Promise((resolve, reject) => {
      const intervalTime = 100;
      let timePassed = 0;

      const interval = setInterval(() => {
        const element = document.querySelector(selector);
        if (element) {
          clearInterval(interval);
          resolve(element);
        }
        timePassed += intervalTime;
        if (timePassed >= timeout) {
          clearInterval(interval);
          reject(new Error(`Element ${selector} not found within ${timeout}ms`));
        }
      }, intervalTime);
    });
}
  // DONT ALLOW EASYFIND FOR SELECTED
  useEffect(() => { if( selected && location?.pathname.includes('easyfind')){
      navigate('/selected');
    }},[location.pathname]
  );

  useEffect(() => {
    let cancel = false;

    waitForElement('.user-menu .filters')
      .then((filtersLink) => {
        if (cancel) return;

        filtersLink.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          const searchParams = window.location.pathname;
          const menu = document.querySelector('qz-dropdown[open]');
          menu?.removeAttribute('open');
          if (searchParams.includes('easyfind')) {
            props.onHideMessagesView();
          } else {
            navigate('/easyfind', {state: {filters: true}});
            props.onHideMessagesView();
          }
        });
      })
      .catch(console.warn);

    return () => {
      cancel = true;
    };
  }, []);


  return (<>
    <div className={`main-view ${props.displayMobile && props.hideSelf ? 'nodisplay' : ''}`} id="topic-view">
    {view === 'messages' && (
      <MessagesView
        tinode={props.tinode}
        connected={props.connected}
        ready={props.ready}
        online={props.online}
        acs={props.acs}
        displayMobile={props.displayMobile}
        viewportWidth={props.viewportWidth}
        viewportHeight={props.viewportHeight}
        hideSelf={props.hideSelf}
        topic={props.topic}
        myUserId={props.myUserId}
        // User public.fn.
        myUserName={props.myUserName}
        serverVersion={props.serverVersion}
        serverAddress={props.serverAddress}
        applicationVisible={props.applicationVisible}
        chatList={props.chatList}
        forwardMessage={props.forwardMessage}
        onCancelForwardMessage={props.onCancelForwardMessage}
        onShowAlert={props.onShowAlert}
        errorText={props.errorText}
        errorLevel={props.errorLevel}
        errorAction={props.errorAction}
        errorActionText={props.errorActionText}
        newTopicParams={props.newTopicParams}
        onHideMessagesView={props.onHideMessagesView}
        onData={props.onData}
        onError={props.onError}
        onNewTopicCreated={props.onNewTopicCreated}
        showContextMenu={props.showContextMenu}
        onChangePermissions={props.onChangePermissions}
        onNewChat={props.onNewChat}
        openProfileModal={openProfileModal}
        sendMessage={props.sendMessage}
        profileInteractions={state?.profileInteractions}
        navigate={navigate}
        location={location}
      />
    )}
    {view === 'easyfind' && (
      <EasyFindView
        onHideMessagesView={props.onHideMessagesView}
        redirectToConversation={redirectToConversation}
        onInteractions={handleInteractions}
        openProfileModal={openProfileModal}
      />
    )}
    {view === 'favorites' && (
      <FavoritesView
        openProfileModal={openProfileModal}
        onHideMessagesView={props.onHideMessagesView}
        onTopicSelected={props.onTopicSelected}
        redirectToConversation={redirectToConversation}
        onInteractions={handleInteractions}
      />
    )}
{view === 'selected' && (
      <SelectedView
        openProfileModal={openProfileModal}
        onHideMessagesView={props.onHideMessagesView}
        onTopicSelected={props.onTopicSelected}
        redirectToConversation={redirectToConversation}
        onInteractions={handleInteractions}
      />
)}
      {isProfileUrl &&  (
        <div className="profile-modal-container">
          <div className="modal-header">
            <div class="modal-header-container">
              <CloseButton/>
            </div>
          </div>
          <Suspense fallback={<ProfileSkeleton/>}>
            <ProfileModal
              onInteractions={handleInteractions}
              redirectToConversation={redirectToConversation}
            />
          </Suspense>
        </div>
      )
      }
      {!isMobile && <Alerts showDrupalMessages={true} onHideMessagesView={props.onHideMessagesView}/> }
    {isMobile && <ul className="tabbar caption-panel tabbar--mobile">
      <li>
        { !selected ? <qz-button ghost="" icon="" menuitem="" onClick={() => clearHashAndNavigate("/easyfind")}
                   class={`side-panel-tabs-item ${view === 'easyfind' ? 'active' : ''}`}
                   status={`${view === 'easyfind' ? 'active' : ''}`}
        >
          <qz-icon name="easyfind"></qz-icon>
          </qz-button> :
          <qz-button ghost="" icon="" menuitem="" onClick={() => clearHashAndNavigate("/selected")}
                   class={`side-panel-tabs-item ${view === 'selected' ? 'active' : ''}`}
                   status={`${view === 'selected' ? 'active' : ''}`}
        >
          <qz-icon name="easyfind"></qz-icon>
          </qz-button>
        }
      </li>
      <li>
        <qz-button ghost="" icon="" menuitem="" onClick={() => clearHashAndNavigate("/messages")}
                   class={`side-panel-tabs-item ${view === 'messages' ? 'active' : ''}`}
                   status={`${view === 'messages' ? 'active' : ''}`}
        >
          <qz-icon name="messages"></qz-icon>
        </qz-button>
         </li>

                     { !selected &&
      <li>
        <qz-button ghost="" icon="" menuitem="" onClick={() => clearHashAndNavigate("/favorites")}
                   class={`side-panel-tabs-item ${view === 'favorites' ? 'active' : ''}`}
                   status={`${view === 'favorites' ? 'active' : ''}`}
        >
          <qz-icon name="star"></qz-icon>
        </qz-button>
          </li>}
    </ul>}

  </div>
  {openModal &&
    <div className="profile-modal-container">
      <div className="modal-header">
        <div class="modal-header-container">
          <CloseButton/>
        </div>
      </div>
      <Suspense fallback={<ProfileSkeleton/>}>
        <ProfileModal
          onInteractions={handleInteractions}
          redirectToConversation={redirectToConversation}
        />
      </Suspense>
    </div>}
  </>)
}

export default MainView;
