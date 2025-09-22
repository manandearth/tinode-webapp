import {
  FacetContainerProps,
  FacetViewProps,
} from "@elastic/react-search-ui-views";
import { Toggle } from 'rsuite';
import { helpers } from "@elastic/search-ui";
import React from "react";
import { useState, useEffect } from "react";
import { useSearch } from "@elastic/react-search-ui";
import { getFilterValueDisplay } from "../lib/elasticHelpers.js";
const { markSelectedFacetValuesFromFilters } = helpers;
import {useDashboardState } from '../../provider.jsx';

const FacetContainer = ({
  className,
  field,
  filterType = "all",
  label,
  isFilterable = true,
  persistent = true,
  ...rest
}) => {
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify } =
    useSearch();
  const {state} = useDashboardState();

  const facetsForField = facets[field];
  // By using `[0]`, we are currently assuming only 1 facet per field. This will likely be enforced
  // in future version, so instead of an array, there will only be one facet allowed per field.
  const facet = facetsForField?.[0];
  let facetValues = facet?.data && filters && field && filterType && markSelectedFacetValuesFromFilters(
    facet,
    filters,
    field,
    filterType
  )?.data;
  const myCountry = state?.ownProfile?.country_family?.[0]?.id;
  const selectedValues = facetValues
    ?.filter((fv) => fv.selected)
    ?.map((fv) => fv.value);

  const viewProps = {
    className,
    label: label,
    onRemove: (value) => {
      removeFilter(field,value, filterType);
    },
    onChange: (value) => {
      setFilter(field, value, filterType, persistent);
    },
    onSelect: (value) => {
      addFilter(field, value, filterType, persistent);
    },
    options: facetValues,
    values: selectedValues,
    ...rest
  };

  const trueOption = viewProps?.options?.find((option) => myCountry == option.value);

  const [isSelected, setIsSelected] = useState(null);

  useEffect(() => {
    setIsSelected(false);
  },[]);

  useEffect(() => {
    if(filters){
      const field = Object.values(filters).find(item => item.field === "field_country_aupair.target_id")
      if(field?.values?.length === 1 && field.values[0] === myCountry){
        setIsSelected(true)
      }
    }},[filters])
  
  const apply = () => {viewProps.onChange(myCountry); setIsSelected(true)};
  const remove = () => {viewProps.onRemove(myCountry); setIsSelected(false)};
  const toggle = () => {
    setIsSelected(!isSelected);
    isSelected ? remove() : apply();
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
                disabled={!trueOption?.count}
                onChange={toggle}
                checked={isSelected}
              >{label} ({trueOption?.count || '0'})</Toggle>
            </div>
        </div>
      </div>
      </fieldset>
);
};

export default FacetContainer;
