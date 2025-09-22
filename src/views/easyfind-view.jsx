import React, {useState, useEffect, useRef} from 'react';
import {
  Results,
  Facet,
  ErrorBoundary,
  useSearch,
  SearchContext,
} from '@elastic/react-search-ui';
import {useContext} from "react";
import SwitchFacet from '../widgets/switchFacet.jsx';
import HiddenProfilesFacet from '../widgets/hiddenProfilesFacet.jsx';
import MyCountryFacet from '../widgets/myCountryFacet.jsx';
import ProfileCard from '../widgets/profileCard.jsx';
import EmptyEasyfind from './empty-easyfind.jsx';
import * as api from '../api/api.js';
import {formatUnixPeriod, activity, formatDuration, ageRange} from '../lib/utils';
import { useMetaDataAction, useAlertsAction } from '../../provider.jsx';

import {useCsrfTokenAction, useDashboardState} from '../../provider.jsx';
import CardSkeleton from "../skeletons/cardSkeleton.jsx";
import Skeleton from "react-loading-skeleton";
import CustomPager from "../widgets/CustomPager.jsx";
import FamilyFromCountryFacet from "../widgets/familyFromCountryFacet.jsx";
import Alerts from './alerts.jsx';
const EasyFindView = (
  {
    openProfileModal,
    onInteractions,
    onHideMessagesView,
    redirectToConversation,
  }) => {

    const {totalResults, isLoading} = useSearch();
    const {state} = useDashboardState();
    const userIsFamily = window.drupalSettings?.tinode.is_family;
    const userHasFullAccess = (userIsFamily && window.drupalSettings?.tinode.is_premium) || !userIsFamily;

    const {callAlerts} = useAlertsAction();
    const {callCsrfToken} = useCsrfTokenAction()

    const context = useContext(SearchContext);
    const results = context.driver.state.results;

    const { callMetaData } = useMetaDataAction();
    const totals = state?.metaData?.totals;
    const favoritesViewRef = useRef(null);
    const handlePageChange = (page) => {
      if (favoritesViewRef.current) {
        favoritesViewRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      }
      context.driver.setCurrent(page);
    };

  // On mount, restore scroll position from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const scroll = params.get('scroll');
    const page = parseInt(params.get('page'), 10);
    setTimeout(() => {
      context.driver.setCurrent(page);
    }, 700);
    setTimeout(() => {
      if (scroll && favoritesViewRef.current) {
        favoritesViewRef.current.scrollTop = parseFloat(scroll);
      }
    }, 900);
  }, []);

  const handleOpenModal = (id) => {
    openProfileModal(id, '/easyfind', context.driver.state.current);
  };

  useEffect(() => {
    const ids = results?.map(result => result.username?.raw);
    if (state?.csrfToken && state.csrfToken !== '' && !isLoading) {
      results.length && onInteractions(undefined, ids);
    } else {
      api.getCsrfToken().then((tokenRes) => {
        if (tokenRes.status === 200 && tokenRes.data) {
          callCsrfToken(tokenRes.data);
          results.length && onInteractions(tokenRes.data, ids);
        }
      });
    }

  }, [results]);

  useEffect(() =>{
    if (state?.easyfindCurrentPage) {
      context.driver.setCurrent(state.easyfindCurrentPage);
    }
  }, [])

  useEffect(() => {
    api.getSmt().then(res => {
      if (res?.data) callMetaData(res.data);
    });
  }, []);


    // alerts
    const [pendingAlert, setPendingAlert] = useState(null);

    const [favoritesLimitPassed, setFavoritesLimitPassed] = useState(false)

    useEffect(() => {
      if(favoritesLimitPassed){
      callAlerts([]);
        setPendingAlert({
          type: 'warning',
          headline: Drupal.t('apw.dashboard.favorites.limit_reached_headline'),
          text: Drupal.t('apw.dashboard.favorites.limit_reached_text')
        });
        setFavoritesLimitPassed(false);

      } else {
        callAlerts([])
      }
    }, [favoritesLimitPassed])

    useEffect(() => {
      if (pendingAlert) {
        callAlerts([pendingAlert]);
        setPendingAlert(null);
      }
    }, [pendingAlert]);

    const onFavoritesAlert = () =>  setFavoritesLimitPassed(true);
    const gender = (genderRaw) => genderRaw === 'F' ? Drupal.t('apw.dashboard.profile.female') : Drupal.t('apw.dashboard.profile.male');
    const ResultCard = ({result}) => {
      const information = result.is_family?.raw === true ? `${result.field_number_children?.raw} ${result.field_number_children?.raw === 1 ? Drupal.t('apw.dashboard.easyfind.child') : Drupal.t('apw.dashboard.easyfind.children')} | ${ageRange(result.field_children_age_min?.raw, result.field_children_age_max?.raw, result.field_number_children?.raw)}` : `${result.field_aupair_age?.raw} ${Drupal.t('apw.dashboard.easyfind.years')} | ${gender(result.field_gender?.raw)}`;
      const formatLastName = (name) => `${name?.[0].toUpperCase()}.`
      const nationality = result.is_family?.raw !== true && state?.metaData?.nationalities && `${state?.metaData?.nationalities[result.field_nation_aupair?.raw[0].target_id]}`;
      const country =  result.is_family?.raw === true && state?.metaData?.countries && `${state?.metaData?.countries[result.field_country_family?.raw[0].target_id]}`  
      return (
        <ProfileCard
          variant="user"
          key={`user-card-${result.username?.raw}`}
          profileId={result.username?.raw}
          information={information}
          nationality={nationality}
          country={country}
          activityLevel={activity(state?.profileInteractions?.[result.username?.raw]?.activity_level)}
          label={`${result.field_name_first?.raw} ${userHasFullAccess ? result.field_name_last?.raw : formatLastName(result.field_name_last?.raw)}`}
          uid={result.uid?.raw}
          period={`${formatUnixPeriod(result.field_start_date_min?.raw)} - ${formatUnixPeriod(result.field_start_date_max?.raw)}`}
          duration={`${formatDuration(result.field_duration_min?.raw, result.field_duration_max?.raw)}`}
          dearAupair={result?.field_dear_aupair?.raw}
          dearFamily={result?.field_dear_family?.raw}
          redirectToConversation={redirectToConversation}
          handleOpenProfileModal={handleOpenModal}
          onFavoritesAlert={onFavoritesAlert}
          favoritesRef={favoritesViewRef}
        />);
    };
    
  const ResultGrid = ({
                        children,
                        className,
                        ...rest
                      }) => {

    return (

      <div className="favorites-cards-container">{children}</div>

    );

  };

  const isMobile = window.innerWidth <= 960;
  return <>
    <ErrorBoundary>
      <div className="favorites-view bg-theme-primary-100" ref={favoritesViewRef}>
        {isMobile && <Alerts onHideMessagesView={onHideMessagesView} forMobile={ true } showDrupalMessages={true} /> }

        {!isLoading && state?.ownProfile && !results.length ? // TODO conflicts with Easyfind search
         <EmptyEasyfind onHideMessagesView={onHideMessagesView}/> :

            <>
               {results.length < 1 ? // TODO conflicts with Easyfind search

                <div className="easyfind-skeleton">
                  <div className="dashboard__header">
                    <div className="dashboard__title">
                      <Skeleton count={1} width={250}/>
                    </div>
                    <div className="filters justify-center gap-2">
                      <Skeleton count={1} width={150}/>
                      <Skeleton count={1} width={150}/>
                      <Skeleton count={1} width={150}/>
                    </div>
                  </div>
                  <div className="favorites-cards-container">
                    <CardSkeleton amount={4}/>
                  </div>
                </div>

              :
                <>
                  <div className="dashboard__header">
                    <div className="dashboard__title">
                    {state?.ownProfile && state?.profileConfig && results ? (() => {
                      const count = totalResults;
                      const isAupair = userIsFamily;
                      const typeKey = isAupair
                        ? (count === 1 ? 'aupair' : 'aupairs')
                        : (count === 1 ? 'family' : 'families');

                      const typeMap = {
                        aupair: Drupal.t('apw.dashboard.easyfind.type.aupair'),
                        aupairs: Drupal.t('apw.dashboard.easyfind.type.aupairs'),
                        family: Drupal.t('apw.dashboard.easyfind.type.family'),
                        families: Drupal.t('apw.dashboard.easyfind.type.families'),
                      };

                      const totalAvailable = isAupair ? totals?.aupairs : totals?.families;

                      return Drupal.t('apw.dashboard.easyfind.result', {
                        '@count': count,
                        '@total': totalAvailable || 0,
                        '@type': typeMap[typeKey],
                      });
                    })() : Drupal.t('apw.dashboard.easyfind.no_results')}

                    </div>
                    <div className={`easyfind-view-icons ${userIsFamily ? 'easyfind--family' : ''}`}>

                      {!isMobile && <>
                        <div className="dashboard-switch">
                          <Facet field="has_profile_picture"
                                 label={Drupal.t("apw.dashboard.easyfind.with_photo")}
                                 view={SwitchFacet} filterType="any"/>
                        </div>
                        <div className="dashboard-switch">
                          <Facet field={userIsFamily ? "has_dear_family" : "has_dear_aupair"}
                                 label={Drupal.t("apw.dashboard.easyfind.with_text")} view={SwitchFacet} filterType="any"/>
                        </div>
                        <div className="dashboard-switch">
                          <HiddenProfilesFacet field="uid"
                                               label={Drupal.t("apw.dashboard.easyfind.show_hidden_profiles")} filterType="none"/>
                        </div>

                        {userIsFamily &&
                          <>
                            <div className="dashboard-switch">
                              <MyCountryFacet  field="field_country_aupair.target_id"
                                               label={Drupal.t("apw.dashboard.easyfind.currently_in_my_country")} filterType="any"/>
                            </div>
                            <div className="dashboard-switch">
                              <FamilyFromCountryFacet field="username" label={Drupal.t("apw.dashboard.facets.family_from_country")} filterType="none"/>
                            </div>
                          </>
                        }
                      </>}
                    </div>
                    {isMobile &&
                      <qz-button iconborder onClick={() => onHideMessagesView()} class="mr-3 button-filters">
                        <qz-icon class="mr-3" slot="start" name="filters"></qz-icon> {Drupal.t("apw.dashboard.easyfind.filters")}
                        <span slot="a11y">{Drupal.t("apw.dashboard.easyfind.filters")}</span>
                      </qz-button>
                    }
                  </div>

                  <Results resultView={ResultCard} view={ResultGrid}/>
                  <CustomPager onChange={handlePageChange} />
                </>}
            </>
              }
      </div>
    </ErrorBoundary>
  </>;
};

export default EasyFindView;
