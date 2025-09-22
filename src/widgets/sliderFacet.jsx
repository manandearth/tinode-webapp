import { useState, useEffect } from "react";
import {RangeSlider} from 'rsuite';
import {SearchContext, useSearch} from "@elastic/react-search-ui";
import {useContext} from "react";
import {useCurrentSearchAction, useDashboardState, useFacetAction } from '../../provider.jsx';

function SliderFacet(props) {
  const {state} = useDashboardState();
  const context = useContext(SearchContext);
  const { callCurrentSearch } = useCurrentSearchAction();
  const {callFacet} = useFacetAction();
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify } =
    useSearch();
  const [values, setValues] = useState([state?.profileConfig?.aupair_age_min || 17, state.profileConfig?.aupair_age_max || 35]);

  useEffect(() => {
    setValues([state?.profileConfig?.aupair_age_min || 17, state.profileConfig?.aupair_age_max || 35]);
  },[state?.profileConfig?.aupair_age_min, state.profileConfig?.aupair_age_max]);

  useEffect(() => {
       setFilter(props.label, range(values[0], values[1])); 
  }, [values]);
  

  const range = (start, stop) => Array.from({ length: stop - start + 1 }, (_, i) => start + i);
 
  const barClassName = 'dashboard-slider-bar';
  const sliderMinValue = 17;
  const sliderMaxValue = 35;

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
    value={values}
    max={sliderMaxValue}
    min={sliderMinValue}
    renderTooltip={(val) => `${val} years`}
    keepTooltipOpen={true} 
    constraint={(val) => val[0] <= val[1]}
    onChangeCommitted={val => {
      setValues([val[0], val[1]]);}}
    onChange={val => {
      setValues([val[0], val[1]]);
    }}
  />
  <div className="slider-range">
    {sliderValues()}
  </div>
  
</>
  );
}

export default SliderFacet;
