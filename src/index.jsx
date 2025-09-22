// Put all packages together.
// Used to generate umd/index.prod.js
import * as Sentry from "@sentry/react";
import { AppStateContextProvider, useDashboardState, useNoFamilyFromCountryFilter  } from '../provider.jsx';
import connector from './elastic/elasticConnector.js';
import {searchConfig} from './elastic/elasticConfig.js';
import {SkeletonTheme} from "react-loading-skeleton";
import 'rsuite/dist/rsuite-no-reset.min.css';
import "react-loading-skeleton/dist/skeleton.css";
import {SearchProvider} from '@elastic/react-search-ui';
Sentry.init({
  dsn: "https://673fb5778f5bb5d93ffe9f4db1af657e@sentry.1xinternet.de/2",
  integrations: [
 Sentry.linkedErrorsIntegration({
      limit: 7,
    }),
    Sentry.reportingObserverIntegration(),
  ],

  // Performance Monitoring
  tracesSampleRate: 0.01, //  Capture 1% of the transactions
  // Session Replay
  replaysSessionSampleRate: 0.01, // This sets the sample rate at 1%. You may want to change it to 100% while in development and then sample at a lower rate in production.
  replaysOnErrorSampleRate: 0.1, // Sample rate at 10%. If you're not already sampling the entire session, change the sample rate to 100% when sampling sessions where errors occur.
});

import React, { useEffect, useRef, useState, useMemo } from 'react';
import ReactDOM from 'react-dom';
import "@elastic/react-search-ui-views/lib/styles/styles.css";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";

import { IntlProvider } from 'react-intl';

import  * as api from './api/api.js';
import { useOwnProfileAction, useProfileConfigAction, useMetaDataAction } from '../provider.jsx';
import allMessages from './messages.json';
import TinodeWeb from './views/tinode-web.jsx';
import HashNavigation from './lib/navigation.js';
import  StateContext  from './lib/state-context.js';

const { drupalSettings } = window;
const { unread_state_interval } = window.drupalSettings?.tinode;
const appDiv = document.getElementById('react-dashboard');

const App = ({view, searchParams}) => {
    // In case of deep links and reloads. that hash is reset to show the current chat
  const hash = useRef('')
  const navigate = useNavigate();
  const location = useLocation();

  if(view === 'messages' && searchParams) {
    const parsedParams = new URLSearchParams(searchParams);
    if(parsedParams.get('chat')){
      setTimeout(() => HashNavigation.navigateTo(`/${parsedParams.get('chat')}`),500)}
  }

  // Detect human language to use in the UI:
  // Check parameters from URL hash #?hl=ru, then browser, then use 'en' as a fallback.
  const urlParams = HashNavigation.parseUrlHash(window.location.hash);
  const params = urlParams?.params;

  const language =
        window.drupalSettings?.tinode.language ||
        'en';
  // Get the base language 'en' from a more specific 'en_GB' or 'en-US' as a partial fallback.
  const baseLanguage = language.toLowerCase().split(/[-_]/)[0];

  // Try the full locale first, then the locale without the region code, fallback to 'en'.
  const htmlLang = allMessages[language] ? language : allMessages[baseLanguage] ? baseLanguage : 'en';
  const messages = allMessages[htmlLang];

  // trigger a reload of contacts.
  const ts = window.localStorage.getItem('unreadState') ?
        new Date(JSON.parse(window.localStorage.getItem('unreadState')).ts): new Date();

  const [trigger, setTrigger] = useState(false);
  const intervalRef = useRef();
  useEffect(() => {
    const updateState = () => {
      const timeDelta =  new Date() - ts;
      // To disable the state update change the constant value to undefined or 0
      if(unread_state_interval && unread_state_interval > 0 && !appDiv && timeDelta > unread_state_interval ){
        setTrigger(true);
      }
    };
    intervalRef.current = setInterval(updateState, unread_state_interval);
    return () => {
      clearInterval(intervalRef.current);
    };
  }, []);

  // Set lang attribute of the HTML element: <html lang="XX">
  document.getElementsByTagName('html')[0].setAttribute('lang', htmlLang);

  // profile config
  const isFamily = drupalSettings?.tinode.is_family;
  const {callMetaData} = useMetaDataAction();
  const {callProfileConfig} = useProfileConfigAction();
  const {callOwnProfile} = useOwnProfileAction();

  useEffect(() => {
    api.getSmt().then(res => {
      if(res?.data) callMetaData(res.data)});
    api.getProfile().then(
      (res => {if(res?.data){callOwnProfile(res.data)}}));
    if (isFamily) {
    api.getSpf().then(res => {
      callProfileConfig(res?.data);
    });
    } else {
      api.getSpa().then(res => {
        callProfileConfig(res.data);
      });
    }
  },[]);
  const { state } = useDashboardState();
  const profileConfigRef = useRef(state.profileConfig);
  const showHiddenProfiles = useRef(state.showHiddenProfiles || false);

  const {callNoFamilyFromCountryFilter} = useNoFamilyFromCountryFilter();
  const noFamilyFromCountryFilter = useRef(state.noFamilyFromCountryFilter || false);

  useEffect(() => callNoFamilyFromCountryFilter(false),[]);
  
  useEffect(() => {
    profileConfigRef.current = state.profileConfig;
  }, [state?.profileConfig?.hidden_list]);

  useEffect(() => {
    profileConfigRef.current = state?.profileConfig;
  }, [state?.profileConfig?.hidden_list]);

  useEffect(() => {
    showHiddenProfiles.current = state?.showHiddenProfiles || false;
  } , [state?.showHiddenProfiles]);

  useEffect(() => {
    noFamilyFromCountryFilter.current = state?.noFamilyFromCountryFilter || false;
  } , [state?.noFamilyFromCountryFilter]);

  const searchProviderConfig = useMemo(() => {
    if(profileConfigRef && state?.ownProfile){
      return searchConfig(profileConfigRef, state?.ownProfile, state?.metaData, connector, showHiddenProfiles, noFamilyFromCountryFilter);}
  }, [state?.showHiddenProfiles, state?.noFamilyFromCountryFilter, profileConfigRef?.current, state?.ownProfile, showHiddenProfiles.current, state?.metaData, noFamilyFromCountryFilter.current]);

  return(
    <IntlProvider locale={language} messages={messages} textComponent={React.Fragment}>
      <StateContext>
        {searchProviderConfig &&
          <SearchProvider config={searchProviderConfig}>
            <TinodeWeb
              hash={hash.current}
              view={view}
              navigate={navigate}
              params={params}
              location={location}
            />
          </SearchProvider>}
      </StateContext>
    </IntlProvider>);
};

const selected = window.localStorage.appState && JSON.parse(window.localStorage.appState)?.ownProfile?.selected;

const baseName = window.location.pathname.split('/')[1] + '/' + window.location.pathname.split('/')[2];

appDiv && ReactDOM.render(

  <AppStateContextProvider>
    <SkeletonTheme baseColor="#d9d9d9">
    <Router basename={baseName}>
      <Routes>
        <Route path="/" element={<App view={selected ? "selected" : "easyfind"}/>}/>
        <Route exact path={"/easyfind"} element={<App view="easyfind"/>}/>
        <Route exact path={"/favorites"} element={<App view="favorites"/>}/>
        <Route exact path={"/selected"} element={<App view="selected"/>}/>
        <Route path={"/messages"} element={<App view="messages" searchParams={window.location.search}/>}/>
        <Route path={"/profile"} element={<App view="profile"/>}/>
        <Route path="/profile/:id" element={<App view="profile"/>} />
      </Routes>
    </Router>
  </SkeletonTheme>
  </AppStateContextProvider>,
  appDiv);
