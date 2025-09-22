import React, {useEffect, useState} from "react";
import { Toggle } from 'rsuite';
import { useDashboardState, useNoFamilyFromCountryFilter } from '../../provider.jsx';
import {useSearch} from "@elastic/react-search-ui";

const FacetContainer = (
  {
    className,
    label,
    options,
    field,
    onChange,
    onRemove,
    filterType
  }
) => {
  const {state} = useDashboardState();
  const {callNoFamilyFromCountryFilter} = useNoFamilyFromCountryFilter();
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify } = useSearch();

  const [show, setShow] = useState(state?.noFamilyFromCountryFilter);

  useEffect(() => {
    if(!show){
      callNoFamilyFromCountryFilter(false);
    } else {
      callNoFamilyFromCountryFilter(true);
    }
  }, [show]);

  const toggle = () => {
    setShow(showState => !showState);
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
              checked={show}
            >
              {label}
            </Toggle>
          </div>
        </div>
      </div>
    </fieldset>
  );
}

export default FacetContainer;
