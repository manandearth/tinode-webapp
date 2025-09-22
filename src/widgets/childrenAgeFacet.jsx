import { useState, useEffect, useContext } from "react";
import { helpers } from "@elastic/search-ui";
import {useSearch} from "@elastic/react-search-ui";
import { useDashboardState } from '../../provider.jsx';
import {RangeSlider} from 'rsuite';


const { markSelectedFacetValuesFromFilters } = helpers;

const FacetContainer = ({
  className,
  fields,
  filterType = "all",
  label,
  view,
  isFilterable = false,
  show = 5,
  persistent = false,
  ...rest
}) => {

  
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify } =
    useSearch();

  const {state} = useDashboardState();

  const accentFold = (str) =>
        typeof str === "string"
        ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        : "";
  
  const facetsForFieldOne = facets[fields[0]];
  const facetsForFieldTwo = facets[fields[1]];

  // By using `[0]`, we are currently assuming only 1 facet per field. This will likely be enforced
  // in future version, so instead of an array, there will only be one facet allowed per field.
  const facetOne = facetsForFieldOne?.[0];
  const facetTwo = facetsForFieldTwo?.[0];
  
  let facetOneValues = facetsForFieldOne && markSelectedFacetValuesFromFilters(
    facetOne,
    filters,
    fields[0],
    filterType
  )?.data;
  let facetTwoValues = facetsForFieldTwo && markSelectedFacetValuesFromFilters(
    facetTwo,
    filters,
    fields[1],
    filterType
  )?.data;

  const [once, setOnce] = useState(false);

  const initialValues = [state.profileConfig?.children_age_min,
                         state.profileConfig?.children_age_max];
  
  
  const facetOneSelectedValues = facetOneValues
    ?.filter((fv) => fv.selected)
    .map((fv) => fv.value);
  const facetTwoselectedValues = facetTwoValues
    ?.filter((fv) => fv.selected)
    .map((fv) => fv.value);

  const [selectedValues, setSelectedValues] = useState(() => {
    return initialValues;
    });

  useEffect(() =>
    {
      if(initialValues && !once){
        setSelectedValues(initialValues);
        setOnce(true);
      }
    },[initialValues]);


   const range = (start, stop) => Array.from({ length: stop - start + 1 }, (_, i) => start + i);


  useEffect(() => {
    if(selectedValues) {
      const values = [range(0, selectedValues[1]), range(selectedValues[0],18)];
      setFilter(fields[0], values[1], filterType);
      setFilter(fields[1], values[0], filterType);
    }}, [selectedValues]);

  const viewProps = {
    className,
    label,
    onChange: (value) => {
      setFilter(fields[0], value[1], filterType);
      setFilter(fields[1], value[0], filterType);
    },
    options: [facetOneValues, facetTwoValues],
    values: selectedValues,
    ...rest
  };

  const minValue = viewProps.options[0]?.length &&  Math.min(...viewProps.options[0]?.map(val => val.value));
  const maxValue = viewProps.options[1]?.length && Math.max(...viewProps.options[1]?.map(val => val.value));
  
  const [value, setValue] = useState([selectedValues[0] || 0, selectedValues[1] || selectedValues[1] === 0 ? selectedValues[1] : 18 ]);

  useEffect(() => {
    setValue([selectedValues[0] || 0 , selectedValues[1] || selectedValues[1] === 0 ? selectedValues[1] : 18]);
   }, [selectedValues]);
  
  const barClassName = 'dashboard-slider-bar';
  const handleMarking = (val) => {

    if (val === 9 || val === 18 || viewProps.options[0].map(val => val.value).includes(val)){
      return <div className="dashboard-slider-marking">{val}</div>;
    }};

  const sliderMinValue = 0;
  const sliderMaxValue = 18;

  const sliderValues = (steps = 4) => {
    const stepSize = (sliderMaxValue - sliderMinValue) / (steps - 1);
  
    return Array.from({ length: steps }, (_, i) => {
      const value = Math.round(sliderMinValue + stepSize * i);
      const leftPercent = ((value - sliderMinValue) / (sliderMaxValue - sliderMinValue)) * 100;
  
      return (
        <span
          key={i}
          style={{
            position: 'absolute',
            left: `${leftPercent}%`,
            transform: 'translateX(-50%)',
          }}
        >
          {value}
        </span>
      );
    });
  };

  return (
<>    

  <RangeSlider
    barClassName={barClassName}
    progress
    handleTitle={<qz-icon class="handle-icon" width="18" height="18" name="caret-left-right" color="white"></qz-icon>}
    renderMark={(val) => handleMarking(val)}
    value={value}
    max={18}
    min={0}
    onChange={val => {
      setValue(val);
    }}
    onChangeCommitted={val => {
      setSelectedValues(val);}}
  />
  <div className="slider-range">
    {sliderValues()}
  </div>
  
</>
  );
}

export default FacetContainer;
