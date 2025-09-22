import React, { useState, useEffect } from 'react';
import SidePanelMessages from './sidepanel-messages-view.jsx';
import SidePanelFavorites from './sidepanel-favorites-view.jsx';
import SidePanelEasyFind from './sidepanel-easyfind-view.jsx';
import SidePanelSelected from './sidepanel-selected-view.jsx';
import { useNavigate } from "react-router-dom";

import {useDashboardState} from '../../provider.jsx';


const SidePanelView = (props) => {


  const {state} = useDashboardState();
  const selected = state?.ownProfile?.selected;
  const [view, setView] = useState(selected ? 'selected' : 'easyfind');
  const navigate = useNavigate();
  const isMobile = window.innerWidth <= 960;
  useEffect(() => {
    const subroute = window.location.pathname.split('/')[3]
    if (
      ['easyfind', 'messages', 'favorites', 'selected'].includes(subroute)){
      setView(subroute);
    }
  },[window.location.pathname]);

  function clearHashAndNavigate(to) {
    navigate(to);
  }
  
  return (
    <div id="sidepanel" className={props.hideSelf ? 'nodisplay' : null}>
      {!isMobile && <div className='sidepanel-tabs'>
                      <ul className="tabbar caption-panel tabbar--first">
                        {!selected ?
                         <li
                           onClick={() => clearHashAndNavigate("/easyfind")}
                           className={`side-panel-tabs-item ${view === 'easyfind' ? 'active' : '' }`}>{Drupal.t('apw.dashboard.tabs.easyfind')}</li>
                         :
                         <li
                           onClick={() => clearHashAndNavigate("/selected")}
                           className={`side-panel-tabs-item ${view === 'selected' ? 'active' : '' }`}>{Drupal.t('apw.dashboard.tabs.selected')}</li>}
                        <li
                          onClick={() => clearHashAndNavigate("/messages")}
                          className={`side-panel-tabs-item ${view === 'messages' ? 'active' : '' }`}>{Drupal.t('apw.dashboard.tabs.messages')}</li>
                        {!selected &&
                         <li
                           onClick={() => clearHashAndNavigate("/favorites")}
                           className={`side-panel-tabs-item ${view === 'favorites' ? 'active' : '' }`}>{Drupal.t('apw.dashboard.tabs.favorites')}</li>}
                      </ul>
                    </div>}
      {view === 'messages' ? (
        <>
        <SidePanelMessages
        tinode={props.tinode}
        connected={props.connected}
        displayMobile={props.displayMobile}
        hideSelf={props.hideSelf}
        state={props.state}
        title={props.title}
        avatar={props.vatar}
        trustedBadges={props.trustedBadges}
        login={props.login}
        persist={props.persist}
        myUserId={props.myUserId}
        loginDisabled={props.loginDisabled}
        loadSpinnerVisible={props.loadSpinnerVisible}

        errorText={props.errorText}
        errorLevel={props.errorLevel}
        errorAction={props.errorAction}
        errorActionText={props.errorActionText}

        topicSelected={props.topicSelected}
        chatList={props.chatList}
        credMethod={props.credMethod}
        credCode={props.credCode}

        transport={props.transport}
        desktopAlerts={props.desktopAlerts}
        desktopAlertsEnabled={props.desktopAlertsEnabled}
        incognitoMode={props.incognitoMode}
        serverAddress={props.serverAddress}
        serverVersion={props.serverVersion}

        onGlobalSettings={props.onGlobalSettings}
        onSignUp={props.onSignUp}
        onNavigate={props.onNavigate}
        onLoginRequest={props.onLoginRequest}
        onPersistenceChange={props.onPersistenceChange}
        onCreateAccount={props.onCreateAccount}
        onUpdateAccountDesc={props.onUpdateAccountDesc}
        onUpdatePassword={props.onUpdatePassword}
        onUpdateAccountTags={props.onUpdateAccountTags}
        onTogglePushNotifications={props.togglePushNotifications}
        onToggleIncognitoMode={props.onToggleIncognitoMode}
        onCredAdd={props.onCredAdd}
        onCredDelete={props.onCredDelete}
        onCredConfirm={props.onCredConfirm}
        onTopicSelected={props.onTopicSelected}
        onCreateTopic={props.onCreateTopic}
        onLogout={props.onLogout}
        onDeleteAccount={props.onDeleteAccount}
        onShowAlert={props.onShowAlert}
        onCancel={props.onCancel}
        onError={props.onError}
        onValidateCredentials={props.onValidateCredentialsRequest}
        onPasswordResetRequest={props.onPasswordResetRequest}
        onResetPassword={props.onResetPassword}
        onShowArchive={props.onShowArchive}
        onShowBlocked={props.onShowBlocked}

        onInitFind={props.onInitFind}
        searchResults={props.searchResults}
        onSearchContacts={props.onSearchContacts}

        showContextMenu={props.showContextMenu} />
{isMobile && <ul className="tabbar caption-panel tabbar--mobile tabbar--sidepanel">
                           <li>
                             {!selected ? <qz-button ghost="" icon="" menuitem="" onClick={() => navigate("/easyfind")}
                                        class={`side-panel-tabs-item ${view === 'easyfind' ? 'active' : '' }`}
                                        status={`${view === 'easyfind' ? 'active' : '' }`}
                              >
                               <qz-icon name="easyfind"></qz-icon>
                                         </qz-button>
                              :
                              <qz-button ghost="" icon="" menuitem="" onClick={() => navigate("/selected")}
                                        class={`side-panel-tabs-item ${view === 'selected' ? 'active' : '' }`}
                                        status={`${view === 'selected' ? 'active' : '' }`}
                              >
                               <qz-icon name="easyfind"></qz-icon>
                                             </qz-button>}
                           </li>
                           <li>
                             <qz-button ghost="" icon="" menuitem="" onClick={() => navigate("/messages")}
                                        class={`side-panel-tabs-item ${view === 'messages' ? 'active' : '' }`}
                                        status={`${view === 'messages' ? 'active' : '' }`}
                              >
                               <qz-icon name="messages"></qz-icon>
                             </qz-button></li>

                              {!selected &&
                           <li>
                             <qz-button ghost="" icon="" menuitem="" onClick={() => navigate("/favorites")}
                                        class={`side-panel-tabs-item ${view === 'favorites' ? 'active' : '' }`}
                                        status={`${view === 'favorites' ? 'active' : '' }`}
                              >
                              <qz-icon name="star"></qz-icon>
                             </qz-button>
                              </li>}
                         </ul>}
        </>
      )
       : view === "easyfind" ?
       (
         <SidePanelEasyFind
           onTopicSelected={props.onTopicSelected}
         />)
       : view === "selected" ?
       (
         <SidePanelSelected
           onTopicSelected={props.onTopicSelected}
         />)
       :
       <SidePanelFavorites
         onTopicSelected={props.onTopicSelected}
       />
      }
    </div>);
};

export default SidePanelView;
