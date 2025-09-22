import {useState, useEffect, useContext} from "react";
import { Toggle } from 'rsuite';
import { getFilterValueDisplay } from "../lib/elasticHelpers.js";
import { useDashboardState, useHiddenProfiles } from '../../provider.jsx';
import { helpers } from "@elastic/search-ui";
import {useSearch } from "@elastic/react-search-ui";
function HiddenProfilesFacet({
 className,
  label,
  options,
  field,
  onChange,
  onRemove,
  filterType
}) {
  const {state} = useDashboardState();
  const hiddenProfiles = state?.profileConfig?.hidden_list;
  const { callShowHiddenProfiles } = useHiddenProfiles();
  const { filters, facets, addFilter, removeFilter, setFilter, a11yNotify } = useSearch();
  const [show, setShow] = useState(false)

  useEffect(() => {
    if(!show){
      callShowHiddenProfiles(false);
    } else {
      callShowHiddenProfiles(true);
    }
  }, [show]);
  
  const toggle = () => {
    setShow(!show);
    
  };
 return (
    <fieldset className={"sui-facet" + className}>
      <div className="sui-boolean-facet">
        <div className={"sui-boolean-facet__option-input-wrapper"}>
            <div className="sui-boolean-facet__option-input-wrapper">
              <Toggle
                data-transaction-name={`facet - ${label}`}
                className="sui-boolean-facet__checkbox"
                type="checkbox"
                onChange={toggle}
                checked={show}
                uncheckedChildren={hiddenProfiles?.length}
              >{label}</Toggle>
            </div>
        </div>
      </div>
      </fieldset> 
  );
}


export default HiddenProfilesFacet;
