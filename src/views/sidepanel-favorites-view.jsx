import React, {useState, useEffect, Suspense} from 'react';
import Skeleton from "react-loading-skeleton";
import {useDashboardState, useFavoritesFiltersAction} from '../../provider.jsx';


const ButtonSkeleton = ({amount}) => {
  const loadButtons = Array(amount).fill(1);
  return loadButtons.map((_, i) => (
    <div className="button-skeleton" key={i}>
      <Skeleton count={1}/>
    </div>
  ));
};


const SidePanelFavorites = (props) => {

  const {callFavoritesFilters} = useFavoritesFiltersAction();

  const userIsFamily = window.drupalSettings?.tinode.is_family;

  const {state} = useDashboardState();

  const nationalities = userIsFamily ? state?.favorites && state.favorites.length > 0 && [...new Set(state.favorites?.map(fav => fav.nationality_aupair?.map(country => country.label)).flat())] : [];
  const countries = state && [...new Set(state.favorites?.map(fav => fav[`${userIsFamily ? 'nationality_aupair' : 'country_family'}`]?.map(country => country.label)).flat())];

  const languages = state?.favorites && state.favorites.length > 0 && userIsFamily ? [...new Set([...state.favorites?.map(fav => fav.language_basic.map(lang => lang.label)).flat(), state.favorites?.map(fav => fav.language_good?.map(lang => lang.label)).flat(), state.favorites?.map(fav => fav.language_native?.map(lang => lang.label)).flat()].flat())]
    :
    state && [...new Set(state.favorites?.map(fav => fav.language_basic.map(lang => lang.label)).flat().flat())];
  const availability = ['Immediately available', 'In 3 months', 'in 6 months', 'in 9 months'];
  const isMobile = window.innerWidth <= 960;

  const onSelectedContries = (country) => {
    if (!state.favoritesFilters?.countries) {
      callFavoritesFilters({...state.favoritesFilters, countries: [country]});
    } else {
      if (state.favoritesFilters?.countries.includes(country)) {
        callFavoritesFilters({
          ...state.favoritesFilters,
          countries: state.favoritesFilters?.countries.filter(item => item !== country)
        });
      } else {
        callFavoritesFilters({
          ...state.favoritesFilters,
          countries: [...state.favoritesFilters?.countries, country]
        });
      }
    }
    ;
  };

  const onSelectedLanguages = (language) => {
    if (!state.favoritesFilters?.languages) {
      callFavoritesFilters({...state.favoritesFilters, languages: [language]});
    } else {
      if (state.favoritesFilters?.languages.includes(language)) {
        callFavoritesFilters({
          ...state.favoritesFilters,
          languages: state.favoritesFilters?.languages.filter(item => item !== language)
        });
      } else {
        callFavoritesFilters({
          ...state.favoritesFilters,
          languages: [...state.favoritesFilters?.languages, language]
        });
      }
    }
  };


  useEffect(() => props.onTopicSelected('favorites'), []);

  return (
    <section className="favorites-sidebar-section">
      <span className="sidebar__label">
        {window.Drupal.t('apw.dashboard.favorites.countries')}
      </span>
      <div className="sidebar__filters">
        {!state?.favorites ?
          <ButtonSkeleton amount={3}/> :
          countries?.map((country, i) =>
            <qz-button
              size='label'
              dark={state?.favoritesFilters?.countries?.includes(country) ? '' : undefined}
              outline={!state?.favoritesFilters?.countries?.includes(country) ? '' : undefined}
              onClick={() => onSelectedContries(country)}
            >
              {`${country} (${state?.favorites.filter(favorite => favorite[userIsFamily ? 'nationality_aupair' : 'country_family']?.find(item => item.label === country)).length})`}
            </qz-button>
          )}
      </div>
      <qz-divider color="thin"/>
      {userIsFamily &&
        <>
          <span className="sidebar__label">
            {window.Drupal.t('apw.dashboard.favorites.languages')}
          </span>
          <div className="sidebar__filters">
            {!state?.favorites ?
              <ButtonSkeleton amount={3} /> :
              languages && languages.length > 0 && languages.map((language, i) =>
                <qz-button
                  dark={state?.favoritesFilters?.languages?.includes(language) ? '' : undefined}
                  outline={!state?.favoritesFilters?.languages?.includes(language) ? '' : undefined}
                  size='label'
                  onClick={() => onSelectedLanguages(language)}
                >
                  {`${language} (${[...new Set([...state?.favorites.filter(favorite => favorite.language_basic?.find(item => item.label === language)), ...state?.favorites.filter(favorite => favorite.language_good?.find(item => item.label === language)), ...state?.favorites.filter(favorite => favorite.language_native?.find(item => item.label === language))])].length})`}
                </qz-button>
              )}
          </div>
          <qz-divider color="thin" />
        </>
      }
      {isMobile &&
        <div className="show-favorites-mobile">
          <qz-button
            primary=''
            onClick={() => props.onTopicSelected('favorites')}
            size="big"
          >
            {Drupal.t('apw.dashboard.favorites.close_filters')}
          </qz-button>
        </div>
      }
      <div/>
    </section>);
};
export default SidePanelFavorites;
