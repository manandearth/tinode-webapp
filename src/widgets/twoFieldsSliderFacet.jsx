import { useState, useEffect } from "react";
import {RangeSlider} from 'rsuite';
import {SearchContext} from "@elastic/react-search-ui";
import {useContext} from "react";

function TwoFieldsSliderFacet(props) {
  const context = useContext(SearchContext);
  const minValue = Math.min(...props.options[0].map(val => val.value));
  const maxValue = Math.max(...props.options[1].map(val => val.value));
  const defaultMin = () => {
    if (props.label === 'duration') {
      return 1;
    } else {
      if (props.label === 'children age') {
        return 0; }
    }
  };
const defaultMax = () => {
    if (props.label === 'duration') {
      return 24;
    } else {
      if (props.label === 'children age') {
        return 18; }
    }
  };
  
  const [value, setValue] = useState([minValue || defaultMin() ? 1 : 0 , maxValue || defaultMax()]);

  const range = (start, stop) => Array.from({ length: stop - start + 1 }, (_, i) => start + i);

  useEffect(() => {
    if (props.label === 'duration'){
    if (!context.driver.state.filters?.find(field => field.field === 'field_duration_max')) {
      setValue([minValue, maxValue]);
    };
    } else {
      if (props.label === 'children age'){
 if (!context.driver.state.filters?.find(field => field.field === 'field_children_age_max')) {
      setValue([minValue, maxValue]);
      }}
    }}, [context.driver.state.filters]);
  
  const barClassName = 'dashboard-slider-bar';
  const handleMarking = (val) => {

    if (val === 17 || val === 35 || props.options[0].map(val => val.value).includes(val)){
      return <div className="dashboard-slider-marking">{val}</div>;
    }};

  const handleChange = (val) => {
    if(props.label === 'duration') {
      props.onChange([range(1, val[1]), range(val[0],24)]);
    } else {
      if(props.label === 'children age'){
        props.onChange([range(0, val[1]), range(val[0],18)]);
      }
    } 
  }
  const sliderMinValue = 1;
  const sliderMaxValue = defaultMax();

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
    max={defaultMax()}
    min={1}
    onChange={val => {
      setValue(val);
    }}
    onChangeCommitted={val => {
      handleChange(val);}}
  />
  <div className="slider-range">
    {sliderValues()}
  </div>
  
</>
  );
}

export default TwoFieldsSliderFacet;
