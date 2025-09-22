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

    if(label === 'has_drivers_license'){
      return Drupal.t("apw.dashboard.facets.has_drivers_license")
    }
    if(label === 'may_housework'){
      return Drupal.t("apw.dashboard.facets.may_housework")
    }
  };
  const [value, setValue] = React.useState(null);
  React.useEffect(() => {
    let savedValue;
    if(label === 'has_drivers_license'){
      savedValue = !state?.ownProfile?.driver;
    }
    if(label === 'may_housework'){
      savedValue = !state?.ownProfile?.housework;
    }
    setValue(!savedValue)
    savedValue ? remove() : apply();
  },[]);

  const trueOption = facet?.data.find(option => option.value === 1);

  const apply = () =>  setFilter(field, "true", filterType);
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
              checked={value}
            >{displayedLabel()} ({trueOption?.count || 0})</Toggle>
          </div>
        </div>
      </div>
    </fieldset>
  );
}

export default FacetContainer;
