import React, {useState, useEffect, Suspense, useRef} from 'react';
import useSWR from 'swr';
import {formatUnixPeriod, activity, formatDuration} from '../lib/utils.js';
import * as api from '../api/api.js';
import {ageRange} from '../lib/utils.js';
import Skeleton from "react-loading-skeleton";
import {useFavoritesAction, useDashboardState, useCsrfTokenAction} from '../../provider.jsx';
import "react-loading-skeleton/dist/skeleton.css";
import EmptyFavorites from './empty-favorites.jsx';
import CardSkeleton from '../skeletons/cardSkeleton.jsx';
import ProfileCard from "../widgets/profileCard.jsx";
import Alerts from './alerts.jsx';
const FavoritesCards = (props) => {
  const {callCsrfToken} = useCsrfTokenAction();
  const userIsFamily = window.drupalSettings?.tinode.is_family;
  const {state} = useDashboardState();
  const {
    data,
    error,
    isLoading,
    mutate
  } = useSWR(`${api.baseUrl}/${api.currentLang}${api.getFavoritesUrl}`, api.fetcher, {suspense: true});
  const isMobile = window.innerWidth <= 960;
  const [once, setOnce] = useState(true);

  // make sure interactions are updated with new data
  useEffect(() => setOnce(true), [data]);

  const onFilter = (data) => {
    if (
      !state?.favoritesFilters ||
      (
        (!state?.favoritesFilters?.countries || state.favoritesFilters.countries.length === 0) &&
        (!state?.favoritesFilters?.languages || state.favoritesFilters.languages.length === 0)
      )
    ) {
      return data?.favorites;
    }

    const filteredCountries = data?.favorites.filter(fav => {
      const countries = fav[`${userIsFamily ? 'nationality_aupair' : 'country_family'}`]
        ?.map(country => country.label);
      return countries?.some(country =>
        state?.favoritesFilters?.countries?.includes(country)
      );
    });

    const filteredLanguages = data?.favorites.filter(fav => {
      const languages = !userIsFamily
        ? fav.language_basic.map(language => language.label)
        : [
          ...fav.language_basic.map(language => language.label),
          ...fav.language_native.map(language => language.label),
          ...fav.language_good.map(language => language.label),
        ];
      return languages?.some(language =>
        state.favoritesFilters?.languages?.includes(language)
      );
    });

    return [...new Set([...filteredCountries, ...filteredLanguages])];
  };


  const [filteredData, setFilteredData] = useState(onFilter(data));

  useEffect(() => {
    setFilteredData(onFilter(data));
  }, [state.favoritesFilters, data]);

  const interactions = (ids, additive) => {

    if (state?.csrfToken && state.csrfToken !== '') {
      props.onInteractions(undefined, ids, additive);
    } else {
      api.getCsrfToken().then((tokenRes) => {
        if (tokenRes.status === 200 && tokenRes.data) {
          callCsrfToken(tokenRes.data);
          props.onInteractions(tokenRes.data, ids, additive);
        }
      });
    }
  };

  useEffect(() => {
    const chunkArray = (array, size) => {
      const result = [];
      for (let i = 0; i < array.length; i += size) {
        result.push(array.slice(i, i + size));
      }
      return result;
    };

    const sendChunks = async (data) => {
      const chunks = chunkArray(data, 20);
      for (const chunk of chunks) {
        await interactions(chunk.map(fav => String(fav.profile)), true);
      }
    };

    if (once && filteredData?.length > 0) {
      sendChunks(filteredData).then(() => {
        setOnce(false);
      });
    }
  }, [filteredData]);

  const {callFavorites} = useFavoritesAction();

  useEffect(() => {
    !isLoading && data && callFavorites(data?.favorites);
  }, []);

  const handleOpenModal = (id) => {
    props.openProfileModal(id, '/favorites');
  };

  return (data?.favorites?.length > 0 &&
    filteredData?.length > 0) ? (
      <>
        <div className="dashboard__header">
          <div className="dashboard__title">
            {`${filteredData.length} ${Drupal.t("apw.dashboard.favorites.favorites")}`}
          </div>
          <div className="favorites-view-icons">
            {isMobile &&
              <qz-button onClick={() => props.onHideMessagesView()} icon='' class="mr-3">
                <qz-icon name="filters"></qz-icon>
              </qz-button>
            }
          </div>
        </div>
        <div className="favorites-cards-container">
          {filteredData.map((favorite, i) => {
            const gender = (genderRaw) => genderRaw === 'F' ? Drupal.t('apw.dashboard.profile.female') : Drupal.t('apw.dashboard.profile.male');
            const information = favorite.type === 'family' ? `${favorite.number_children} ${favorite.number_children === 1 ? Drupal.t('apw.dashboard.easyfind.child') : Drupal.t('apw.dashboard.easyfind.children')} | ${ageRange(favorite.children_age_min, favorite.children_age_max, favorite.number_children)}` : `${favorite.age} years | ${gender(favorite.gender?.[0])}`;
            const nationality =  favorite.type !== 'family' && `${favorite.nationality_aupair?.[0]?.label}`;
            const country =  favorite.type === "family" && `${favorite.country_family?.[0]?.label}`;  
            return (
              <ProfileCard
                variant="user"
                key={`user-card-${favorite.profile})}`}
                profileId={favorite.profile}
                information={information}
                nationality={nationality}
                country={country}
                activityLevel={activity(favorite.activity_level)}
                label={`${favorite.name_first} ${favorite.name_last}`}
                period={`${formatUnixPeriod(favorite.start_date_min)} - ${formatUnixPeriod(favorite.start_date_max)}`}
                duration={`${formatDuration(favorite.duration_min, favorite.duration_max)}`}
                dearAupair={favorite.dear_aupair}
                dearFamily={favorite.dear_family}
                redirectToConversation={props.redirectToConversation}
                handleOpenProfileModal={handleOpenModal}
                uid={favorite.id}
                favoritesRef={props.favoritesRef}
              />)
          })}
        </div>
      </>
    ) : (
      <EmptyFavorites/>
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

const FavoritesView = (props) => {
  const {data, error} = useSWR(`${api.baseUrl}/${api.currentLang}${api.getFavoritesUrl}`, api.fetcher);
  const favoritesViewRef = useRef(null);

  // On mount, restore scroll position from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const scroll = params.get('scroll');
    if (scroll && favoritesViewRef.current) {
      favoritesViewRef.current.scrollTop = parseFloat(scroll);
    }
  }, []);
  const isMobile = window.innerWidth <= 960;
  return (
    <div className="favorites-view bg-theme-primary-100" ref={favoritesViewRef}>
      {isMobile && <Alerts forMobile={ true } onHideMessagesView={props.onHideMessagesView} showDrupalMessages={true} /> }
      <Suspense fallback={<FavoritesSkeleton/>}>
        <FavoritesCards
          onInteractions={props.onInteractions}
          openProfileModal={props.openProfileModal}
          redirectToConversation={props.redirectToConversation}
          onTopicSelected={props.onTopicSelected}
          onHideProfile={props.onHideProfile}
          onHideMessagesView={props.onHideMessagesView}
          favoritesRef={favoritesViewRef}
        />
      </Suspense>
    </div>);
};

export default FavoritesView;
