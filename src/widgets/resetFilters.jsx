import {useCurrentSearchAction, useFacetAction, useClearFiltersAction, useAlertsAction} from '../../provider.jsx';

function ResetFilters({ filters, clearFilters }) {
  const {callClearFilters} = useClearFiltersAction();
  const {callFacet} = useFacetAction();
  const {callCurrentSearch} = useCurrentSearchAction();
  const {callAlerts} = useAlertsAction();

  const resetValue = {
    'field_start_date_min': new Date(),
    'field_start_date_max': new Date(new Date().setFullYear(new Date().getFullYear() + 2)),
    'field_aupair_age' : [18,35]

  }
  return (
    <>
      <qz-button outline size="big" onClick={() => {
        callClearFilters(true);
        clearFilters();
        callFacet(resetValue);
        callCurrentSearch();
        callAlerts([]);
      }}>
        {Drupal.t('apw.segmentation.reset_filters')}
      </qz-button>
    </>
  );
}
export default ResetFilters;
