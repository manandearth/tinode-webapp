const familyResultsFields = {
  label: {
    snippet: {},
  },
  url_alias: {
    raw: {},
  },
  field_name_first: {
    snippet: {},
  },
  field_name_last: {
    snippet: {},
  },
  field_duration_min: {
    snippet: {},
  },
  field_duration_max: {
    snippet: {},
  },
  field_start_date_min: {
    snippet: {},
  },
  field_start_date_max: {
    snippet: {},
  },
  field_country_family: {
    snippet: {size: 100},
  },
  field_language_mother: {
    snippet:{},
  },
  field_children_age_min: {
    snippet: {},
  },
  field_children_age_max: {
    snippet: {},
  },
  field_number_children: {
    snippet: {},
  },
  username: {
    snippet: {},
  },
  uid: {
    snippet: {},
  },
  is_family: {
    snippet: {},
  },
  is_aupair: {
    snippet: {},
  },
  field_dear_aupair: {
    snippet:  {},
  },
  field_city: {
    snippet: {},
  },
};

const aupairResultsFields = {
  label: {
    snippet: {},
  },
  url_alias: {
    raw: {},
  },
   field_gender: {
    snippet: {},
  },
  field_name_first: {
    snippet: {},
  },
  field_name_last: {
    snippet: {},
  },
  field_duration_min: {
    snippet: {},
  },
  field_duration_max: {
    snippet: {},
  },
  field_start_date_min: {
    snippet: {},
  },
  field_start_date_max: {
    snippet: {},
  },
  field_aupair_age: {
    snippet:{},
  },
  field_nation_aupair: {
    snippet: {size: 100},
  },
  field_country_aupair: {
    snippet: {},
  },
  field_language_mother: {
    snippet:{},
  },
  uid: {
    snippet: {},
  }
  ,username: {
    snippet: {},
  },
  is_family: {
    snippet: {},
  },
  is_aupair: {
    snippet: {},
  },
  field_dear_family: {
    snippet: {},
  },
  is_smoker: {
    snippet: {},
  },
  has_drivers_license: {
    snippet: {},
  },
  may_housework: {
    snippet: {},
  },
  field_profile_accepted_date: {
    snipett: {},
  },
};

const familyFacets = {
  "field_gender": { type: "value", size: 2 },
  "field_aupair_age": { type: "value" },
  "field_country_family.target_id": { type: "value", size: 100 },
  "field_start_date_min": {type: "value"},
  "field_start_date_max": {type: "value"},
  "field_language_mother.label.keyword": {type: "value"},
  "field_nation_aupair.target_id": {type: "value", size: 100 },
  "has_profile_picture": {type: "value"},
  "field_duration_min": {type: "value"},
  "field_duration_max": {type: "value"},
  "field_children_age_min": {type: "value"},
  "field_children_age_max": {type: "value"},
  "has_dear_family": {type: "value"},
  "has_dear_aupair": {type: "value"},
  "field_country_aupair.target_id": {type: "value", size: 100},
  "must_housework": {type: "value"},
  "is_single_parent": {type: "value"},
  "has_smoker": {type: "value"},
  "must_disabled_children": {type: "value"},
  "uid": {type: "values"},
  "is_in_region": {type: "value"}
}

const aupairFacets = {
  "field_gender": { type: "value", size: 2 },
  "field_aupair_age": { type: "value" },
  "field_country_family.target_id": { type: "value", size: 100 },
  "field_start_date_min": {type: "value"},
  "field_start_date_max": {type: "value"},
  "field_language_combined.target_id": {type: "value", size: 100},
  "field_nation_aupair.target_id": {type: "value", size: 100},
  "has_profile_picture": {type: "value"},
  "field_duration_min": {type: "value"},
  "field_duration_max": {type: "value"},
  "field_children_age_min": {type: "value"},
  "field_children_age_max": {type: "value"},
  "has_dear_family": {type: "value"},
  "has_dear_aupair": {type: "value"},
  "is_smoker": {type: "value"},
  "has_drivers_license": {type: "value"},
  "may_housework": {type: "value"},
  "field_country_aupair.target_id": {type: "value", size: 100},
  "uid": {type: "values"}
}

const searchConfig = (profileConfig, ownProfile, metaData, connector, showHiddenProfiles, noFamilyFromCountryFilter) => {
  return  ({
  // debug: true,
  searchQuery: {
    search_fields: {
      field_name_first: {},
      field_name_last: {},
      field_city: {},
      field_dear_aupair: {},
      field_dear_family: {},
      label: {},
    },
    disjunctiveFacets: ["field_nation_aupair.target_id", "field_aupair_age", "field_gender", "field_country_family.target_id", "field_start_day_min", "field_language_mother.target_id", "field_language_good.target_id", "field_language_basic.target_id", "field_language_combined.target_id", "has_profile_picture", "is_aupair", "field_duration_min", "field_duration_max", "field_children_age_min", "field_children_age_max", "field_start_date_min", "field_start_date_max", "has_drivers_license", "may_housework", "field_country_aupair.target_id", "uid", "is_in_region", "must_housework", "is_single_parent", "has_smoker", "must_disabled_children", "is_smoker"],

           facets:
    drupalSettings.tinode.is_family ? aupairFacets : familyFacets,

    result_fields:
    drupalSettings.tinode.is_family ? aupairResultsFields : familyResultsFields,

  },
  autocompleteQuery: {
    results: {
      resultsPerPage: 0,
      search_fields: {
        'suggest': {
          weight: 3,
        },
      },
      result_fields: {
        label: {
          snippet: {
            size: 100,
            fallback: true,
          },
        },
        url: {
          raw: {},
        },
      },
    },
    suggestions: {
      types: {
        results: { fields: ['label'] },
      },
      size: 4,
    },
  },
    initialState: {
      resultsPerPage: 20,
    },
    alwaysSearchOnInitialLoad: false,
    apiConnector: connector(profileConfig, ownProfile, showHiddenProfiles, metaData, noFamilyFromCountryFilter),
    trackUrlState: false,
    });
  };

export { searchConfig }
