import React from "react";
import { Toggle } from 'rsuite';
import { getFilterValueDisplay } from "../lib/elasticHelpers.js";
import { helpers } from "@elastic/search-ui";
function SwitchFacet({
 className,
  label,
  options,
  onChange,
  onRemove
}) {

  const trueOption = options?.find((option) =>
    helpers.getFilterBooleanValue(option.value)
  );

  const isSelected = trueOption?.selected;
  const apply = () => onChange("true");
  const remove = () => onRemove("true");
  const toggle = () => {
    isSelected ? remove() : apply();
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
                checked={isSelected}
              >{label} ({trueOption?.count || '0'})</Toggle>
            </div>
        </div>
      </div>
      </fieldset>
  );
}


export default SwitchFacet;
