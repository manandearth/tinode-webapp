import { useState, useEffect, useRef } from "react";
import {useDashboardState, useCsrfTokenAction} from '../../provider.jsx';
import { helpers } from "@elastic/search-ui";
import { useSearch } from "@elastic/react-search-ui";
import { CheckPicker } from 'rsuite';

const FacetContainer = ({
  className,
  field,
  filterType,
  label,
  view,
  isFilterable,
  show,
  persistent,
  ...rest
}) => {
  const { markSelectedFacetValuesFromFilters } = helpers;
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify } =
        useSearch();
  const {state} = useDashboardState();

  const [searchTerm, setSearchTerm] = useState("");
  const [more, setMore] = useState(show);
  const [allLanguages, setAllLanguages] = useState(false);

  const handleClickMore = (totalOptions) => {
    let visibleOptionsCount = more + 10;
    const showingAll = visibleOptionsCount >= totalOptions;
    if (showingAll) visibleOptionsCount = totalOptions;

    a11yNotify("moreFilters", { visibleOptionsCount, showingAll });

    setMore(visibleOptionsCount);
  };

  const handleFacetSearch = (searchTerm) => {
    setSearchTerm(searchTerm);
  };
  const facetsForField = facets[field];

  const [facetValues, setFacetValues] = useState([]);

  const containerRef = useRef(null);
  const current = containerRef.current

  useEffect(() => {
    if(facetsForField)
    {
    let values = [];
      values = [...facetsForField[0].data]

    const reducedResults = values.reduce(
      (acc, curr) => {
        if (acc?.find(entry => entry.value === curr.value)){
          return ([...acc.filter(entry => entry.value !== curr.value),
                  {value: curr.value, count: curr.count + acc?.find(entry => entry.value === curr.value).count}])
        } else {
          if (acc?.length > 0){
            return ([...acc, curr])
          } else {
            return ([curr])}
        }
      }, []);

    if(reducedResults?.length > 0) {
      setFacetValues(reducedResults?.map(fv => state.profileConfig?.language_basic?.map(lang => Number(lang.id)).includes(fv.value) ? {...fv, selected: true} : fv));
    }
    }                       }
            , [facetsForField]);

  const [once, setOnce] = useState(false);
  const initialValues = facetValues?.map(fv => state.profileConfig?.language_basic?.map(lang => Number(lang.id)).includes(fv.value) ? {...fv, selected: true} : fv);

  const [selectedValues, setSelectedValues] = useState(
    facetValues
      ?.filter((fv) => fv.selected)
      .map((fv) => fv.value));

  useEffect(() =>
    {
      if(facetValues?.length > 0 && !once){
        setSelectedValues(
          facetValues?.filter((fv) => fv.selected)
            .map((fv) => fv.value));
        setOnce(true);
      }
    },[facetValues]);

  useEffect(() => {
    if(selectedValues) {
    setFilter(field, selectedValues, filterType);
    }
  },[selectedValues]);



 const viewProps = {
    className,
    onMoreClick: handleClickMore.bind(this, facetValues?.length),
    onRemove: (value) => {
      setSelectedValues([...selectedValues.filter(item => item !== value)]);
    },
    onChange: (value) => {
      addFilter(field, value, filterType, persistent);
    },
   onSelect: (value) => {
     setSelectedValues([...selectedValues, value]);
     setFilter(field, value, filterType);
    },
    options: facetValues?.slice(0, more),
    showMore: facetValues?.length > more,
    values: selectedValues,
    showSearch: isFilterable,
    onSearch: (value) => {
      handleFacetSearch(value);
    },
    searchPlaceholder: `Filter ${label}`,
    ...rest
  };

  const allLanguagesArray = state?.metaData?.languages?.map(lang => lang.id);
  const onClickAllLanguages = () => {
    if(!allLanguages) {
      setSelectedValues([]);
      setAllLanguages(true);
    }
  };

  useEffect(() => {
    if(selectedValues?.length > 0){
      setAllLanguages(false);
    }else{
      setAllLanguages(true);
    }
  },[selectedValues]);
  
const LanguageToggles = () => {
  return <div className="sui-multi-checkbox-facet select-nationality">
           {selectedValues.map((lang) => {
             const label = state?.metaData?.languages.find(md => md.id === lang).label;
      return (
        <qz-button
          key={lang}
          size="label"
          dark=""
          outline={undefined}
          onClick={() => setSelectedValues(selectedValues.filter(value => value !== lang))}>
          {`${label} (${viewProps.options?.find(option => option.value === Number(lang))?.count || '0'})  `  }
        </qz-button>
      );
    })}
  </div>
};
  return (
    <>
      <div class="select-language">
        <div ref={containerRef} className="relative sui-multi-checkbox-facet">
          {viewProps.options?.length < 1 && <div>${Drupal.t('apw.dashboard.facets.no_matching_options')}</div>}
          <label
            key='key-allLanguages'
            htmlFor="allLanguages"
            className="sui-multi-checkbox-facet__option-label"
          > <div className="sui-multi-checkbox-facet__option-input-wrapper">
              <qz-button
                data-transaction-name={`facet - ${viewProps.label}`}
                size='label'
                dark={ allLanguages ? '' : undefined} outline={allLanguages ? undefined : ''}
                onClick={() => onClickAllLanguages()}
              >{`${Drupal.t('apw.dashboard.facets.all_languages')}`}</qz-button>
            </div>
          </label>
          <LanguageToggles/>
          <CheckPicker data={state?.metaData?.languages.map(lang => {
            return({value: lang.id, label: `${lang.label}(${viewProps.options?.find(option => option.value === lang.id)?.count || '0'})`})})}
                       onChange={(value, event) => setSelectedValues(value)}
                    value={selectedValues}
                    container={()=>current}
                    virtualized={true}
                    cleanable={false}
                    placeholder={' '}
                    label={`${Drupal.t('apw.dashboard.facets.languages')}`}
                    sticky={false}
                    countable={false}
                    locale={{searchPlaceholder: Drupal.t('apw.dashboard.easyfind.facets.search')}}
          />
        </div>
      </div>
    </>
  )
};

export default FacetContainer;
