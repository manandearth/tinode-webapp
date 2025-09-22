import React, { ReactNode, createContext, useState, useReducer } from 'react';

const appStateReducer = (state, action) => {
  switch (action.type) {
  case 'appState':  {
      const newState = {
        ...state,
        csrfToken: '',
        favorites: [],
        favoritesFilters: {
          countries: [],
          languages: [],
        },
        profileInteractions: {
        },
        selectedProfile: '',
        toProfileModal: 'easyfind',
        profileConfig: {},
        ownProfile: {},
        clearFilters: false,
        facetState: {},
        metaData: {},
        showHiddenProfiles: false,
        noFamilyFromCountryFilter: false,
        currentSearch: {},
        selected: []
      };
      window.localStorage.setItem('appState', JSON.stringify(newState));
      return newState;
  }
  case 'updateFavorites': {
    const newState = {
      ...state,
      favorites: action.payload
    };
    return newState;
  }
  case 'favoritesFilters': {
      const newState = {
        ...state,
        favoritesFilters: action.payload
      };
      return newState;
  }
  case 'token': {
    const newState = {
      ...state,
      csrfToken: action.payload
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'selectedProfile': {
    const newState = {
      ...state,
      selectedProfile: action.payload
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'toProfileModal': {
    const newState = {
      ...state,
      toProfileModal: action.payload
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'easyfindCurrentPage': {
    const newState = {
      ...state,
      easyfindCurrentPage: action.payload
    };
    return newState;
  }
  case 'alerts': {
    const newState = {
      ...state,
      alerts: action.payload
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'profileInteractions': {
    const newState = {
      ...state,
      profileInteractions: action.payload
    };
    return newState;
  }
  case 'profileInteractionsAdditive': {
    const newState = {
      ...state,
      profileInteractions: {...state.profileInteractions, ...action.payload}
    };
    return newState;
  }
  case 'profileConfig': {
    const newState = {
      ...state,
      profileConfig: action.payload
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'ownProfile': {
    const newState = {
      ...state,
      ownProfile: action.payload
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'clearFilters': {
    const newState = {
      ...state,
      clearFilters: action.payload,
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'currentSearch': {
    const newState = {
      ...state,
      currentSearch: action.payload,
    }
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'reset': {
    const newState = {
      ...state,
      csrfToken: '',
      favorites: [],
      favoritesFilters: {
        countries: [],
        languages: [],
      },
      profileInteractions: {
      },
      selectedProfile: '',
      toProfileModal: 'easyfind',
      profileConfig: {},
      ownProfile: {},
      clearFilters: false,
      facetState: {},
      metaData: {},
      showHiddenProfiles: false,
      noFamilyFromCountryFilter: false,
      currentSearch: {},
      selected: [],
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'facet': {
    const newState = {
      ...state,
      facetState: action.payload,
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'metaData': {
    const newState = {
      ...state,
      metaData: action.payload,
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
    case 'hiddenProfiles': {
   const newState = {
      ...state,
      showHiddenProfiles: action.payload,
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'noFamilyFromCountryFilter': {
   const newState = {
      ...state,
     noFamilyFromCountryFilter: action.payload,
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  case 'filtersUnchanged': {
    const newState = {
      ...state,
      filtersUnchanged: action.payload,
    };
    return newState;
  }
  case 'alertSetByActionButton': {
    const newState = {
      ...state,
      alertSetByActionButton: action.payload,
    };
    return newState;
  }
  case 'selected' : {
    const newState = {
      ...state,
      selected: action.payload,
    };
    window.localStorage.setItem('appState', JSON.stringify(newState));
    return newState;
  }
  default:
    return {
      csrfToken: '',
      favorites: [],
      favoritesFilters: {
        countries: [],
        languages: [],
      },
      profileInteractions: {},
      selectedProfile: '',
      toProfileModal: 'easyfind',
      profileConfig: {},
      ownProfile: {},
      clearFilters: false,
      facetState: {},
      metaData: {},
      showHiddenProfiles: false,
      currentSearch: {},
      noFamilyFromCountryFilter: false,
      selected: []
    };
};
};
const useAppState = (initialState = {}) => {
  let currentState = initialState;
  if (window.localStorage.hasOwnProperty('appState')) {
    try {
      const store = window.localStorage.getItem('appState');
      currentState = JSON.parse(store);
    } catch (error) {
      // Storage object is malformed and must be discarded.
      window.localStorage.removeItem('appState');
      console.error(error); // syntax error
    }
  }

  const [state, dispatch] = useReducer(appStateReducer, currentState);

  return { state, dispatch };
};

export { useAppState, appStateReducer };
