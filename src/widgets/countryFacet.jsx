import { useState, useEffect, useRef } from "react";
import { helpers } from "@elastic/search-ui";
import { useSearch } from "@elastic/react-search-ui";
import { useDashboardState } from '../../provider.jsx';
import { CheckPicker, Modal } from 'rsuite';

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
  const initialValues = state?.profileConfig?.country_family;
  const [open, setOpen] = React.useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const [selectedValues, setSelectedValues] = useState(
    initialValues?.length > 0 && +initialValues[0].id !== state?.metaData?.all_countries ?
      initialValues?.map(country => country.id) :
      []
  );

  useEffect(() =>
    {if(!once){
      if(initialValues?.length > 0 && +initialValues[0].id !== state?.metaData?.all_countries){
        setSelectedValues(initialValues?.map(country => country.id));
        setOnce(true);
      } else {
        setSelectedValues([]);
        setOnce(true);
      }
    }
    },[initialValues]);

  const country_mapping = state?.metaData?.countries;
  const containerRef = useRef(null);
  const current = containerRef.current


  useEffect(() => {
    if(selectedValues?.length > 0){
      setFilter(field, selectedValues, filterType);
    } else {
      setFilter(field, [], filterType);
    }
  },[selectedValues]);

  const handleChange = (value) => {
    if (value.length <= 7) {
      setSelectedValues(value);
    } else {
      handleOpen();
    }
  };

  const CountryToggles = () => {
    return <div className="sui-multi-checkbox-facet select-nationality">
             {selectedValues?.map((nation) => {
        const label = country_mapping?.[nation];
        return (
          <qz-button
            key={nation}
            size="label"
            dark=""
            outline={undefined}
            onClick={() => setSelectedValues(selectedValues.filter(value => value !== nation))}>
            {`${label} (${facetValues?.find(option => option.value === Number(nation))?.count || '0'})  `  }
          </qz-button>
        );
      })}
    </div>
  };

  return (
    <>
      <div ref={containerRef} className="relative sui-multi-checkbox-facet select-country">
        {facetValues?.length < 1 && <div>{Drupal.t('apw.dashboard.facets.no_matching_options')}</div>}
        <CountryToggles/>
        <CheckPicker
          data={country_mapping && Object.entries(country_mapping)
            ?.map(val => {
              return({value: val[0], label: `${val[1]} (${facetValues?.find(option => option.value === Number(val[0]))?.count || '0'})`})
            })
          }
          onChange={(value, event) => handleChange(value)}
          value={selectedValues?.map(i => String(i))}
          container={()=>current}
          virtualized={true}
          cleanable={false}
          label={`${Drupal.t('apw.dashboard.facets.countries')}`}
          placeholder={' '}
          sticky={false}
          countable={false}
          locale={{searchPlaceholder: Drupal.t('apw.dashboard.easyfind.facets.search')}}
        />
      </div>

      <Modal backdrop="static" open={open} onClose={handleClose}>
        <Modal.Header>
          <h4>{Drupal.t('apw.dashboard.facets.country_limit_title')}</h4>
        </Modal.Header>

        <Modal.Body>
          {Drupal.t('apw.dashboard.facets.country_limit_text')}
        </Modal.Body>
      </Modal>
    </>
  );
};

export default FacetContainer;
