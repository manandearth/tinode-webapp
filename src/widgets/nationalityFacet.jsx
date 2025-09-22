import {useState, useEffect, useRef, useMemo} from "react";
import { helpers } from "@elastic/search-ui";
import { useSearch } from "@elastic/react-search-ui";
import { useDashboardState } from '../../provider.jsx';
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
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify, clearFilters } =
        useSearch();
  const {state} = useDashboardState();

  const facetsForField = facets[field];
  const facet = facetsForField?.[0];
  let facetValues = facet && markSelectedFacetValuesFromFilters(
    facet,
    filters,
    field,
    filterType
  )?.data;

  const [once, setOnce] = useState(false);
  const initialValues =
        state.profileConfig?.nationality_aupair;
  const [allNationalities, setAllNationalities] = useState(initialValues?.length < 1 );
  const [selectedValues, setSelectedValues] = useState(
    initialValues?.length > 0 && +initialValues[0].id !== state?.metaData?.all_nationalities ?
      initialValues?.map(nationality => nationality.id) :
      []
  );

  const containerRef = useRef(null);
  const current = containerRef.current;

  const eueftaArray = state?.metaData?.euefta_nationalities;
  const nationalities = state?.metaData?.nationalities;
  const countries = state?.metaData?.countries;
  const countryToNationalityMap = state?.metaData?.country_to_nationality_map;

  const country_mapping = useMemo(() => {
    const result = {};

    for (const countryId in countryToNationalityMap) {
      const nationalityId = countryToNationalityMap[countryId];

      if (nationalityId in nationalities && countryId in countries) {
        result[nationalityId] = countries[countryId];
      }
    }

    return result;
  }, [countries, nationalities, countryToNationalityMap]);

  const initialIsEuEftaList = useMemo(() => {
    const idsFromObject = initialValues.map(nationality => nationality.id);
    const sanitizedEuEftaArray = [...new Set(eueftaArray)];
    const sanitizedInitialNationalities = [...new Set(idsFromObject)];

    if (sanitizedEuEftaArray.length !== sanitizedInitialNationalities.length) return false;

    const sortedEuEftaArray = sanitizedEuEftaArray.sort();
    const sortedInitialNationalities = sanitizedInitialNationalities.sort();

    return sortedEuEftaArray.every((id, index) => id === sortedInitialNationalities[index]);
  }, [eueftaArray, initialValues]);

  const [euefta, setEuefta] = useState(initialIsEuEftaList);

  useEffect(() => {
    if(!once){
      if(initialValues?.length > 0 && +initialValues[0].id !== state?.metaData?.all_nationalities){
        setSelectedValues(initialValues?.map(nationality => nationality.id));
        setOnce(true);
      } else {
        setSelectedValues([]);
        setOnce(true);
      }
    }
  },[initialValues]);

  useEffect(() => {
    if(selectedValues?.length > 0){
      setFilter(field, selectedValues, filterType);
      setAllNationalities(false);
    } else {
      setFilter(field, [], filterType);
      setAllNationalities(true);
      setEuefta(false);
    }
  },[selectedValues]);

  const onClickEuefta = () => {
    if (!euefta) {
      const existingValues = selectedValues || [];
      const newValues = eueftaArray.filter(
        val => !existingValues?.includes(val)
      );

      setSelectedValues([...existingValues, ...newValues]);
      setEuefta(true);
    } else {
      if (selectedValues?.length > 0) {
        setSelectedValues(
          selectedValues.filter(country => !eueftaArray?.includes(String(country)))
        );
      }
      setEuefta(false);
    }
  };

  const onClickAllNationalities = () => {
    setSelectedValues([]);
    setEuefta(false);
    setAllNationalities(true);
  };

  const NationToggles = () => {
    return <div className="sui-multi-checkbox-facet select-nationality">
             {selectedValues?.map((nation) => {
        const label = country_mapping?.[nation];
        return (
          <qz-button
            key={nation}
            size="label"
            dark=""
            outline={undefined}
            onClick={() => {
              setSelectedValues(selectedValues.filter(value => value !== nation));
            }}
          >
            {`${label} (${facetValues?.find(option => option.value === Number(nation))?.count || '0'})  `  }
          </qz-button>
        );
      })}
    </div>
  };

  return (
    <>
      <div ref={containerRef} className="relative">
        <div className="sui-multi-checkbox-facet select-nationality">
          {facetValues?.length < 1 && <div>{Drupal.t('apw.dashboard.facets.no_matching_options')}</div>}
          <label
            key='key-allNationalities'
            htmlFor="allNationalities"
            className="sui-multi-checkbox-facet__option-label"
          > <div className="sui-multi-checkbox-facet__option-input-wrapper">
              <qz-button
                data-transaction-name={`facet-all-nationalities`}
                size='label'
                dark={ allNationalities ? '' : undefined} outline={allNationalities ? undefined : ''}
                onClick={() => onClickAllNationalities()}
              >{`${Drupal.t('apw.dashboard.facets.all_nationalities')}`}</qz-button>
            </div>
          </label>
          <label
            key='key-euefta'
            htmlFor="euefta"
            className="sui-multi-checkbox-facet__option-label"
          > <div className="sui-multi-checkbox-facet__option-input-wrapper">
              <qz-button
                data-transaction-name={`facet-eu-efta}`}
                size='label'
                dark={ euefta ? '' : undefined} outline={euefta ? undefined : ''}
                onClick={() => onClickEuefta()}
              >{`${Drupal.t('apw.dashboard.facets.euefta')}`}</qz-button>
            </div>
          </label>
          <NationToggles />
        </div>
        <CheckPicker
          data={country_mapping && Object.entries(country_mapping)?.map(val => {
            return({value: val[0], label: `${val[1]}(${facetValues?.find(option => option.value === Number(val[0]))?.count || '0'})`})
          })}
          onChange={(value, event) => {
            setSelectedValues(value);
          }}
          value={selectedValues?.map(i => String(i))}
          container={()=>current}
          virtualized={true}
          cleanable={false}
          label={`${Drupal.t('apw.dashboard.facets.nationalities')}`}
          placeholder={' '}
          sticky={false}
          countable={false}
          locale={{searchPlaceholder: Drupal.t('apw.dashboard.easyfind.facets.search')}}
        />

      </div>
    </>
  )
};

export default FacetContainer;
