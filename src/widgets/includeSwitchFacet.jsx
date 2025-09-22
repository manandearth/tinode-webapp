import React from "react";
import { Toggle } from 'rsuite';
import { useSearch } from "@elastic/react-search-ui";
import { useDashboardState } from '../../provider.jsx';

const FacetContainer = (
  {
    className,
    field,
    filterType = "any",
    label,
    view,
    isFilterable = false,
    show = 5,
    persistent = false,
    ...rest
  }
) => {
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify } =
    useSearch();
  const {state} = useDashboardState();

  const facetsForField = facets?.[field];
  const facet = facetsForField?.[0];

  const displayedLabel = () => {
    // aupair searches family
    if(label ==='must_disabled_children'){
      return Drupal.t("apw.dashboard.facets.work_with_disabled_children")
    }
    if(label === 'must_housework'){
      return Drupal.t("apw.dashboard.facets.work_with_housework")
    }
    if(label === 'is_single_parent') {
      return Drupal.t("apw.dashboard.facets.work_with_single_parent")

    }
    if(label === 'has_smoker'){
      return Drupal.t("apw.dashboard.facets.work_with_smoker")
    }
    // Family searches aupair
    if(label === 'is_smoker'){
      return Drupal.t("apw.dashboard.facets.aupair_smokes")
    }
  }
  const [value, setValue] = React.useState(null);
  React.useEffect(() => {
    let savedValue;
    //aupair searches family
    if(label ==='must_disabled_children'){
      savedValue = state?.ownProfile?.special_needs;
    }
    if(label === 'must_housework'){
      savedValue = state?.ownProfile?.housework;
    }
    if(label === 'is_single_parent') {
      savedValue = state?.ownProfile?.single_parent;
    }
    if(label === 'has_smoker'){
      savedValue = state?.ownProfile?.smoker_family;
    }
    // Family searches aupair
    if(label === 'is_smoker'){
      savedValue = state?.ownProfile?.smoker_aupair;
    }
    setValue(!savedValue)

    savedValue ? remove() : apply();
  },[])

  const trueOption = facet?.data.find(option => option.value === 1);

  const apply = () =>  setFilter(field, "false", filterType);
  const remove = () => removeFilter(field);
  const toggle = () => {
    setValue(!value)
    return value ? remove() : apply()
  };
  return (
    <fieldset className={"sui-facet" + className}>
      <div className="sui-boolean-facet">
        <div className={"sui-boolean-facet__option-input-wrapper"}>
          <div className="sui-boolean-facet__option-input-wrapper">
            <Toggle
              data-transaction-name={`facet - ${label}`}
              className="sui-boolean-facet__checkbox"
              type="checkbox"
              onChange={toggle}
              checked={!value}
            >{displayedLabel()} ({trueOption?.count || 0})</Toggle>
          </div>
        </div>
      </div>
    </fieldset>
  );
}

export default FacetContainer;
