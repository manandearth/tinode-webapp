import {useState, useEffect, useContext, useRef} from "react";
import { helpers } from "@elastic/search-ui";
import {DatePicker} from 'rsuite';
import {useSearch} from "@elastic/react-search-ui";
import { useDashboardState } from '../../provider.jsx';


const { markSelectedFacetValuesFromFilters } = helpers;

const FacetContainer = ({
  className,
  field,
  filterType = "range",
  label,
  view,
  placement,
  isFilterable = false,
  show = 5,
  persistent = false,
  ...rest
} ) => {
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify } = useSearch();
  const {state} = useDashboardState();

  const [searchTerm, setSearchTerm] = useState("");

  const accentFold = (str) =>
        typeof str === "string"
        ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        : "";

  const handleFacetSearch = (searchTerm) => {
    setSearchTerm(searchTerm);
  };
  const facetsForField = Object.keys(facets).length > 0 && facets[field[0]];

  // the field we are viewing is [0] but the field whose value we change is [1]
  const facet = facetsForField[0];
  let facetValues = facetsForField[0] && markSelectedFacetValuesFromFilters(
    facet,
    filters,
    field[0],
    filterType
  )?.data;

  const [once, setOnce] = useState(false);

  const firstDayOfMonth = (date) => {
    return new Date(Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      1,
      0, 0, 0, 0
    ));
  };

  const lastDayOfMonth = (date) => {
    // First day of the *next* month UTC
    const firstNextMonth = new Date(Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth() + 1,
      1, 0, 0, 0, 0
    ));

    // Subtract 1 day in ms
    return new Date(firstNextMonth.getTime() - 24 * 60 * 60 * 1000);
  };

  const initialValues = () => {
    const now = Date.now();
    const today = new Date()
    const sixMonthsFromNow = firstDayOfMonth(new Date(today.setMonth(today.getMonth() + 6))).getTime();
    const aYearFromNow = lastDayOfMonth(new Date(today.setMonth(today.getMonth() + 12))).getTime();
    const aYearAgo = today.setMonth(today.getMonth() - 24);
    const startDateMin = state.profileConfig?.start_date_min_real;
    const startDateMax = state.profileConfig?.start_date_max;
    const noDatesAreSet = state.profileConfig?.start_date_min_real === 0;
    // THIS IS MIN DATE
    if(field?.[0] === 'field_start_date_min'){
      const configDate = new Date(startDateMin);
      if(noDatesAreSet || (startDateMin < now && startDateMax < now)){
        return [sixMonthsFromNow];
      } else {
        return [state.profileConfig?.start_date_min_real];
      }
    } else {
      // THIS IS MAX DATE
      if(field?.[0] === 'field_start_date_max'){
        const configDate = new Date(startDateMax);
        if(startDateMax === 0 || (startDateMin < now && startDateMax < now)){
          return [aYearFromNow];
        } else {
          return [state.profileConfig?.start_date_max];
        }
      }
    }
  }

   const [selectedValues, setSelectedValues] = useState(() => {
    return initialValues();
  });


  useEffect(() =>
    {
      if(!once){
        setSelectedValues(initialValues());
        setOnce(true);
      }
    },[]);


  useEffect(() => {
    selectedValues && setFilter(field[1], field[1] === 'field_start_date_max' ? {gte: Math.min.apply(null, selectedValues)} : {lte: Math.max.apply(null, selectedValues)}, filterType);
  }, [selectedValues]);


  const viewProps = {
    className,
    label: field[0] === "field_start_date_min" ? Drupal.t('apw.dashboard.profile.filter.start_date_min'): Drupal.t('apw.dashboard.profile.filter.start_date_max'),

    onRemove: (value) => {
      removeFilter(field[0], value, filterType);

    },
    onChange: (value) => {
      setFilter(field[1], field[0] === "field_start_date_min" ? {gte: value } : {lte: value }, filterType);
    },
      onSelect: (value) => {
        setSelectedValues([Math.floor(new Date(value).getTime())])
      // setFilter(field[1], field[0] === "field_start_date_min" ? {gte: value } : {lte: value }, filterType);
    },
    options: facetValues,
    values: selectedValues,
    ...rest
  };


  const [value, setValue] = useState(new Date(selectedValues[0]))

  const dateToUnix = val => Math.floor(new Date(val).getTime() / 1000);
  const calendarIcon = () => <qz-icon width="24" height="24" name="date" color="brand-fg"></qz-icon>;
  const containerRef = useRef(null);

  const today = new Date();
  return (
    <div className="datepicker-container" ref={containerRef}>
      <DatePicker
        value={new Date(selectedValues[0])}
        limitEndYear={3}
        limitStartYear={1}
        format="MM/yyyy"
        oneTap
        shouldDisableDate={(date) => date < today}
        onSelect={(val) => viewProps.onSelect(val)}
        cleanable={false}
        caretAs={calendarIcon}
        placement={placement}
        container={containerRef.current}
        onFocus={(e) => e.target.readOnly = true}
      />
  </div>
  );
};

export default FacetContainer;
