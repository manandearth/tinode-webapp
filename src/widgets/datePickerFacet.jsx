import React  from "react";
import {DatePicker} from 'rsuite';
import {SearchContext} from "@elastic/react-search-ui";
import {useContext} from "react";
import { useFacetAction } from '../../provider.jsx';

function DatePickerFacet(props) {
  const {callFacet} = useFacetAction();
  const context = useContext(SearchContext);
  const currentState = window.localStorage.appState && JSON.parse(window.localStorage.appState);
  const field =  props.field[0];

  const [value, setValue] = React.useState(
    currentState?.facetState?.[field] ? new Date(currentState?.facetState?.[field]) : new Date(currentState?.profileConfig?.[field.split('field_')[1]]));
    const dateToUnix = val => Math.floor(new Date(val).getTime() / 1000);
  
  const handleChange = (val) => {
    callFacet({
      ...currentState?.facetState,
      [field]: val});
    props.onChange(dateToUnix(val) * 1000);
    setValue(dateToUnix(val) * 1000);
  };
  

  const updateFilter = (value) => {
    context.driver.setFilter('', value);
  };

  const today = new Date();
    return (
      <DatePicker 
        value={value} 
        limitEndYear={3} 
        limitStartYear={today.getYear() + 1900} 
        format="yyyy-MM" oneTap 
        onSelect={(val) => handleChange(val)} 
        placeholder={props.label} 
        onFocus={(e) => e.target.readOnly = true}
      />
  );
}

export default DatePickerFacet;
