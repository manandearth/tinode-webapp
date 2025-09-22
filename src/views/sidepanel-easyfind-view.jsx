import React, {useState, useEffect, useMemo, useCallback} from 'react';
import {
  Facet, useSearch, SearchBox
} from '@elastic/react-search-ui';
import { useLocation } from 'react-router';
import NationalityFacet from '../widgets/nationalityFacet.jsx';
import CountryFacet from '../widgets/countryFacet.jsx';
import RegionFacet from '../widgets/regionFacet.jsx';
import LanguageFacet from '../widgets/languageFacet.jsx';
import DurationFacet from '../widgets/durationFacet.jsx';
import ChildrenAgeFacet from '../widgets/childrenAgeFacet.jsx';
import SliderFacet from '../widgets/sliderFacet.jsx';
import GenderFacet from '../widgets/genderFacet.jsx';
import SwitchFacet from '../widgets/switchFacet.jsx';
import IncludeSwitchFacet from '../widgets/includeSwitchFacet.jsx';
import ExcludeSwitchFacet from '../widgets/excludeSwitchFacet.jsx';
import DateFacet from '../widgets/dateFacet.jsx';
import HiddenProfilesFacet from '../widgets/hiddenProfilesFacet.jsx';
import ClearFacets from '../widgets/clearFacets.jsx';
import SaveFilters from '../widgets/saveFilters.jsx';
import MyCountryFacet from '../widgets/myCountryFacet.jsx';
import {useAlertsAction, useAlertSetByActionButton, useDashboardState, useFiltersUnchanged} from "../../provider.jsx";
import FamilyFromCountryFacet from "../widgets/familyFromCountryFacet.jsx";
const SidePanelEasyFind = ({onTopicSelected}) => {
  const isMobile = window.innerWidth <= 960;
  const {drupalSettings} = window;
  const isFamily = drupalSettings?.tinode.is_family;
  const {state} = useDashboardState();
  const { filters: contextFilters } = useSearch();
  const filters = useMemo(() => contextFilters?.reduce((acc, curr) => {
    return Object.assign(acc, {[curr.field]: curr.values});
  }, {}), [contextFilters]);
  const location = useLocation();
  const {callAlerts} = useAlertsAction();
  const {callFiltersUnchanged} = useFiltersUnchanged();
  const {callAlertSetByActionButton} = useAlertSetByActionButton();
  const [pendingAlert, setPendingAlert] = useState(null);
  const [showNewAlerts, setShowNewAlerts] = useState(false);

  useEffect(() => {
    callAlerts([]);
  }, []);

  const arraysEqualUnordered = (arr1, arr2) => {
    if (!Array.isArray(arr1) || !Array.isArray(arr2)) return false;
    if (arr1.length !== arr2.length) return false;

    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();

    return sorted1.every((val, index) => val == sorted2[index]);
  }

  const compareProfileWithFiltersAupairSearch = (profileConfig, filters) => {
    if (!profileConfig || !filters) return true;
    const nationality = () => {
      // case of none selected or 'all-countries' selected in old-easyfind
      if(filters?.['field_nation_aupair.target_id']?.length > 0 && !filters?.['field_nation_aupair.target_id']?.find(nation => nation?.id === state?.metaData?.all_nationalities)) {
        return arraysEqualUnordered(profileConfig.nationality_aupair?.map(n => +n.id), filters?.['field_nation_aupair.target_id'].map(n => +n))
      } else {
        return profileConfig.nationality_aupair?.length === 0 && filters?.['field_nation_aupair.target_id'].length === 0;
      }}

    return (
      arraysEqualUnordered(profileConfig.gender, filters?.field_gender) &&
      profileConfig.aupair_age_min === Math.min(...(filters?.field_aupair_age || [])) &&
      profileConfig.aupair_age_max === Math.max(...(filters?.field_aupair_age || [])) &&
        nationality() &&
      arraysEqualUnordered(profileConfig.language_basic.map(l => +l.id), filters?.['field_language_combined.target_id']) &&
      profileConfig.start_date_min_real === filters?.field_start_date_max?.[0]?.gte &&
      profileConfig.start_date_max === filters?.field_start_date_min?.[0]?.lte &&
      profileConfig.duration_min === Math.min(...(filters?.field_duration_max || [])) &&
      profileConfig.duration_max === Math.max(...(filters?.field_duration_min || [])) &&
      profileConfig.smoker_aupair === (filters?.is_smoker?.[0] !== 'false') &&
      profileConfig.driver === (filters?.has_drivers_license?.[0] === 'true') &&
      profileConfig.housework === (filters?.may_housework?.[0] === 'true')
    );
  };

  const compareProfileWithFiltersFamilySearch = (profileConfig, filters) => {
    if (!profileConfig || !filters) return true;
    return (
      arraysEqualUnordered(profileConfig.country_family?.map(c => +c.id), filters?.['field_country_family.target_id']) &&
      profileConfig.housework === (filters?.must_housework?.[0] !== 'false') &&
      JSON.stringify(profileConfig.region) === JSON.stringify(filters?.is_in_region) &&
      profileConfig.single_parent === (filters?.is_single_parent?.[0] !== 'false') &&
      profileConfig.smoker_family === (filters?.has_smoker?.[0] !== 'false') &&
      profileConfig.special_needs === (filters?.must_disabled_children?.[0] !== 'false') &&
      profileConfig.children_age_min === Math.min(...(filters?.field_children_age_min || [])) &&
      profileConfig.children_age_max === Math.max(...(filters?.field_children_age_max || [])) &&
      profileConfig.start_date_min_real === (filters?.field_start_date_max?.[0]?.gte) &&
      profileConfig.start_date_max === (filters?.field_start_date_min?.[0]?.lte) &&
      profileConfig.duration_min === Math.min(...(filters?.field_duration_max || [])) &&
      profileConfig.duration_max === Math.max(...(filters?.field_duration_min || []))
    );
  };

  useEffect(() => {
    setShowNewAlerts(true);
    if (isFamily) {
      callFiltersUnchanged(compareProfileWithFiltersAupairSearch(state?.profileConfig, filters));
    } else {
      callFiltersUnchanged(compareProfileWithFiltersFamilySearch(state?.profileConfig, filters));
    }

    callAlertSetByActionButton(false);
  }, [filters]);


function useDebouncedEffect(fn, deps, time) {
  const dependencies = [...deps, fn, time]
  useEffect(() => {
    const timeout = setTimeout(fn, time);
    return () => {
      clearTimeout(timeout);
    }
  }, dependencies);
}

 const deb = useCallback(() => {
    if (!state?.filtersUnchanged) {
      setPendingAlert({type: 'warning', headline: Drupal.t('apw.segmentation.filters_changed_headline'), text: Drupal.t('apw.segmentation.filters_changed_text'), save_button: true});
      callAlertSetByActionButton(false);
    } else {
      if (!state?.alertSetByActionButton) {
      }
    }
    setShowNewAlerts(false);
 }, [state?.filtersUnchanged, showNewAlerts]);
  useDebouncedEffect(deb, [state?.filtersUnchanged], 1000);

  useEffect(() => {
    if (pendingAlert) {
      callAlerts([pendingAlert]);
      setPendingAlert(null);
    }
  }, [pendingAlert]);


  const props = {};
  useEffect(() => {
    // state.filters property is passed when navigating directly to filters
    !location.state?.filters && onTopicSelected('easyfind');
  },[]);
  return (<section className="favorites-sidebar-section">
                    <SearchBox
                      inputProps={{ placeholder: Drupal.t('apw.dashboard.easyfind.filters.searchinput') }}
                      autocompleteMinimumCharacters={props.minChars??3}
                      autocompleteResults={{
                        linkTarget: "_blank",
                        sectionTitle: "Results",
                        titleField: "field_name_first",
                        urlField: "url_alias"
                      }}
                      searchAsYouType={true}
                      shouldClearFilters={false}
                      debounceLength={0}/>
                    <div className='favorites-sidebar-section__inner'>

                      {/* FAMILY SEARCHING FOR AN AUPAIR */}

                      {isFamily ?
                       (<>
                        {isMobile &&
                          <div className='flex flex-col gap-sm mt-7'>
                            <div className="dashboard-switch">
                              <Facet field="has_profile_picture" label={Drupal.t("apw.dashboard.easyfind.with_photo")} view={SwitchFacet} filterType="any" />
                            </div>
                            <div className="dashboard-switch">
                              <Facet field="has_dear_family" label={Drupal.t("apw.dashboard.easyfind.with_text")} view={SwitchFacet} filterType="any" />
                            </div>
                            <div className="dashboard-switch">
                              <HiddenProfilesFacet field="uid" label={Drupal.t("apw.dashboard.easyfind.show_hidden_profiles")} filterType="none" />
                            </div>
                            <div className="dashboard-switch">
                              <MyCountryFacet field="field_country_aupair.target_id" label={Drupal.t("apw.dashboard.easyfind.currently_in_my_country")} filterType="any" />
                            </div>
                            <div className="dashboard-switch">
                              <FamilyFromCountryFacet type={props.type} field="username" label={Drupal.t("apw.dashboard.facets.family_from_country")} filterType="none"/>
                            </div>
                          </div>
                        }
                        <div className="dashboard__title text-left">
                          {Drupal.t("apw.dashboard.easyfind.filters.title")}
                        </div>
                          <span className="sidebar__label">
                            {window.Drupal.t('apw.dashboard.easyfind.sidebar.looking_for')}</span>
                          <div className="sidebar__filters">
                            <GenderFacet field="field_gender" label="gender" filterType="any" />
                          </div>

                          <qz-divider color="thin"/>

                          <span className="sidebar__label">
                            {window.Drupal.t('apw.dashboard.easyfind.sidebar.age')}</span>
                          <div>
                            <Facet index="age" field="field_aupair_age" type={props.type} label="field_aupair_age" view={SliderFacet} filterType="any"/>

                          </div>

                          <qz-divider color="thin"/>

                          <span className="sidebar__label">
                            {window.Drupal.t('apw.dashboard.easyfind.sidebar.nationality')}</span>
                          <div className="sidebar__filters">
                            <NationalityFacet field="field_nation_aupair.target_id" label="nationality" filterType="any" />

                          </div>
                          <qz-divider color="thin"/>

                          <span className="sidebar__label">
                            {window.Drupal.t('apw.dashboard.easyfind.sidebar.language')}</span>
                          <div className="sidebar__filters">
                              <LanguageFacet field={"field_language_combined.target_id"} label="language" filterType="all" />

                            </div>


                          <qz-divider color="thin"/>


                             <span className="sidebar__label">
                            {window.Drupal.t('apw.easyfind.sidebar.family_date_range')}</span>
                          <div className="sidebar__date-range">
                            <div className="sidebar__date-range__item">
                              <span className="sidebar__label sidebar__label--light">{window.Drupal.t('apw.easyfind.sidebar.from')}</span>
                              <DateFacet field={["field_start_date_min", "field_start_date_max"]} label="start date min" key="date-facet-min" filterType="any" placement="autoVerticalStart"/>
                            </div>
                            <div className="sidebar__date-range__item">
                              <span className="sidebar__label sidebar__label--light">{window.Drupal.t('apw.easyfind.sidebar.to')}</span>
                              <DateFacet field={["field_start_date_max", "field_start_date_min"]} label="field date max" key="date-facet-max" filterType="any" placement="autoVerticalEnd"/>
                            </div>
                          </div>

                          <span className="sidebar__label">
                            {window.Drupal.t('apw.dashboard.easyfind.sidebar.duration')}</span>
                          <div>
                            <DurationFacet index="duration" fields={["field_duration_min", "field_duration_max"]} type={props.type} label="duration" filterType="any"/>
                          </div>
                          <qz-divider color="thin"/>
                          <div className="dashboard-switch">
                            <IncludeSwitchFacet type={props.type} field="is_smoker" label="is_smoker" persistent={true} filterType="any" />
                          </div>
                          <div className="dashboard-switch">
                            <ExcludeSwitchFacet type={props.type} field="has_drivers_license" label="has_drivers_license" filterType="all" persistent={true} />
                          </div>
                          <div className="dashboard-switch">
                            <ExcludeSwitchFacet type={props.type} field="may_housework" label="may_housework" filterType="none" persistent={true} />
                          </div>
                        </>)
                       :

                       (<>
                          {/* AUPAIR SEARCHING FOR A FAMILY */}
                          {isMobile &&
                            <div className='flex flex-col gap-sm mt-7'>
                              <div className="dashboard-switch">
                                <Facet type={props.type} field="has_profile_picture" label={Drupal.t("apw.dashboard.filters.with_picture")} view={SwitchFacet} filterType="any" />
                              </div>
                              <div className="dashboard-switch">
                                <Facet field="has_dear_aupair" label={Drupal.t("apw.dashboard.filters.with_text")} view={SwitchFacet} filterType="any" />
                              </div>
                              <div className="dashboard-switch">
                                <Facet type={props.type} field="has_dear_family" label={Drupal.t("apw.dashboard.filters.with_text")} view={SwitchFacet} filterType="any" />
                              </div>
                              <div className="dashboard-switch">
                                <HiddenProfilesFacet type={props.type} field="has_profile_picture" label={Drupal.t("apw.dashboard.filters.show_hidden_profiles")} filterType="any" />
                              </div>
                            </div>
                            }
                          <div className="dashboard__title text-left">
                            {Drupal.t("apw.dashboard.easyfind.filters.title")}
                          </div>
                          <span className="sidebar__label">
                            {window.Drupal.t('apw.dashboard.easyfind.sidebar.family_country')}</span>
                          <div className="sidebar__filters">
                            <CountryFacet field="field_country_family.target_id" label="family_country" filterType="any" />
                          </div>

                          <span className="sidebar__label">
                            {window.Drupal.t('apw.dashboard.profile.city_preference')}</span>
<div className="sidebar__filters">
                          <RegionFacet field="is_in_region" label="region" filterType="any"/>
                        </div>
                          <qz-divider color="thin"/>

                          <span className="sidebar__label">
                            {window.Drupal.t('apw.dashboard.easyfind.sidebar.children_age')}</span>
                          <div>

                            <ChildrenAgeFacet index="age" fields={["field_children_age_min", "field_children_age_max"]} type={props.type} label="children age" filterType="all"/>
                          </div>
                          <qz-divider color="thin"/>


                <span className="sidebar__label">
                  {window.Drupal.t('apw.easyfind.sidebar.aupair_date_range')}
                </span>

                    <div className="sidebar__date-range">
                      <div className="sidebar__date-range__item">
                        <span className="sidebar__label sidebar__label--light">{window.Drupal.t('apw.easyfind.sidebar.from')}</span>
                        <DateFacet field={["field_start_date_min", "field_start_date_max"]} label="start date min" key="date-facet-min" filterType="any" placement="autoVerticalStart"/>
                      </div>
                      <div className="sidebar__date-range__item">
                        <span className="sidebar__label sidebar__label--light">{window.Drupal.t('apw.easyfind.sidebar.to')}</span>
                        <DateFacet field={["field_start_date_max", "field_start_date_min"]} label="field date max" key="date-facet-max" filterType="any" placement="autoVerticalEnd"/>
                      </div>
                    </div>
                          <span className="sidebar__label">
                            {window.Drupal.t('apw.dashboard.easyfind.sidebar.duration')}</span>
                          <DurationFacet index="duration" fields={["field_duration_min", "field_duration_max"]} type={props.type} label="duration" filterType="any"/>
                          <qz-divider color="thin"/>
                          <div className="dashboard-switch">
                            <IncludeSwitchFacet type={props.type} persistent={true} field="must_housework" label="must_housework" filterType="none"/>
                          </div>
                          <div className="dashboard-switch">
                            <IncludeSwitchFacet persistent={true} type={props.type} field="is_single_parent" label="is_single_parent" filterType="any" />
                          </div>
                          <div className="dashboard-switch">
                            <IncludeSwitchFacet type={props.type} persistent={true} field="has_smoker" label="has_smoker" filterType="any" />
                          </div>
                          <div className="dashboard-switch">
                            <IncludeSwitchFacet type={props.type} persistent={true} label= "must_disabled_children" field="must_disabled_children"  filterType="any" />
                          </div>
                          <qz-divider color="thin"/>
                        </>
                       )
                      }

                    </div>
            <div className="easyfind-sidepanel-bottom border-b border-solid border-b-theme-primary-100">
              { isMobile && <qz-button filter primary='' size="big" onClick={() =>onTopicSelected('easyfind')}>{Drupal.t('apw.dashboard.easyfind.results')}</qz-button>}
              <SaveFilters filters={filters} />
              <div className="easyfind-sidepanel-reset-buttons">
                <ClearFacets />
              </div>
            </div>
          </section>);
};

export default SidePanelEasyFind;
