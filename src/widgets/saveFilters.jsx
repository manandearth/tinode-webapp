import {useState} from 'react';
import * as api from '../api/api.js';
import {useDashboardState, useCsrfTokenAction, useProfileConfigAction, useAlertsAction, useFiltersUnchanged, useAlertSetByActionButton} from '../../provider.jsx';
import { Loader } from 'rsuite';

const SaveFilters = (
  {
    filters
  }) => {
    const {drupalSettings} = window;
    const isFamily = drupalSettings?.tinode.is_family;
    const {state} = useDashboardState();
    const {callCsrfToken} = useCsrfTokenAction();
    const {callProfileConfig} = useProfileConfigAction();
    const {callAlerts} = useAlertsAction();
    const {callFiltersUnchanged} = useFiltersUnchanged();
    const {callAlertSetByActionButton} = useAlertSetByActionButton();
    const [isLoading, setIsLoading] = useState(false);

    const newFilters = () => {
      if (isFamily) {
        return ({
          "gender": filters?.field_gender || state.profileConfig?.gender,
          "aupair_age_min": filters?.field_aupair_age ? Math.min(...filters?.field_aupair_age) : state.profileConfig?.aupair_age_min,
          "aupair_age_max": filters?.field_aupair_age ? Math.max(...filters?.field_aupair_age) : state.profileConfig?.aupair_age_max,
          "country_aupair": state.profileConfig?.country_aupair,
          "nationality_aupair": filters?.['field_nation_aupair.target_id'] || state.profileConfig?.nationality_aupair,
          "language_basic": filters?.['field_language_combined.target_id'],
          "start_date_min": filters?.field_start_date_max?.[0]?.gte || state.profileConfig?.start_date_min_real,
          "start_date_max": filters?.field_start_date_min?.[0]?.lte || state.profileConfig?.start_date_max,
          "duration_min": filters?.field_duration_max ? Math.min(...filters?.field_duration_max) : state.profileConfig?.duration_min,
          "duration_max": filters?.field_duration_min ? Math.max(...filters?.field_duration_min) : state.profileConfig?.duration_max || 19,
          "smoker_aupair": filters?.is_smoker?.[0] === "false" ? false : true,
          "driver": filters?.has_drivers_license?.[0] === 'true' ? true : false,
          "housework": filters?.may_housework?.[0] === 'true' ? true : false,
          "my_country": state.profileConfig?.my_country,
          "hidden_list": state.profileConfig?.hidden_list,
          "picture": state.profileConfig?.picture
        });
      } else {
        return ({
          "country_family": filters?.['field_country_family.target_id'] || [],
          "nationality_family": state.profileConfig?.nationality_family,
          "region": filters?.['is_in_region'],
          "address_region": state.profileConfig?.address_region,
          "housework": filters?.must_housework?.[0] === 'false' ? false : true,
          "single_parent": filters?.is_single_parent?.[0] === "false" ? false : true,
          "smoker_family": filters?.has_smoker?.[0] === "false" ? false : true,
          "special_needs": filters?.must_disabled_children?.[0] === "false" ? false : true,
          "children_age_min": filters?.field_children_age_max ? Math.min(...filters?.field_children_age_min) : state.profileConfig?.children_age_min,
          "children_age_max": filters?.field_children_age_min ? Math.max(...filters?.field_children_age_max) : state.profileConfig?.children_age_max,
          "start_date_min": filters?.field_start_date_max?.[0]?.gte || state.profileConfig?.start_date_min_real,
          "start_date_max": filters?.field_start_date_min?.[0]?.lte || state.profileConfig?.start_date_max,
          "duration_min": filters?.field_duration_max ? Math.min(...filters?.field_duration_max) : state.profileConfig?.duration_min,
          "duration_max": filters?.field_duration_min ? Math.max(...filters?.field_duration_min) : state.profileConfig?.duration_max || 19,
          "experience": state.profileConfig?.experience,
          "pets": state.profileConfig?.pets,
          "hidden_list": state.profileConfig?.hidden_list,
          "my_country": state.profileConfig?.my_country,
          "picture": state.profileConfig?.picture
        });
      }
    };

    const handleClick = async () => {
      setIsLoading(true);

      const csrf = state?.csrfToken || await fetchAndStoreCsrfToken();
      if (!csrf) return;

      const isSpf = isFamily;
      const patch = isSpf ? api.patchSpf : api.patchSpa;
      const get = isSpf ? api.getSpf : api.getSpa;

      try {
        await patch(newFilters(), csrf);
        callFiltersUnchanged(true);
        callAlertSetByActionButton(true);

        const res = await get();
        callProfileConfig(res?.data);

        callAlerts([{type: 'info', headline: Drupal.t('apw.segmentation.successfully_saved')}]);
      } catch (error) {
          console.error("Patch request failed:", error);
          callAlerts([{type: 'error',  headline: Drupal.t('apw.segmentation.save_failed') }]);
      } finally {
        setIsLoading(false);
      }
    };

    const fetchAndStoreCsrfToken = async () => {
      try {
        const tokenRes = await api.getCsrfToken();
        if (tokenRes.status === 200 && tokenRes.data) {
          callCsrfToken(tokenRes.data);
          return tokenRes.data;
        }
      } catch (e) {
        console.error('Failed to fetch CSRF token:', e);
      }
      return null;
    };

    return (
      <div className="relative">
        <qz-button
          primary=""
          size="big"
          onClick={() => {
            handleClick()
          }}
          disabled={state?.filtersUnchanged ? true : undefined}
          filter
        >
          {Drupal.t('apw.segmentation.save_filters')}
        </qz-button>
        {isLoading && <Loader center />}
      </div>
    );
  };
export default SaveFilters

