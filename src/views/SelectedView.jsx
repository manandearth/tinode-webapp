import React, {useState, useEffect, Suspense, useRef} from 'react';
import useSWR from 'swr';
import { Modal } from 'rsuite';
import {formatUnixPeriod, activity, formatDuration} from '../lib/utils.js';
import * as api from '../api/api.js';
import {ageRange} from '../lib/utils.js';
import Skeleton from "react-loading-skeleton";
import {useAlertsAction, useFavoritesAction, useDashboardState, useCsrfTokenAction, useSelectedAction} from '../../provider.jsx';
import "react-loading-skeleton/dist/skeleton.css";
import EmptySelected from './empty-selected.jsx';
import CardSkeleton from '../skeletons/cardSkeleton.jsx';
import ProfileCard from "../widgets/profileCard.jsx";
import Alerts from './alerts.jsx';
import CtaButton from '../widgets/cta-button.jsx';
const SelectedCards = (props) => {
  const {callCsrfToken} = useCsrfTokenAction();
  const userIsFamily = window.drupalSettings?.tinode.is_family;
  const {state} = useDashboardState();
  const {
    data,
    error,
    isLoading,
    mutate
  } = useSWR(`${api.baseUrl}/${api.currentLang}${api.getSelectedUrl}`, api.fetcher, {suspense: true});
  const isMobile = window.innerWidth <= 640;
  const [once, setOnce] = useState(true);
  const {callSelected} = useSelectedAction();
  // make sure interactions are updated with new data
  useEffect(() => setOnce(true), [data]);

  const interactions = (ids, additive) => {

    if (state?.csrfToken && state.csrfToken !== '') {
     ids && props.onInteractions(undefined, ids, additive);
    } else {
      api.getCsrfToken().then((tokenRes) => {
        if (tokenRes.status === 200 && tokenRes.data) {
          callCsrfToken(tokenRes.data);
        ids && props.onInteractions(tokenRes.data, ids, additive);
        }
      });
    }
  };

  useEffect(() => {
  // interactions
    interactions(data?.selected?.map(selected => String(selected.profile)), true);
    // write to global state
    callSelected(data?.selected);    
  }, [data]);


  // Alerts
  const [pendingAlert, setPendingAlert] = useState(null);
  const {callAlerts} = useAlertsAction();

  const [open, setOpen] = useState(false);
  const handleClose = () => setOpen(false);
     
  const handleOpen = () => setOpen(true);
  
  const handleOpenModal = (id) => {
    props.openProfileModal(id, '/selected');
  };

  const [preferredLimitPassed, setPreferredLimitPassed] = useState(false)
  const lockSelected = data?.selected?.[0]?.selection_group_status !== "open";

  const handleLockSelected = () => {
    const call = () => {
      api.postLockSelected(state.csrfToken).then(response => {
        if(response.status === 200){
          handleClose();
          mutate(`${api.baseUrl}/${api.currentLang}${api.getSelectedUrl}`);
        }
      });
    };
    if (state?.csrfToken && state.csrfToken !== '') {
      call();
    } else {
      api.getCsrfToken().then((tokenRes) => {
        if (tokenRes.status === 200 && tokenRes.data) {
          callCsrfToken(tokenRes.data);
          call();
        }
      });
    }
  };
  
  useEffect(() => {
    if(preferredLimitPassed){
      callAlerts([]);
      setPendingAlert({
        type: 'warning',
        headline: Drupal.t('apw.dashboard.preferred.limit_reached_headline'),
        text: Drupal.t('apw.dashboard.preferred.limit_reached_text')
      });
      setPreferredLimitPassed(false);

    } else {
      callAlerts([]);
    }
  }, [preferredLimitPassed]);

  useEffect(() => {
    if (pendingAlert) {
      callAlerts([pendingAlert]);
      setPendingAlert(null);
    }
  }, [pendingAlert]);

  const onPreferredAlert = () => setPreferredLimitPassed(true);
  return (data?.selected?.length > 0 &&
          data?.selected?.length > 0) ? (
      <>
        <div className="dashboard__header">
          <div className="dashboard__title">
            {userIsFamily ?
             `${data?.selected?.length} ${data?.selected?.length > 1 ? Drupal.t("apw.dashboard.selected.aupairs-selected") : Drupal.t("apw.dashboard.selected.aupair-selected")}` :
             `${data?.selected?.length} ${data?.selected?.length > 1 ? Drupal.t("apw.dashboard.selected.families-selected") : Drupal.t("apw.dashboard.selected.family-selected")}`
            }
          </div>
          { !lockSelected && <div>
                               {userIsFamily ? Drupal.t('apw.dashboard.selected.family-instructions') :  Drupal.t('apw.dashboard.selected.aupair-instructions') }
           </div>}
          <div className="favorites-view-icons">
          </div>
        </div>
        <div className="favorites-cards-container">
          {data?.selected?.map((selected, i) => {
            const gender = (genderRaw) => genderRaw === 'F' ? Drupal.t('apw.dashboard.profile.female') : Drupal.t('apw.dashboard.profile.male');
            const information = selected.type === 'family' ? `${selected.number_children} ${selected.number_children === 1 ? Drupal.t('apw.dashboard.easyfind.child') : Drupal.t('apw.dashboard.easyfind.children')} | ${ageRange(selected.children_age_min, selected.children_age_max)}` : `${selected.age} years | ${gender(selected.gender?.[0])}`;
            const nationality =  selected.type !== 'family' && `${selected.nationality_aupair?.[0]?.label}`;
            const country =  selected.type === "family" && `${selected.country_family?.[0]?.label}`;
            const lockSelected = selected.selection_group_status !== "open";
            
            return (
              <ProfileCard
                selected={true}
                preferred={lockSelected}
                variant="user"
                key={`user-card-${selected.profile})}`}
                profileId={selected.profile}
                information={information}
                nationality={nationality}
                country={country}
                activityLevel={activity(selected.activity_level)}
                label={`${selected.name_first} ${selected.name_last}`}
                period={`${formatUnixPeriod(selected.start_date_min)} - ${formatUnixPeriod(selected.start_date_max)}`}
                duration={`${formatDuration(selected.duration_min, selected.duration_max)}`}
                dearAupair={selected.dear_aupair}
                dearFamily={selected.dear_family}
                redirectToConversation={props.redirectToConversation}
                onPreferredAlert={onPreferredAlert}
                handleOpenProfileModal={handleOpenModal}
                uid={selected.id}
                selectedRef={props.selectedRef}
                hideMessageButton={!lockSelected}
              />)
          })}
        </div>
        {userIsFamily &&
         <div className="flex m-10">
           <qz-button class="align-center" size="big" disabled={lockSelected ? true : undefined} onClick={handleOpen}>
             { Drupal.t('apw.dashboard.select.done')}
           </qz-button>
         </div>}
        <Modal backdrop="static" open={open} onClose={handleClose}>
          <Modal.Header>
            <h4>{Drupal.t('apw.dashboard.selected.confirm_preferred')}</h4>
          </Modal.Header>

          <Modal.Body>
            {Drupal.t('apw.dashboard.selected-confirm_preferred.text')}
          </Modal.Body>
          
          <Modal.Footer>
            <div className="flex flex-wrap justify-end gap-2">
              <qz-button onClick={handleClose} outline="">
                {Drupal.t('apw.dashboard.selected.confirm_preferred.cancel')}
              </qz-button>
              <qz-button onClick={handleLockSelected}>
                {Drupal.t('apw.dashboard.selected.confirm_preferred.yes')}
              </qz-button>
            </div>
          </Modal.Footer>
        </Modal>
        
        
      </>
          ) : (
            <EmptySelected/>
          );
};

const FavoritesSkeleton = (props) => {
  return (
    <>
      <div className="dashboard__header">
        <div className="dashboard__title">
          <Skeleton amount={1} className="favorite-number-skeleton"/>
        </div>
      </div>
      <div className="favorites-cards-container">
        <CardSkeleton amount={4}/>
      </div>
    </>
  )
}

const SelectedView = (props) => {
  const selectedViewRef = useRef(null);

  // On mount, restore scroll position from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const scroll = params.get('scroll');
    if (scroll && selectedViewRef.current) {
      selectedViewRef.current.scrollTop = parseFloat(scroll);
    }
  }, []);
  const isMobile = window.innerWidth <= 960;
  return (
    <div className="favorites-view bg-apws-gray-4" ref={selectedViewRef}>
      {isMobile && <Alerts forMobile={ true } showDrupalMessages={true} /> }
      <Suspense fallback={<FavoritesSkeleton/>}>
        <SelectedCards
          onInteractions={props.onInteractions}
          openProfileModal={props.openProfileModal}
          redirectToConversation={props.redirectToConversation}
          onTopicSelected={props.onTopicSelected}
          onHideProfile={props.onHideProfile}
          onHideMessagesView={props.onHideMessagesView}
          selectedRef={selectedViewRef}
        />
      </Suspense>
      {isMobile &&<CtaButton/>}
    </div>);
};

export default SelectedView;
