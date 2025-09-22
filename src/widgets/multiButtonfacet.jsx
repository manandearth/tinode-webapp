import React from "react";

function MultiButtonFacet({
  className,
  label,
  onMoreClick,
  onRemove,
  onSelect,
  options,
  showMore,
  showSearch,
  onSearch,
  searchPlaceholder
}) {
  return (
<>
      {showSearch && (
        <div className="sui-facet-search">
          <input
            className="sui-facet-search__text-input"
            type="search"
            placeholder={searchPlaceholder || "Search"}
            onChange={(e) => {
              onSearch(e.target.value);
            }}
          />
        </div>
      )}

      <div className="sui-multi-checkbox-facet">
        {options.length < 1 && <div>${Drupal.t('apw.dashboard.facets.no_matching_options')}</div>}
        {options.map((option) => {
          const checked = option.selected;
          const value = option.value;

          const formatValue = (val) => {
            if(label === 'gender') {
              if (val === 'F') {
              return Drupal.t('apw.dashboard.facets.female_aupair')
            } else {
              return Drupal.t('apw.dashboard.facets.male_aupair')}
            } else {
              return val;
            }
          }; 
          return (
            <label
              key={`key - ${option.value}`}
              htmlFor={`facet_${label}
                ${option.value}
              `}
              className="sui-multi-checkbox-facet__option-label"
            >
              <div className="sui-multi-checkbox-facet__option-input-wrapper">
                <qz-button
                  data-transaction-name={`facet - ${label}`}
                  size='label'
            dark={ checked ? '' : undefined} outline={checked ? undefined : ''}
                  onClick={() => (checked ? onRemove(value) : onSelect(value))}
                >{`${formatValue(option.value)}(${option.count.toLocaleString("en")})`}</qz-button>

  

              </div>
            </label>
          );
        })}
      </div>

      {showMore && (
        <button
          type="button"
          className="sui-facet-view-more"
          onClick={onMoreClick}
          aria-label="Show more options"
        >
          + More
        </button>
      )}
    </>
  );
}

export default MultiButtonFacet;
