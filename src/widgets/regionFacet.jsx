import { useState, useEffect, useContext } from "react";
import {
  FacetContainerProps,
  FacetViewProps,
  MultiCheckboxFacet
} from "@elastic/react-search-ui-views";
import { helpers } from "@elastic/search-ui";
import { useSearch, SearchContext } from "@elastic/react-search-ui";
import { useDashboardState } from '../../provider.jsx';
import { Checkbox } from 'rsuite';

const { markSelectedFacetValuesFromFilters } = helpers;

const FacetContainer = ({
  className,
  field,
  filterType,
  label,
  view,
  isFilterable = false,
  show = 5,
  persistent = false,
  ...rest
} ) => {
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify } =
    useSearch();
  const {state} = useDashboardState();
  const accentFold = (str) =>
        typeof str === "string"
        ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        : "";

  const facetsForField = facets[field]?.[0];

  // the field we are viewing is [0] but the field whose value we change is [1]
  const facet = facetsForField;
  let facetValues = facetsForField && markSelectedFacetValuesFromFilters(
    facet,
    filters,
    field,
    filterType
  )?.data;

  const [once, setOnce] = useState(false);
  const initialValues = state.profileConfig?.region || ['b','c','s'];
   const [selectedValues, setSelectedValues] = useState(
     initialValues);
   

  useEffect(() => {
    if(initialValues && !once){
      setSelectedValues(
        initialValues);
      setOnce(true);
    }
  },[initialValues]);


  useEffect(() => {
    selectedValues ? setFilter(field, selectedValues, filterType) : setFilter(field, ['b','c','s'], filterType);
  }, [selectedValues]);

  const viewProps = {
    className,
    field: field,
    label: label,
    onRemove: (value) => {
      removeFilter(field, value, filterType);

      setSelectedValues([...selectedValues.filter(item => item !==value)])
    },
    onChange: (value) => {
      setFilter(field, value , filterType);
    },
      onSelect: (value) => {
        setSelectedValues([...selectedValues, value])
      setFilter(field, value, filterType);
    },
    options: facetValues,
    values: selectedValues,
    showSearch: isFilterable,
    ...rest
  };

  return (
    <>
      <div className="sui-multi-checkbox-facet region-facet">
        <label
          key={`key - b`}
          htmlFor={`facet_${label} 'city' `}
          className="sui-multi-checkbox-facet__option-label"
        >
          <div className="sui-multi-checkbox-facet__option-input-wrapper">
            <qz-button
              data-transaction-name={`facet - ${label}`}
              size='label'
              dark={ viewProps?.values?.includes('b') ? '' : undefined} outline={viewProps?.values?.includes('b') ? undefined : ''}
              onClick={() => selectedValues?.includes('b') ? setSelectedValues([...selectedValues.filter(val => val !== 'b')]) : setSelectedValues([...selectedValues, 'b']) }
            >{`${Drupal.t('apw.dashboard.profile.city_preference.big_cities')}(${viewProps?.options?.find(item => item.value === 'b')?.count.toLocaleString("en") || '0'})`}</qz-button>
          </div>
        </label>
        <label
          key={`key - s`}
          htmlFor={`facet_${label} 'country' `}
          className="sui-multi-checkbox-facet__option-label"
        >
          <div className="sui-multi-checkbox-facet__option-input-wrapper">
            <qz-button
              data-transaction-name={`facet - ${label}`}
              size='label'
              dark={ viewProps?.values?.includes('c') ? '' : undefined} outline={viewProps?.values?.includes('c') ? undefined : ''}
              onClick={() => selectedValues?.includes('c') ? setSelectedValues([...selectedValues.filter(val => val !== 'c')]) : setSelectedValues([...selectedValues, 'c']) }
            >{`${Drupal.t('apw.dashboard.profile.city_preference.country')}(${viewProps?.options?.find(item => item.value === 'c')?.count.toLocaleString("en") || '0'})`}</qz-button>
            
          </div>
        </label>
        <label
          key={`key - b`}
          htmlFor={`facet_${label} 'town' `}
          className="sui-multi-checkbox-facet__option-label"
        >
          <div className="sui-multi-checkbox-facet__option-input-wrapper">
            <qz-button
              data-transaction-name={`facet - ${label}`}
              size='label'
              dark={ viewProps?.values?.includes('s') ? '' : undefined} outline={viewProps?.values?.includes('s') ? undefined : ''}
              onClick={() => selectedValues?.includes('s') ? setSelectedValues([...selectedValues.filter(val => val !== 's')]) : setSelectedValues([...selectedValues, 's']) }
            >{`${Drupal.t('apw.dashboard.profile.city_preference.small_town')}(${viewProps?.options?.find(item => item.value === 's')?.count.toLocaleString("en") || '0'})`}</qz-button>
          </div>
        </label>
      </div>
    </>
  );
}


export default FacetContainer;
