import React, { createContext } from 'react';
import { useAppState, appStateReducer } from './hooks.jsx';

const AppStateContext = createContext(null);

const useDashboardState = () => {
  return React.useContext(AppStateContext);
};

const useCsrfTokenAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callCsrfToken = (token) => {
    dispatch({
      type: 'token',
      payload: token,
    });
  };
  return { callCsrfToken };
};

const useFavoritesAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callFavorites = (favorites) => {
    dispatch({
      type: 'updateFavorites',
      payload: favorites,
    });
  }
  return {callFavorites}
};

const useFavoritesFiltersAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callFavoritesFilters = (filters) => {
    dispatch({
      type: 'favoritesFilters',
      payload: filters,
    });
  }
  return {callFavoritesFilters}
};

const useSelectProfileAction = () => {
  const {dispatch} = React.useContext(AppStateContext);
  const callSelectedProfile = (profileId) => {
    dispatch({
      type: 'selectedProfile',
      payload: profileId,
    });
  }
  return { callSelectedProfile }
};

const useToProfileModalAction = () => {
  const {dispatch} = React.useContext(AppStateContext);
  const callToProfileModal = (urlField) => {
    dispatch({
      type: 'toProfileModal',
      payload: urlField,
    });
  }
  return { callToProfileModal }
};

const useEasyfindCurrentPageAction = () => {
  const {dispatch} = React.useContext(AppStateContext);
  const callEasyfindCurrentPage = (urlField) => {
    dispatch({
      type: 'easyfindCurrentPage',
      payload: urlField,
    });
  }
  return { callEasyfindCurrentPage }
};

const useAlertsAction = () => {
  const {dispatch} = React.useContext(AppStateContext);
  const callAlerts = (alerts) => {
    dispatch({
      type: 'alerts',
      payload: alerts,
    });
  }
  return { callAlerts }
};

const useAppStateAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const resetAppState = () => {
    dispatch({
      type: 'reset',
    });
};
  return { resetAppState }
}
const AppStateContextProvider = props => {
  const { state, dispatch } = useAppState();

  const contextValue = React.useMemo(() => ({ state, dispatch }), [state, dispatch]);

  return (
    <AppStateContext.Provider value={contextValue}>
      {props.children}
    </AppStateContext.Provider>
  );
};

const useProfileInteractionsAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callProfileInteractions =  (interactions) => {
    dispatch({
      type: 'profileInteractions',
      payload: interactions,
    });
  };
  return { callProfileInteractions }
};

const useProfileInteractionsAdditiveAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callProfileInteractionsAdditive =  (interactions) => {
    dispatch({
      type: 'profileInteractionsAdditive',
      payload: interactions,
    });
  };
  return { callProfileInteractionsAdditive }
};

const useProfileConfigAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callProfileConfig =  (profileConfig) => {
    dispatch({
      type: 'profileConfig',
      payload: profileConfig,
    });
  };
  return { callProfileConfig }
};

const useMetaDataAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callMetaData =  (data) => {
    dispatch({
      type: 'metaData',
      payload: data,
    });
  };
  return { callMetaData }
};
const useOwnProfileAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callOwnProfile =  (data) => {
    dispatch({
      type: 'ownProfile',
      payload: data,
    });
  };
  return { callOwnProfile }
};

const useCurrentSearchAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callCurrentSearch =  (data) => {
    dispatch({
      type: 'currentSearch',
      payload: data,
    });
  };
  return { callCurrentSearch }
};


const useClearFiltersAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callClearFilters = (val) => {
    dispatch({
      type: 'clearFilters',
      payload: val
    });
  };
  return { callClearFilters }
}

const useFacetAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callFacet = ( facetState ) => {
    dispatch({
      type: 'facet',
      payload: facetState
    });
  };
  return { callFacet }
}

const useHiddenProfiles = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callShowHiddenProfiles = (val) => {
    dispatch({
      type: 'hiddenProfiles',
      payload: val
    });
  };
  return { callShowHiddenProfiles }
}

const useNoFamilyFromCountryFilter = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callNoFamilyFromCountryFilter = (val) => {
    dispatch({
      type: 'noFamilyFromCountryFilter',
      payload: val
    });
  };
  return { callNoFamilyFromCountryFilter }
}

const useFiltersUnchanged = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callFiltersUnchanged = (val) => {
    dispatch({
      type: 'filtersUnchanged',
      payload: val
    });
  };
  return { callFiltersUnchanged }
}

const useAlertSetByActionButton = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callAlertSetByActionButton = (val) => {
    dispatch({
      type: 'alertSetByActionButton',
      payload: val
    });
  };
  return { callAlertSetByActionButton }
}

const useSelectedAction = () => {
  const { dispatch } = React.useContext(AppStateContext);
  const callSelected = (selected) => {
    dispatch({
      type: 'selected',
      payload: selected
    });
  };
  return { callSelected }
}
export {
  useDashboardState,
  AppStateContext,
  AppStateContextProvider,
  useCsrfTokenAction,
  useFavoritesAction,
  useFavoritesFiltersAction,
  useAppStateAction,
  useSelectProfileAction,
  useProfileInteractionsAction,
  useToProfileModalAction,
  useProfileConfigAction,
  useOwnProfileAction,
  useClearFiltersAction,
  useFacetAction,
  useMetaDataAction,
  useHiddenProfiles,
  useCurrentSearchAction,
  useProfileInteractionsAdditiveAction,
  useEasyfindCurrentPageAction,
  useAlertsAction,
  useNoFamilyFromCountryFilter,
  useFiltersUnchanged,
  useAlertSetByActionButton,
  useSelectedAction,
};
