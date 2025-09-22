import React, {useState, useEffect, useRef, useCallback} from 'react';
import useSWR from 'swr';
import {useNavigate, useParams} from "react-router-dom";
import {formatUnixPeriod, formatTimestamp, activity, formatDate, formatDuration} from '../lib/utils.js';
import * as api from '../api/api.js';
import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";

import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";

import {useDashboardState, useAlertsAction} from '../../provider.jsx';
import {baseUrl, currentLang, getProfileUrl} from "../api/api.js";
import ProfileCard from "./profileCard.jsx";
import Alerts from '../views/alerts.jsx';
import ProfileSkeleton from "../skeletons/profileSkeleton.jsx";


const ProfileModal = (props) => {
  const {state} = useDashboardState();
  const selected = state?.ownProfile?.selected;
  const currentState =
    window.localStorage.appState && JSON.parse(window.localStorage.appState);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(1);
  const { id: idFromParams } = useParams();
  const idFromState = state?.selectedProfile;
  const [notValidUser, setNotValidUser] = useState(false);
  const isProfileUrl = window.location.pathname.includes("/profile");
  const id = () => {
    if (isProfileUrl) {
      return idFromParams;
    } else {
      return idFromState;
    }
  };

  const {
    data,
    error,
    isLoading,
    mutate,
    isValidating
  } = useSWR(id() ? `${baseUrl}/${currentLang}${getProfileUrl}/${id()}?include_interaction=true` : `${baseUrl}/${currentLang}${getProfileUrl}` , api.fetcher,
    {
      suspense: true,
      revalidateOnFocus: false,
      revalidateOnMount: true,
      revalidateIfStale: false,
      dedupingInterval: 0,
      shouldRetryOnError: false
    });

  const {callAlerts} = useAlertsAction();
  const [pendingAlert, setPendingAlert] = useState(null);
  const [favoritesLimitPassed, setFavoritesLimitPassed] = useState(false);
  const [preferredLimitPassed, setPreferredLimitPassed] = useState(false)
  const [showNewAlerts, setShowNewAlerts] = useState(false);

  useEffect(() => {
    callAlerts([]);
  }, []);

  useEffect(() => {
    if (favoritesLimitPassed) {
      setPendingAlert({
        type: 'warning',
        headline: Drupal.t('apw.dashboard.favorites.limit_reached_headline'),
        text: Drupal.t('apw.dashboard.favorites.limit_reached_text')
      });
    }
   setShowNewAlerts(false);
 }, [favoritesLimitPassed, showNewAlerts]);

  useEffect(() => {
    if(preferredLimitPassed){
      setPendingAlert({
        type: 'warning',
        headline: Drupal.t('apw.dashboard.preferred.limit_reached_headline'),
        text: Drupal.t('apw.dashboard.preferred.limit_reached_text')
      });
    }
    setShowNewAlerts(false);
  }, [preferredLimitPassed, showNewAlerts]);

  useEffect(() => {
    if (pendingAlert) {
      callAlerts([pendingAlert]);
      setPendingAlert(null);
    }
  }, [pendingAlert]);

  const onFavoritesAlert = () => {
    setShowNewAlerts(true);
    setFavoritesLimitPassed(true);
  };

  const onPreferredAlert = () => {
    setShowNewAlerts(true);
    setPreferredLimitPassed(true);
  };

  useEffect(() => {
    if (error) {
      setNotValidUser(true);
    }
  }, [error]);

  const navigate = useNavigate();
  const urlField = currentState?.toProfileModal || '/easyfind';
  const modalNode = useRef(null);

  const isMobile = window.innerWidth <= 960;
  const isDesktop = window.innerWidth >= 1024;

  const { drupalSettings } = window;
  const { user } = drupalSettings?.user.uid;

  const language = drupalSettings.language;
  const premiumLinks = {
    de: '/de/produkte/premium-mitgliedschaft',
    fr: '/fr/produits/membre-premium',
    it: '/it/prodotti/iscrizione-premium',
    nl: '/nl/products/premium-membership',
    es: '/es/productos/suscripcion-premium',
  };
  const hrefPremium = premiumLinks[language] || '/en/products/premium-membership';

  const handleCloseModal = () => {
    navigate(urlField);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const profileImage = modalNode?.current?.querySelector('qz-card')?.shadowRoot?.querySelector('.card .card__header .card__media'); 
    const openLightbox = () => {
      setOpen(true);
      setIndex(0);
    };
    profileImage?.addEventListener('click', openLightbox);
    return () => {
      profileImage?.removeEventListener('click', openLightbox);
    };
  },[modalNode.current ]);
  
  const languages = () => {
    const basic = data.language_basic?.length > 0 ? data.language_basic.map(lang => lang.label)?.reduce((curr, acc) => `${acc}, ${curr}`) : '';
    const good = data.language_good?.length > 0 ? data.language_good?.map(lang => lang.label)?.reduce((curr, acc) => `${acc}, ${curr}`) : '';
    return (
      <>
        {good && (
          <>
            {Drupal.t('apw.dashboard.profile.good_knowledge')} {good}
          </>
        )}
        {good && basic && <br />}
        {basic && (
          <>
            {Drupal.t('apw.dashboard.profile.basic_knowledge')} {basic}
          </>
        )}
      </>
    );
  };

  const nativeLanguages = () => {
    if (data.language_native?.length > 0) {
      return (data.language_native.map((language) => language.label).join(', '));
    }
    return ('');
  }

  const child_ages = (min, max, numberChildren) => {
    if (min === max || numberChildren === 1 ) {
      return `Ages ${min} years old`;
    }
    return `Ages ${min} to ${max} years old`;
  }

  const related_data_icon = (field) => {
    if (field === true) {
      return <qz-icon name="check" width="20" height="20"></qz-icon>
    } else {
      return <qz-icon name="dashboard_block" width="20" height="20"></qz-icon>
    }
  }

  const related_data_item = (label, field) => {
    let html = (
      <div className='modal-box__item'>
        <div className='modal-box__item__icon'>
          {related_data_icon(field)}
        </div>
        <div className='modal-content__related-label'>{label}</div>
      </div>
    );
    return html;
  }

  const modalBoxItem = (iconName, label, itemData) => {
    let html = (
      <div className='modal-box__item'>
        <qz-icon
          color="brand-fg"
          width="24"
          height="24"
          name={iconName}
          aria-hidden="true"
        ></qz-icon>
        <div className='modal-content__label'>{label}</div>
        <div className='modal-content__wrap'>{itemData}</div>
      </div>
    );
    return html;
  }

  const modalBoxItemMobile = (iconName, label, itemData) => {
    let html = (
      <div className='modal-box__item flex flex-row justify-between'>
        <div className='flex gap-2'>
          <qz-icon
            color="brand-fg"
            width="24"
            height="24"
            name={iconName}
            aria-hidden="true"
          ></qz-icon>
          <div className='modal-content__label'>{label}</div>
        </div>
        <div className='modal-content__wrap'>{itemData}</div>
      </div>
    );
    return html;
  }

  const printGender = (itemData) => {
    let gendertext;
    if (itemData?.includes('F')) {
      gendertext = Drupal.t('apw.dashboard.profile.female');
    } else {
      gendertext = Drupal.t('apw.dashboard.profile.male');
    }

    return gendertext;
  }

  const right_accordion_item = (label, field, isOpen) => {
    let html = (
      <qz-accordion
        class='modal-box modal-box--message laptop-on-second-col'
        variant="user"
        is-open={isOpen ? 'is-open' : undefined}
      >
        <div
          data-part="invoker" className='modal-box__header'
        >
          <button className='h4'>
            {label}
            <span opener="" aria-hidden="true">{Drupal.t('apw.dashboard.profile.see_all')}</span>
            <qz-icon name="minus" color="gray" closer="" aria-hidden="true"></qz-icon>
          </button>
        </div>
        <div data-part="content" className='modal-box__content'>
          <p>{field}</p>
        </div>
      </qz-accordion>
    );
    return html;
  }

  const isFamily = data.type === 'family';
  const userIsFamily = window.drupalSettings?.tinode.is_family;
  const userHasFullAccess = (userIsFamily && window.drupalSettings?.tinode.is_premium) || !userIsFamily;
  const isOwnProfile = state?.ownProfile?.profile === data.profile;

  const isAllNationalities = data?.nationality_aupair?.[0]?.label === '- All nationalities -';

/* Important to force the translation of the keys */
  const getAnswerRateTranslation = (key) => {
    if (key === 'apw_profile_answer_rate_minutes') {
      return (Drupal.t('apw_profile_answer_rate_minutes'));
    }
    else if (key === 'apw_profile_answer_rate_hours') {
      return (Drupal.t('apw_profile_answer_rate_hours'));
    }
    else if (key === 'apw_profile_answer_rate_days') {
      return (Drupal.t('apw_profile_answer_rate_days'));
    }
    return (Drupal.t('apw.dashboard.profile.key_not_found'));
  }
  let complain_url = () => {
    const isOwnProfile = state?.ownProfile?.profile === data.profile;
    let mode = null;
    let url = null;

    if (!isOwnProfile) {
      mode = 'user_profile';
      url = `/${language}/contact-us/report-profile?a=` + data.profile;
    }

    if (!mode) return null;

    let html = (
      <div className='modal-box modal-box--complaint-form laptop-on-second-col'>
        <div className='modal-box__content'>
          <div className='modal-content__label'>
            <a class="complaint-link" href={url} target="_blank" rel="noopener noreferrer">{Drupal.t('apw.dashboard.profile.complaint_form')}</a>
          </div>
        </div>
      </div>
    );
    return html;
  }

  let userType;

  if (!isFamily) {
    userType = 'aupair';
  } else if (window.drupalSettings?.tinode.is_premium) {
    userType = 'premium family';
  } else {
    userType = 'family';
  }

  const getBoxInfo = () => {
    if (userType === 'aupair')
      return (
        <> </>
      );
    else if (userType === 'premium family') {

      const activeUntil = typeof data.premium_until === 'number'
        ? new Date(data.premium_until).toLocaleDateString()
        : null;
      return (
        <>
          <div className='own_card-user__status'>
            <span>
              <div className='card-user__account-info__title'>
                <span>
                  {Drupal.t('apw.dashboard.profile.premium_account')}
                </span>
                <qz-icon name="verified" slot="start"></qz-icon>
              </div>
              {activeUntil &&
                <div>
                  {Drupal.t('apw.dashboard.profile.active_until @date', {
                    '@date': activeUntil
                  })}
                </div>
              }
            </span>
          </div>
        </>
      )
    }
    else if (userType === 'family') {
      return (
        <>
          <div className='own_card-user__suscribe'>
            <div className='card-user__account-info__title'>{Drupal.t('apw.dashboard.profile.basic_account')}</div>
            <qz-link href={hrefPremium} button>
              <qz-icon name="verified" slot="start"></qz-icon>
              {Drupal.t('apw.dashboard.profile.upgrade_premium')}

              <span slot="a11y">Verified</span>
            </qz-link>
          </div>
        </>
      )
    }
  }

  if (!data || isValidating || isLoading) {
    return <ProfileSkeleton />;
  }
  const profileLinks = {
    es: '/es/mi-aupairworld/perfil/datos-personales',
    fr: '/fr/mon-aupairworld/profil/mes-informations',
    it: '/it/il-mio-aupairworld/profilo/dati-personali',
    de: '/de/mein-aupairworld/profil/ueber-mich',
    nl: '/nl/mijn-aupairworld/profiel/over-mij',
    en: '/en/my-aupairworld/profile/about-me',
  };
  const href_profile = profileLinks[language] || '/en/my-aupairworld/profile/about-me';



  // selected
  const lockSelected = data?.selection_group_status === "open";

  // selected aupairs additional info
  const check = (val) => {
    return val === "Yes" ?
    <div className="flex items-center">
            <qz-icon class="mr-2" width="16" height="16" name="Yes"></qz-icon><span>{Drupal.t('apw.dashboard.additional_information.yes')}</span>
    </div> :
    <div className="flex items-center">
            <qz-icon class="mr-2" width="20" height="20" name="No"></qz-icon><span>{Drupal.t('apw.dashboard.additional_information.no')}</span>
    </div>
  };
  const wsSelectedAupair = data?.ws_selected_aupairs && JSON.parse(data.ws_selected_aupairs);
  const wsSelectedAupairPersonality = data?.ws_selected_aupairs_personality && JSON.parse(data.ws_selected_aupairs_personality);

    const selectedLanguages = () => {
      const afrikaans = wsSelectedAupair?.skill_afrikaans;
      const goodEnglishForGermany = wsSelectedAupair?.english_skills;
      const goodEnglishForNetherlands = wsSelectedAupair?.english_speaking_skills_netherlands;
      const childcareExp = wsSelectedAupair?.childcare_experience;
      const langCert = wsSelectedAupair?.german_language_certificate;
      const langCertDetails = wsSelectedAupair?.level_language_certificate;
      const english = () =>    <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="flex">
            <qz-icon class="mr-2" name="country_united_kingdom"></qz-icon>
            <span className="bold">{`${Drupal.t('apw.dashboard.additional_information.english')}: ${Drupal.t('apw.dashboard.additional_information.good_speaking_skills')}`}</span> {afrikaans}
          </div>
                                 {goodEnglishForNetherlands !== '' ? check(goodEnglishForNetherlands) : check(goodEnglishForGermany)}
        </div>

    return (
      <>
          { afrikaans !== '' &&
        <div className="grid grid-cols-2 gap-4 mt-2">
            <div className="flex">
            <qz-icon class="mr-2" name="country_south_africa"></qz-icon>
            <span className="bold">{`${Drupal.t('apw.dashboard.additional_information.afrikaans')}: ${Drupal.t('apw.dashboard.additional_information.good_speaking_skills')}`}</span> {afrikaans}
          </div>
          {check(afrikaans)}
        </div>}
        {english()}
        {langCert === "Yes" && <div className="grid grid-cols-2 gap-4 mt-2">
                                 <div className="flex">
                                   <qz-icon class="mr-2" name="certificate"></qz-icon>
                                   <span className="bold">{`${Drupal.t('apw.dashboard.additional_information.language_certificate.title')}: ${Drupal.t('apw.dashboard.additional_information.language_certificate.text')}`}</span> {langCert}
                                 </div>
                                 <div>
                                   <qz-icon class="mr-2" width="16" height="16" circle circle-fill-color="status-success-light" color="status-success" name="check"></qz-icon><span>{langCertDetails}</span>
                                 </div>
                               </div>}
      </>);
      };

  const otherSkills = () => {
      const bike = wsSelectedAupair?.bicycle;
      const swim = wsSelectedAupair?.swim;

     return (
      <>
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex">
            <qz-icon class="mr-2" name="bike"></qz-icon>
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.bike')}</span>
          </div>
          {check(bike)}
        </div>
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex">
            <qz-icon class="mr-2" name="swimming"></qz-icon>
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.swim')}</span>
          </div>
          {check(swim)}
        </div>
      </>);

  }

  const medicalCondition = () => {
    const medical = wsSelectedAupair?.medical_conditions_allergies;
    const medicalDetails = wsSelectedAupair?.specify_medical_condition_allergy;

     return (
      <>
        <div className={`${isMobile ? "mb-2" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.medical_text')}</span>
          </div>
          <div>
            <span>
              <span>
                {medical === "Yes" ? Drupal.t('apw.dashboard.additional_information.yes') : Drupal.t('apw.dashboard.additional_information.no')}
              </span>
              <span>
                {medical === "Yes" && `, (${medicalDetails})`}
              </span>
            </span>
          </div>
        </div>
      </>);
 };

const childcareExperience = () => {
      const experience = wsSelectedAupair?.childcare_experience;

     return (
      <>
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.childcare_experience.text')}</span>
          </div>
          <div>
            {check(experience)}
          </div>
        </div>
      </>);
 };

const contact = () => {
      const contact = data.contact_options;

     return (
      <>
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex">
            <span>{Drupal.t('apw.dashboard.additional_information.contact.text')}</span>
          </div>
          <div>
            <qz-icon class="mr-2" width="16" height="16" circle circle-fill-color="status-success-light" color="status-success" name="check"></qz-icon>
              <span className="bold">
                {contact === "email" ? Drupal.t('apw.dashboard.additional_information.contact.email') : Drupal.t('apw.dashboard.additional_information.contact.phone')}
              </span>
          </div>
        </div>
      </>);
 };

  const educationalBackground = () => {
const education = wsSelectedAupairPersonality?.educational_background;

     return (
      <>
        <div className={`${isMobile ? "" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold" >{Drupal.t('apw.dashboard.additional_information.educational_background.text')}</span>
          </div>
          <div>
            {education}
          </div>
        </div>
      </>);
 };

 const pets = () => {
      const pets = wsSelectedAupairPersonality?.like_pets;
      const stay = wsSelectedAupairPersonality?.stay_with_family_with_pets;
      const care = wsSelectedAupairPersonality?.take_care_of_pets;

     return (
      <>
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.pets.like')}</span>
          </div>
          {check(pets)}
        </div>
        <div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.pets.stay')}</span>
          </div>
          {check(stay)}
        </div>
<div className="grid grid-cols-2 gap-4 mt-2">
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.pets.care')}</span>
          </div>
          {check(care)}
        </div>
      </>);
 };

  const dietryRequirement = () => {
    const diet = wsSelectedAupairPersonality?.diet;
    const dietryDetails = wsSelectedAupairPersonality?.which_one_diet;

     return (
      <>
        <div className={`${isMobile ? "" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.diet.text')}</span>
          </div>
          <div>
            <span>
              <span>
                {diet === "Yes" ? Drupal.t('apw.dashboard.additional_information.yes') : Drupal.t('apw.dashboard.additional_information.no')}
              </span>
              <span>
                {diet === "Yes" && `, (${dietryDetails})`}
              </span>
            </span>
          </div>
        </div>
      </>);
 };

  const religion = () => {
const religion = wsSelectedAupairPersonality?.religion;

     return (
      <>
        <div className={`${isMobile ? "" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.religion.text')}</span>
          </div>
          <div>
            {religion}
          </div>
        </div>
      </>);
 };

  const aboutMe = () => {
    const threeWords = wsSelectedAupairPersonality?.three_words;
    const out = wsSelectedAupairPersonality?.going_out_or_staying_home;
    const expectations = wsSelectedAupairPersonality?.expectations;
    const experienceAbroad = wsSelectedAupairPersonality?.experiences_abroad;
    const experienceAbroadDetails = wsSelectedAupairPersonality?.please_specify_experiences_abroad;
    const dayWithChildren = wsSelectedAupairPersonality?.a_day_with_the_children;
    const instrument = wsSelectedAupairPersonality?.musical_instruments;
    const whichInstrument = wsSelectedAupairPersonality?.which_ones_musical_instruments;
    const hobbies = wsSelectedAupairPersonality?.hobbies;
    
     return (
      <>
        <div className={`${isMobile ? "mb-2" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.about_me.three_words')}</span>
          </div>
          <div>
            {threeWords}
          </div>
        </div>
        <div className={`${isMobile ? "mb-2" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.about_me.out_or_home')}</span>
          </div>
          <div>
            {out}
          </div>
        </div>
        <div className={`${isMobile ? "mb-2" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.about_me.expectations')}</span>
          </div>
          <div>
            {expectations}
          </div>
        </div>
        <div className={`${isMobile ? "mb-2" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.about_me.experience_abroad.text')}</span>
          </div>
          <div>
            <span>
              <span>
                {experienceAbroad === "Yes" ? Drupal.t('apw.dashboard.additional_information.yes') : Drupal.t('apw.dashboard.additional_information.no')}
              </span>
              <span>
                {experienceAbroad === "Yes" && `, (${experienceAbroadDetails})`}
              </span>
            </span>
          </div>
        </div>
        <div className={`${isMobile ? "mb-2" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.about_me.day_with_children')}</span>
          </div>
          <div>
            {dayWithChildren}
          </div>
        </div>
        <div className={`${isMobile ? "mb-2" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.instrument.text')}</span>
          </div>
          <div>
            <span>
              <span>
                {instrument === "Yes" ? Drupal.t('apw.dashboard.additional_information.yes') : Drupal.t('apw.dashboard.additional_information.no')}
              </span>
              <span>
                {instrument === "Yes" && `, (${whichInstrument})`}
              </span>
            </span>
          </div>
        </div>
        <div className={`${isMobile ? "mb-2" : "grid grid-cols-2 gap-4 mt-2"}`}>
          <div className="flex">
            <span className="bold">{Drupal.t('apw.dashboard.additional_information.about_me.hobbies')}</span>
          </div>
          <div>
            {hobbies}
          </div>
        </div>
      </>);
  };


  return (
    <>

      <button className="hidden" slot="opener" id="modal-opener">open modal</button>
            <qz-section ref={modalNode}>
        {( Object.keys(data).length > 0) ? (
          <>
            {notValidUser && <div>{Drupal.t('apw.dashboard.profile.not_valid_user')}</div>}
            {!notValidUser && <div className='modal-profile'>

              <div className='modal-profile__left'>
                {!isDesktop &&
                  <Alerts showDrupalMessages={false} />
                }
                <div className='modal-box--card'>
                  {isOwnProfile &&

                    <ProfileCard
                      variant="own-user"
                      userType={userType}
                      profileId={data.profile}
                      activityLevel={activity(data.activity_level)}
                      label={`${data.name_first} ${data.name_last}`}
                      familyAccountInfo={getBoxInfo()}
                      profileImageAlt={data?.picture?.[0]?.alt}
                      profileImageUri={data?.picture?.[0]?.uri}
                    />
                  }
                  {!isOwnProfile &&
                    <ProfileCard
                      variant="user-modal"
                      selected={selected}
                      profileId={data.profile}
                      activityLevel={activity(data.activity_level)}
                      label={`${data.name_first} ${data.name_last}`}
                      redirectToConversation={props.redirectToConversation}
                      profileIsHidden={data?.interaction?.hidden}
                      profileIsFavorite={data?.interaction?.favorite}
                      profileIsPreferred={data?.interaction?.preferred}
                      profileHasConversation={data?.interaction?.has_conversation}
                      profileNote={data?.interaction?.note}
                      profileMotivationLetter={data?.interaction?.motivation_letter}
                      profileIsOnline={data?.interaction?.online}
                      profileImageAlt={data?.picture?.[0]?.alt}
                      profileImageUri={data?.picture?.[0]?.uri}
                      onFavoritesAlert={onFavoritesAlert}
                      onPreferredAlert={onPreferredAlert}
                      uid={data?.id}
                      hideMessageButton={!isDesktop ? true : false}
                      preferred={!lockSelected}
                    />
                  }
                </div>

                <div className='modal-box modal-box--mobile modal-box--profile-info'>
                  <div className='modal-box__header'>
                    <div className='h4'>
                      <qz-icon width="24" height="24" circle circle-fill-color="primary" name="dashboard_palette"
                               aria-hidden="true"></qz-icon>
                      {Drupal.t('apw.dashboard.profile.profile_info')}
                    </div>
                  </div>
                  <div className='modal-box__content grid'>
                    {isFamily &&
                      <div className='modal-box__item flex flex-row justify-between'>
                        <div className='flex gap-2'>
                          <qz-icon color="brand-fg" width="24" height="24" name="dashboard_location" aria-hidden="true"></qz-icon>
                          <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.location')}</div>
                        </div>
                        <div className='modal-content__wrap'>
                          {data.region?.includes('b') && <>{Drupal.t('apw.dashboard.profile.location.in_big_cities')}</>}
                          {data.region?.includes('c') && <>{Drupal.t('apw.dashboard.profile.location.in_country')}</>}
                          {data.region?.includes('s') && <>{Drupal.t('apw.dashboard.profile.location.in_small_town')}</>}<br />
                          <span className='inline-block mx-1'>{Drupal.t('apw.dashboard.profile.location.in')}</span>
                          {data.country_family?.[0]?.label}
                          {data.address_region &&
                            <>
                              ,<br />
                              {data.address_region}
                            </>
                          }
                        </div>
                      </div>
                    }
                    {(data.nationality_family || data.nationality_aupair) &&
                      <>
                        {modalBoxItemMobile('dashboard_flag', Drupal.t('apw.dashboard.profile.nationality'), isFamily ? data.nationality_family?.[0]?.label : data.nationality_aupair?.[0]?.label)}
                      </>
                    }
                    {!isFamily && data.age &&
                      <>
                        {modalBoxItemMobile('dashboard_age', Drupal.t('apw.dashboard.profile.age'), data.age)}
                      </>
                    }
                    {!isFamily && data.gender &&
                      <>
                        {modalBoxItemMobile('dashboard_gender', Drupal.t('apw.dashboard.profile.gender'), printGender(data.gender))}
                      </>
                    }
                    {!isFamily && data.country_aupair?.length > 0 &&
                      <>
                        {modalBoxItemMobile('dashboard_location', Drupal.t('apw.dashboard.profile.living_in'), data.country_aupair?.[0]?.label)}
                      </>
                    }
                    {!isFamily && data.language_native &&
                      <>
                        {modalBoxItemMobile('dashboard_globe', Drupal.t('apw.dashboard.profile.native_language'), nativeLanguages())}
                      </>
                    }
                    {data.start_date_min_real &&
                      <div className='modal-box__item flex flex-row justify-between'>
                        <div className='flex gap-2'>
                          <qz-icon color="brand-fg" width="24" height="24" name="dashboard_timer"
                                   aria-hidden="true"></qz-icon>
                          <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.availability')}</div>
                        </div>
                        <div className='modal-content__wrap flex flex-col text-right'>
                          <div>{formatUnixPeriod(data.start_date_min_real)} - {formatUnixPeriod(data.start_date_max)}</div>
                          <div>{formatDuration(data.duration_min, data.duration_max)}</div>
                        </div>
                      </div>
                    }
                    {isFamily &&
                      <div className='modal-box__item flex flex-row justify-between'>
                        <div className='flex gap-2'>
                          <qz-icon color="brand-fg" width="24" height="24" name="dashboard_users" aria-hidden="true"></qz-icon>
                          <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.children_label')}</div>
                        </div>
                        <div className='modal-content__wrap'>
                          {data.number_children &&
                            <>
                              {Drupal.formatPlural(
                                data.number_children,
                                '@count apw.dashboard.profile.child',
                                '@count apw.dashboard.profile.children'
                              )},
                            </>
                          }
                          {(data.children_age_min != null && data.children_age_max != null) && data.number_children > 1 &&
                            <span className='ml-1'>
                              {data.children_age_min} - {data.children_age_max} {Drupal.t('apw.dashboard.profile.years')}
                            </span>
                          }
                          {data.number_children === 1 &&
                            <span className='ml-1'>
                              {Drupal.formatPlural(
                                data.children_age_min,
                                '@count apw.dashboard.profile.year',
                                '@count apw.dashboard.profile.years'
                              )}
                            </span>
                          }
                        </div>
                      </div>
                    }
                    {!isFamily &&
                    <>
                        {modalBoxItemMobile('dashboard_alt', Drupal.t('apw.dashboard.profile.language_skills'), languages())}
                    </>
                    }
                    {data.answer_rate &&
                    <>
                        {modalBoxItemMobile('dashboard_answer_rate', Drupal.t('apw.dashboard.profile.answer_rate'), getAnswerRateTranslation(data.answer_rate))}
                    </>
                    }
                    {data.profile &&
                    <>
                        {modalBoxItemMobile('dashboard_profile_number', Drupal.t('apw.dashboard.profile.profile_number'), data.profile)}
                    </>
                    }
                    {data.login &&
                    <>
                        {modalBoxItemMobile('dashboard_last_login', Drupal.t('apw.dashboard.profile.last_login'), formatTimestamp(data.login))}
                    </>
                    }
                  </div>
                </div>
                {selected && !isFamily && isMobile && wsSelectedAupair &&
                 <div className='modal-box modal-box--mobile modal-box--profile-info'>
                   <div className='modal-box__header'>
                     <div className='h4'>
                       <qz-icon width="24" height="24" circle circle-fill-color="primary" name="chat_line"
                                aria-hidden="true"></qz-icon>
                       {Drupal.t('apw.dashboard.additional_information.additional_information')}
                     </div>
                 </div>



                   <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <div className="modal-box__title-mobile">
                     <qz-icon color="brand-fg" width="24" height="24" name="chat_round"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label ml-2'>{Drupal.t('apw.dashboard.additional_information.language_skills')}</div>
                     </div>
                     <div className='modal-content__wrap'>{selectedLanguages()}</div>
                   </div>

                   <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <div className="modal-box__title-mobile">
                     <qz-icon color="brand-fg" width="24" height="24" name="crown"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label ml-2'>{Drupal.t('apw.dashboard.additional_information.other_skills')}</div>
                       </div>
                     <div className='modal-content__wrap'>{otherSkills()}</div>
                   </div>

                   <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <div className="modal-box__title-mobile">
                     <qz-icon color="brand-fg" width="24" height="24" name="medical"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label ml-2'>{Drupal.t('apw.dashboard.additional_information.medical_condition')}</div>
                   </div>
                     <div className='modal-content__wrap'>{medicalCondition()}</div>
                   </div>
                   <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <div className="modal-box__title-mobile">
                     <qz-icon color="brand-fg" width="24" height="24" name="body"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label ml-2'>{Drupal.t('apw.dashboard.additional_information.childcare_experience')}</div>
                       </div>
                     <div className='modal-content__wrap'>{childcareExperience()}</div>
                   </div>
                   {/* Contact details temporarily disabled */}
                   {/*<div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <qz-icon color="brand-fg" width="24" height="24" name="chat"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.contact')}</div>
                     <div className='modal-content__wrap'>{contact()}</div>
                     </div> */}
                  {selected && !isFamily && isMobile && wsSelectedAupairPersonality &&
                    <>
                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <div className="modal-box__title-mobile">
                        <qz-icon color="brand-fg" width="24" height="24" name="chat_round"
                                 aria-hidden="true"></qz-icon>
                        
                        <div className='modal-content__label ml-2'>{Drupal.t('apw.dashboard.additional_information.educational_background.title')}</div>
                   </div>
                        <div className='modal-content__wrap'>{educationalBackground()}</div>
                      </div>

                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <div className="modal-box__title-mobile">
                        <qz-icon color="brand-fg" width="24" height="24" name="chat_round"
                                 aria-hidden="true"></qz-icon>
                        
                        <div className='modal-content__label ml-2'>{Drupal.t('apw.dashboard.additional_information.pets.title')}</div>
                   </div>
                        <div className='modal-content__wrap'>{pets()}</div>
                      </div>
                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                        <div className="modal-box__title-mobile">
                          <qz-icon color="brand-fg" width="24" height="24" name="chat_round"
                                   aria-hidden="true"></qz-icon>
                          
                          <div className='modal-content__label ml-2'>{Drupal.t('apw.dashboard.additional_information.diet.title')}</div>
                        </div>
                        <div className='modal-content__wrap'>{dietryRequirement()}</div>
                      </div>
                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <div className="modal-box__title-mobile">
                        <qz-icon color="brand-fg" width="24" height="24" name="chat_round"
                                 aria-hidden="true"></qz-icon> <div className='modal-content__label ml-2'>{Drupal.t('apw.dashboard.additional_information.religion.title')}</div>
                   </div>
                        <div className='modal-content__wrap'>{religion()}</div>
                      </div>
                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <div className="modal-box__title-mobile">
                        <qz-icon color="brand-fg" width="24" height="24" name="chat_round"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label ml-2'>{Drupal.t('apw.dashboard.additional_information.about_me.title')}</div>
                   </div>
                        <div className='modal-content__wrap'>{aboutMe()}</div>
                      </div>
                    </>}
                   
                 </div>
                }
                
                {data.pictures?.length > 0 &&
                  <div className='modal-box modal-box--more-pic'>
                    <div className='modal-box__header'>
                      <div className='h4'>
                        <qz-icon width="24" height="24" circle circle-fill-color="primary" name="dashboard_album"
                                 aria-hidden="true"></qz-icon>
                        {Drupal.t('apw.dashboard.profile.more_pictures')}
                      </div>
                    </div>
                    <div className='modal-box__content'>
                      {data.pictures.map((img, i) => <img onClick={() => {
                        setOpen(true);
                        setIndex(i);
                      }} src={img.uri} alt={img.alt}/>)}
                      <Lightbox
                        plugins={[Captions]}
                        index={index}
                        open={open}
                        close={() => setOpen(false)}
                        slides={data.pictures.map(picture => ({
                          description: picture.alt,
                          src: picture.uri
                        }))}
                      />
                    </div>
                  </div>
                }
                {isFamily &&
                  <div className='modal-box modal-box--searching-for'>
                    <div className='modal-box__header'>
                      <div className='h4'>
                        <qz-icon width="24" height="24" circle circle-fill-color="primary" name="dashboard_health"
                                 aria-hidden="true"></qz-icon>
                        {Drupal.t('apw.dashboard.profile.searching_for')}
                      </div>
                    </div>
                    <div className='modal-box__content'>
                      <div className='modal-box__content'>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.family_searching_gender')}</div>
                        <div className='modal-content__wrap'>
                          {data.gender?.includes('F') &&
                            <qz-badge variant="label">{Drupal.t('apw.dashboard.profile.female')}</qz-badge>}
                          {data.gender?.includes('M') &&
                            <qz-badge variant="label">{Drupal.t('apw.dashboard.profile.male')}</qz-badge>}
                        </div>
                      </div>
                      <div className='modal-box__content'>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.age')}</div>
                        <div className='modal-content__wrap'>
                          {(data.aupair_age_min || data.aupair_age_max) &&
                            <qz-badge variant="label">
                              { data.aupair_age_min } { data.aupair_age_max && data.aupair_age_max !== data.aupair_age_min ? ` - ${data.aupair_age_max}` : ''}
                            </qz-badge>
                          }
                        </div>
                      </div>
                      <div className='modal-box__content'>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.user_languages')}</div>
                        <div className='modal-content__wrap'>
                          {data.language_basic?.length === 25 || !data.language_basic?.length ?
                            <qz-badge variant="label">{Drupal.t('apw.dashboard.profile.no_language_required')}</qz-badge> :
                            <>
                              {data.language_basic.map(item => (<qz-badge variant="label">{item.label}</qz-badge>))}
                            </>
                          }
                        </div>
                      </div>
                      <div className='modal-box__content'>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.from')}</div>
                        <div className='modal-content__wrap'>
                          {isAllNationalities || !data?.nationality_aupair.length ?
                            <qz-badge
                              variant="label">{Drupal.t('apw.dashboard.profile.all_countries')}</qz-badge> : data.nationality_aupair &&
                            <>
                              {data.nationality_aupair.map(item => (
                                <qz-badge variant="label">{item.label}</qz-badge>))}
                            </>
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                }
                {!isFamily &&
                  <div className='modal-box modal-box--searching-for'>
                    <div className='modal-box__header'>
                      <div className='h4'>
                        <qz-icon width="24" height="24" circle circle-fill-color="primary" name="dashboard_health"
                                 aria-hidden="true"></qz-icon>
                        {Drupal.t('apw.dashboard.profile.im_searching_for')}
                      </div>
                    </div>
                    <div className='modal-box__content'>
                      <div className='modal-box__item'>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.countries_to_work')}</div>
                        <div className='modal-content__wrap'>
                          {data.country_family?.length && data.country_family.map((country) =>
                            <qz-badge variant="label-flag">
                              <qz-icon width="16" height="16"
                                       name={`country_${country.label.toLowerCase().split(' ').join('_')}`}></qz-icon>
                              {country.label}</qz-badge>
                          )
                          }
                        </div>
                      </div>
                      <div className='modal-box__item'>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.city_preference')}</div>
                        <div className='modal-content__wrap'>
                          {data.region?.includes('b') &&
                            <qz-badge variant="label">{Drupal.t('apw.dashboard.profile.city_preference.big_cities')}</qz-badge>}
                          {data.region?.includes('c') &&
                            <qz-badge variant="label">{Drupal.t('apw.dashboard.profile.city_preference.country')}</qz-badge>}
                          {data.region?.includes('s') &&
                            <qz-badge variant="label">{Drupal.t('apw.dashboard.profile.city_preference.small_town')}</qz-badge>}
                        </div>
                      </div>
                      <div className='modal-box__item'>
                        <div
                          className='modal-content__label'>{Drupal.t('apw.dashboard.profile.children_age')}</div>
                        <div className='modal-content__wrap'>
                          <qz-badge
                            variant="label">{child_ages(data.children_age_min, data.children_age_max, data.number_children)}</qz-badge>
                        </div>
                      </div>
                    </div>
                  </div>
                }

                <div className='modal-box modal-box--related-info laptop-on-second-col'>
                  <div className='modal-box__header'>
                    <div className='h4'>
                      <qz-icon width="24" height="24" circle circle-fill-color="primary" name="dashboard_user"
                               aria-hidden="true"></qz-icon>
                      {Drupal.t('apw.dashboard.profile.related_info')}
                    </div>
                  </div>
                  <div className='modal-box__content'>
                    {!isFamily &&
                      <>
                        {related_data_item(Drupal.t('apw.dashboard.profile.smoker'), data.smoker_aupair)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.famliy_smoker'), data.smoker_family)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.driving_licence'), data.driver)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.housework'), data.housework)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.special_needs'), data.special_needs)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.single_parent'), data.single_parent)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.diet'), data.diet)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.experience'), data.experience)}
                      </>
                    }
                    {isFamily &&
                      <>
                        {related_data_item(Drupal.t('apw.dashboard.profile.family.accept_smoker'), data.smoker_aupair)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.family.smoker'), data.smoker_family)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.family.driver_required'), data.driver)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.family.hausework_required'), data.housework)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.family.previous_aupair'), data.experience)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.family.children_with_special_needs'), data.special_needs)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.family.single_parent'), data.single_parent)}
                        {related_data_item(Drupal.t('apw.dashboard.profile.family.has_pets'), data.pets)}
                      </>
                    }
                  </div>
                </div>
                {data.has_references &&
                  <>
                    <div className='modal-box modal-box--references laptop-on-second-col'>
                      <div className='modal-box__header'>
                        <div className='h4'>
                          <qz-icon width="24" height="24" circle circle-fill-color="primary" name="dashboard_reference"
                                  aria-hidden="true"></qz-icon>
                          {Drupal.t('apw.dashboard.profile.references')}
                        </div>
                      </div>
                      <div className='modal-box__content'>
                          <span className='modal-box__item modal-box__item--title'>
                             {isFamily &&
                              Drupal.t('@name apw.dashboard.profile.family_references', {
                                '@name': data.name_first
                              })
                             }
                             {!isFamily && userHasFullAccess &&
                              Drupal.t('@name apw.dashboard.profile.aupair_references', {
                                '@name': data.name_first
                              })
                             }
                             {!isFamily && !userHasFullAccess &&
                              Drupal.t('@name apw.dashboard.profile.aupair_references_restricted', {
                                '@name': data.name_first
                              })
                             }
                          </span>
                        {(userHasFullAccess || (!userHasFullAccess && isFamily)) &&
                          data.references.map((item) => {
                            return (
                              <>
                                <qz-link class='modal-box__item' href={item.uri} target='_blank'>
                                  <qz-icon class='mr-2' slot="start" width="20" height="20" name="document"></qz-icon>
                                  <span>{item.label}</span>
                                </qz-link>
                              </>
                            )
                            })

                        }
                        {!userHasFullAccess && !isFamily &&
                          <qz-link href={hrefPremium} button>
                            {Drupal.t('apw.dashboard.profile.upgrade_premium')}
                          </qz-link>
                        }
                      </div>
                    </div>
                  </>
                }
                {!isMobile &&
                  <>
                    {complain_url()}
                  </>
                }
              </div>
              <div className='modal-profile__right relative'>
                {isDesktop &&
                  <Alerts showDrupalMessages={false} />
                }
                {isOwnProfile &&
                  <qz-link button href={href_profile} class="modal_edit_profile">
                    <qz-icon class='mr-2' slot="start" width="20" height="20" name="edit-profile"></qz-icon>
                    <span>{Drupal.t('apw.dashboard.profile.edit_profile')}</span>
                  </qz-link>
                }
                {!isOwnProfile && !isDesktop && !lockSelected &&
                  < qz-button
                    slot="action"
                    onClick={() => props.redirectToConversation(data.profile)}
                    button=""
                    usercard=""
                    block=""
                    class="modal_message modal_message--visible"
                  >
                    {Drupal.t('apw.dashboard.profile_card.card.message')}

                    <qz-icon class='ml-2' slot="end" width="20" height="20" name="send"></qz-icon>
                    <span slot="a11y">Send</span>
                  </qz-button>
                }
                <div className='modal-box modal-box--desktop modal-box--profile-info'>
                  <div className='modal-box__header'>
                    <div className='h4'>
                      <qz-icon width="24" height="24" circle circle-fill-color="primary" name="dashboard_palette"
                               aria-hidden="true"></qz-icon>
                      {Drupal.t('apw.dashboard.profile.profile_info')}
                    </div>
                  </div>
                  <div className='modal-box__content grid laptop-grid-col-2'>
                    {isFamily &&
                      <div className='modal-box__item'>
                        <qz-icon color="brand-fg" width="24" height="24" name="dashboard_location"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.location')}</div>
                        <div className='modal-content__wrap'>
                          {data.region?.includes('b') && <>{Drupal.t('apw.dashboard.profile.location.in_big_cities')}</>}
                          {data.region?.includes('c') && <>{Drupal.t('apw.dashboard.profile.location.in_country')}</>}
                          {data.region?.includes('s') && <>{Drupal.t('apw.dashboard.profile.location.in_small_town')}</>}
                          <span className='inline-block mx-1'>{Drupal.t('apw.dashboard.profile.location.in')}</span>
                          {data.country_family?.[0]?.label}
                          {data.address_region &&
                            <>
                              ,<br />
                              {data.address_region}
                            </>
                          }
                        </div>
                      </div>
                    }
                    {isFamily && data.nationality_family &&
                      <>
                        {modalBoxItem('dashboard_flag', Drupal.t('apw.dashboard.profile.nationality'), data.nationality_family?.[0]?.label)}
                      </>
                    }
                    {!isFamily && data.age &&
                      <>
                        {modalBoxItem('dashboard_age', Drupal.t('apw.dashboard.profile.age'), data.age)}
                      </>
                    }
                    {!isFamily && data.gender &&
                      <>
                        {modalBoxItem('dashboard_gender', Drupal.t('apw.dashboard.profile.gender'), printGender(data.gender))}
                      </>
                    }
                    {!isFamily && data.country_aupair?.length > 0 &&
                      <>
                        {modalBoxItem('dashboard_location', Drupal.t('apw.dashboard.profile.living_in'), data.country_aupair?.[0]?.label)}
                      </>
                    }
                    {!isFamily && data.nationality_aupair &&
                      <div className='modal-box__item'>
                        <qz-icon color="brand-fg" width="24" height="24" name="dashboard_flag"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.nationality')}</div>
                        <div className='modal-content__wrap'>
                          {data.nationality_aupair?.[0]?.label}
                        </div>
                      </div>
                    }
                    {!isFamily && data.language_native &&
                      <div className='modal-box__item'>
                        <qz-icon color="brand-fg" width="24" height="24" name="dashboard_globe"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.native_language')}</div>
                        <div className='modal-content__wrap'>{nativeLanguages()}</div>
                      </div>
                    }
                    {data.start_date_min_real &&
                      <div className='modal-box__item'>
                        <qz-icon color="brand-fg" width="24" height="24" name="dashboard_timer"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.availability')}</div>
                        <div className='modal-content__wrap flex flex-col'>
                          <div>{formatUnixPeriod(data.start_date_min_real)} - {formatUnixPeriod(data.start_date_max)}</div>
                          <div>{formatDuration(data.duration_min, data.duration_max)}</div>
                        </div>
                      </div>
                    }
                    {isFamily &&
                      <div className='modal-box__item'>
                        <qz-icon color="brand-fg" width="24" height="24" name="dashboard_users"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.children_label')}</div>
                        <div className='modal-content__wrap'>
                          {data.number_children &&
                            <>
                              {Drupal.formatPlural(
                                data.number_children,
                                '@count apw.dashboard.profile.child',
                                '@count apw.dashboard.profile.children'
                              )},
                            </>
                          }
                          {(data.children_age_min != null && data.children_age_max != null) && data.number_children > 1 &&
                            <span className='ml-1'>
                              {data.children_age_min} - {data.children_age_max} {Drupal.t('apw.dashboard.profile.years')}
                            </span>
                          }
                          {data.number_children === 1 &&
                            <span className='ml-1'>
                              {Drupal.formatPlural(
                                data.children_age_min,
                                '@count apw.dashboard.profile.year',
                                '@count apw.dashboard.profile.years'
                              )}
                            </span>
                          }
                        </div>
                      </div>
                    }
                    {!isFamily &&
                      <div className='modal-box__item'>
                        <qz-icon color="brand-fg" width="24" height="24" name="dashboard_alt"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.language_skills')}</div>
                        <div className='modal-content__wrap'>{languages()}</div>
                      </div>
                    }
                    {data.answer_rate &&
                      <div className='modal-box__item'>
                        <qz-icon color="brand-fg" width="24" height="24" name="dashboard_answer_rate"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.answer_rate')}</div>
                        <div className='modal-content__wrap'>{getAnswerRateTranslation(data.answer_rate)}</div>
                      </div>
                    }
                    {data.profile &&
                      <div className='modal-box__item'>
                        <qz-icon color="brand-fg" width="24" height="24" name="dashboard_profile_number"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.profile_number')}</div>
                        <div className='modal-content__wrap'>{data.profile}</div>
                      </div>
                    }
                    {data.login &&
                      <div className='modal-box__item'>
                        <qz-icon color="brand-fg" width="24" height="24" name="dashboard_last_login"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.profile.last_login')}</div>
                        <div className='modal-content__wrap'>{formatTimestamp(data.login)}</div>
                      </div>
                    }
                  </div>
                </div>

                {selected && !isFamily &&  wsSelectedAupair &&
                 <div className='modal-box modal-box--desktop modal-box--profile-info'>
                   <div className='modal-box__header'>
                     <div className='h4'>
                       <qz-icon width="24" height="24" circle circle-fill-color="primary" name="chat_line"
                                aria-hidden="true"></qz-icon>
                       {Drupal.t('apw.dashboard.additional_information.additional_information')}
                     </div>
                 </div>



                   <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <qz-icon color="brand-fg" width="24" height="24" name="chat_round"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.language_skills')}</div>
                     <div className='modal-content__wrap'>{selectedLanguages()}</div>
                   </div>

                   <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <qz-icon color="brand-fg" width="24" height="24" name="crown"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.other_skills')}</div>
                     <div className='modal-content__wrap'>{otherSkills()}</div>
                   </div>

                   <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <qz-icon color="brand-fg" width="24" height="24" name="medical"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.medical_condition')}</div>
                     <div className='modal-content__wrap'>{medicalCondition()}</div>
                   </div>
                   <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <qz-icon color="brand-fg" width="24" height="24" name="body"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.childcare_experience')}</div>
                     <div className='modal-content__wrap'>{childcareExperience()}</div>
                   </div>
                 {/* Contact details are temporarily disabled */}
                   {/*<div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                     <qz-icon color="brand-fg" width="24" height="24" name="chat"
                              aria-hidden="true"></qz-icon>

                     <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.contact')}</div>
                     <div className='modal-content__wrap'>{contact()}</div>
                     </div>*/}
                   {selected && !isFamily && wsSelectedAupairPersonality &&
                    <>
                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                        <qz-icon color="brand-fg" width="24" height="24" name="Educational_Background"
                                 aria-hidden="true"></qz-icon>
                        
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.educational_background.title')}</div>
                        <div className='modal-content__wrap'>{educationalBackground()}</div>
                      </div>

                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                        <qz-icon color="brand-fg" width="24" height="24" name="Pets"
                                 aria-hidden="true"></qz-icon>
                        
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.pets.title')}</div>
                        <div className='modal-content__wrap'>{pets()}</div>
                      </div>
                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                        <qz-icon color="brand-fg" width="24" height="24" name="Dietry_Requirements"
                                 aria-hidden="true"></qz-icon>
                        
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.diet.title')}</div>
                        <div className='modal-content__wrap'>{dietryRequirement()}</div>
                      </div>
                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                        <qz-icon color="brand-fg" width="24" height="24" name="Religion"
                                 aria-hidden="true"></qz-icon> <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.religion.title')}</div>
                        <div className='modal-content__wrap'>{religion()}</div>
                      </div>
                      <div className='modal-box__item mt-4 p-3 border-apws-gray-3 border-radius'>
                        <qz-icon color="brand-fg" width="24" height="24" name="About_me"
                                 aria-hidden="true"></qz-icon>
                        <div className='modal-content__label'>{Drupal.t('apw.dashboard.additional_information.about_me.title')}</div>
                        <div className='modal-content__wrap'>{aboutMe()}</div>
                      </div>
                    </>}
                 </div>
                }
                {data?.interaction?.motivation_letter && !isFamily ?
                  right_accordion_item(Drupal.t('apw.dashboard.profile.motivation_letter_title'), data?.interaction?.motivation_letter, true)
                  : data.dear_family ?
                  right_accordion_item(Drupal.t('apw.dashboard.profile.dear_family'), data.dear_family, true) : ''
                }
                {data.my_family &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.my_family'), data.my_family)
                }
                {data.personality &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.personality'), data.personality)
                }
                {data.cv &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.education'), data.cv)
                }
                {(!isFamily && data.freetime) &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.freetime'), data.freetime)
                }
                {data.childcare_experience &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.childcare_experience'), data.childcare_experience)
                }
                {data.language_experience &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.my_language_skills'), data.language_experience)
                }
                {data.motivation &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.motivation'), data.motivation)
                }
                {data.expectations &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.expectations'), data.expectations)
                }
                {/* Family part */}
                {data.dear_aupair &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.dear_aupair'), data.dear_aupair, true)
                }
                {data.our_family &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.our_family'), data.our_family)
                }
                {data.how_we_live &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.how_we_live'), data.how_we_live)
                }
                {data.our_region &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.our_region'), data.our_region)
                }
                {(isFamily && data.freetime) &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.family.freetime'), data.freetime)
                }
                {data.daily_routine &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.daily_routine'), data.daily_routine)
                }
                {data.job_description &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.job_description'), data.job_description)
                }
                {/* Both */}
                {data.other_things &&
                  right_accordion_item(Drupal.t('apw.dashboard.profile.other_things'), data.other_things)
                }
                {isMobile &&
                <>{complain_url()}</>
                }
              </div>
            </div>}
          </>
        ) : (<></>)}
      </qz-section>
    </>
  );
}
export default ProfileModal;
