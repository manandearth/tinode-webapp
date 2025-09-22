import {
  FacetContainerProps,
  FacetViewProps,
  MultiCheckboxFacet
} from "@elastic/react-search-ui-views";
import { helpers } from "@elastic/search-ui";
import React from "react";
import { useState } from "react";
import { useSearch } from "@elastic/react-search-ui";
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

  const [more, setMore] = useState(show);

  const accentFold = (str) =>
        typeof str === "string"
        ? str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        : "";

  const handleClickMore = (totalOptions) => {
    let visibleOptionsCount = more + 10;
    const showingAll = visibleOptionsCount >= totalOptions;
    if (showingAll) visibleOptionsCount = totalOptions;

    a11yNotify("moreFilters", { visibleOptionsCount, showingAll });

    setMore(visibleOptionsCount);
  };

  const facetsForFieldOne = facets[fields[0]];
  const facetsForFieldTwo = facets[fields[1]];

  // By using `[0]`, we are currently assuming only 1 facet per field. This will likely be enforced
  // in future version, so instead of an array, there will only be one facet allowed per field.
  const facetOne = facetsForFieldOne[0];
  const facetTwo = facetsForFieldTwo[0];

  let facetOneValues = markSelectedFacetValuesFromFilters(
    facetOne,
    filters,
    fields[0],
    filterType
  ).data;
  let facetTwoValues = markSelectedFacetValuesFromFilters(
    facetTwo,
    filters,
    fields[1],
    filterType
  ).data;
  const facetOneSelectedValues = facetOneValues
    .filter((fv) => fv.selected)
    .map((fv) => fv.value);
  const facetTwoselectedValues = facetTwoValues
    .filter((fv) => fv.selected)
    .map((fv) => fv.value);

  const View = view || MultiCheckboxFacet;
  const viewProps = {
    className,
    label,
    onMoreClick: handleClickMore.bind(this, facetOneValues.length),
    onRemove: (value) => {
      removeFilter(fields[0], value, filterType);
      removeFilter(fields[1], value, filterType);
    },
    onChange: (value) => {
      setFilter(fields[0], value[0], filterType);
      setFilter(fields[1], value[1], filterType);
    },
    onSelect: (value) => {
      setFilter(fields[0], value, filterType);

    },
    options: [facetOneValues.slice(0, more), facetTwoValues.slice(0, more)],
    showMore: facetOneValues.length > more,
    values: [facetOneSelectedValues, facetTwoselectedValues],
    ...rest
  };

  return <View {...viewProps} />;
};

export default FacetContainer;
