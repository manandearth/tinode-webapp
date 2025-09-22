import { useState, useEffect, useContext } from "react";
import {
  FacetContainerProps,
  FacetViewProps,
  MultiCheckboxFacet
} from "@elastic/react-search-ui-views";
import { helpers } from "@elastic/search-ui";
import { useSearch, SearchContext } from "@elastic/react-search-ui";
import { useDashboardState } from '../../provider.jsx';
const { markSelectedFacetValuesFromFilters } = helpers;

const FacetContainer = ({
  className,
  field,
  filterType = "range",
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

  const genderDefault =  state.profileConfig?.gender?.length > 0  ?  state.profileConfig?.gender : ['F', 'M'];
  const [once, setOnce] = useState(false);
  const initialValues =  facetValues?.map(fv => genderDefault?.includes(fv.value) ? {...fv, selected: true} : fv);
   const [selectedValues, setSelectedValues] = useState(
    initialValues
    ?.filter((fv) => fv.selected)
      .map((fv) => fv.value));

  useEffect(() => {
    if(initialValues && !once){
      setSelectedValues(
        initialValues?.filter((fv) => fv.selected)
          .map((fv) => fv.value));
      setOnce(true);
    }
  },[initialValues]);


  useEffect(() => {
    selectedValues && setFilter(field, selectedValues, filterType);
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
      <div className="sui-multi-checkbox-facet">
        <label
          key={`key - M`}
          htmlFor={`facet_${label} 'M' `}
          className="sui-multi-checkbox-facet__option-label"
        >
          <div className="sui-multi-checkbox-facet__option-input-wrapper">
            <qz-button
              data-transaction-name={`facet - ${label}`}
              size='label'
              dark={ viewProps?.values?.includes('M') ? '' : undefined} outline={viewProps?.values?.includes('M') ? undefined : ''}
              onClick={() => (viewProps?.values?.includes('M') ? viewProps.onRemove('M') : viewProps.onSelect('M'))}
            >{`${Drupal.t('apw.dashboard.facets.male_aupair')}(${viewProps?.options?.find(item => item.value === 'M')?.count.toLocaleString("en") || '0'})`}</qz-button>
          </div>
        </label>
        <label
          key={`key - F`}
          htmlFor={`facet_${label} 'F' `}
          className="sui-multi-checkbox-facet__option-label"
        >
          <div className="sui-multi-checkbox-facet__option-input-wrapper">
            <qz-button
              data-transaction-name={`facet - ${label}`}
              size='label'
              dark={ viewProps?.values?.includes('F') ? '' : undefined} outline={viewProps?.values?.includes('F') ? undefined : ''}
              onClick={() => (viewProps?.values?.includes('F') ? viewProps.onRemove('F') : viewProps.onSelect('F'))}
            >{`${Drupal.t('apw.dashboard.facets.female_aupair')}(${viewProps?.options?.find(item => item.value === 'F')?.count.toLocaleString("en") || '0'})`}</qz-button>
          </div>
        </label>
      </div>
    </>
  );
}


export default FacetContainer;
