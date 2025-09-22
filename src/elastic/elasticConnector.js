import ElasticsearchAPIConnector
  from '@elastic/search-ui-elasticsearch-connector';
import {
  scoreQuery,
  initialPostFilter,
} from './defaultQuery.js';
const isFamily = drupalSettings.tinode.is_family
const indexPrefix = drupalSettings.es_prefix;

const alwaysRestrict =
  [
    {
      "match": {
        "is_visible": true
      }
    },
    {
      "bool": {
        "should": [
          {
            "terms": {
              "field_status_acaio": [
                "A"
              ]
            }
          }
        ]
      }
    },
    {
      "match": {
        "full_access": true
      }
    },
    {
      "bool": {
        "must_not": [
          {
            "terms": {
              "roles": [
                "selected"
              ]
            }
          }
        ]
      }
    }
  ];


const generalRestrictionQuery = ( alwaysOwnRestrict ) => {
    return {
      defaultQuery: {
        "query": {
          "bool": {
            "must": [
              {
                "bool": {
                  "must": [
                    ...alwaysRestrict,
                    ...alwaysOwnRestrict,
                  ]
                }
              }
            ]
          }
        }
      }
    }
};



// Further queries Aupair search
const postProcess = (request, profileConfig, ownProfile, alwaysOwnRestrict, showHiddenProfiles, noFamilyFromCountryFilter ) => {
  const hiddenProfiles = profileConfig?.current?.hidden_list;
  if (request.query) {
    if (request.query.bool && generalRestrictionQuery(alwaysOwnRestrict)?.defaultQuery && 'query' in generalRestrictionQuery(alwaysOwnRestrict).defaultQuery) {
      request.query = {
        bool: {
          must: [
            {
              bool: request.query.bool
            },
            {
              bool: (generalRestrictionQuery(alwaysOwnRestrict).defaultQuery).query.bool
            },
          ]
        }
      };
    }
  } else if (!request.query && generalRestrictionQuery(alwaysOwnRestrict)?.defaultQuery && 'query' in generalRestrictionQuery(alwaysOwnRestrict).defaultQuery && profileConfig) {
    request.query = (generalRestrictionQuery(alwaysOwnRestrict).defaultQuery).query;
  }
  // Range is not supported so we are modifying here for the dates

  if (request.post_filter?.bool?.must?.find(must => must.bool?.should?.[0]?.term?.field_start_date_min)) {
    const requestString = JSON.stringify(request);
    request = JSON.parse(requestString.split('"term":{"field_start_date_min"').join('"range":{"field_start_date_min"'));
  }
  // TODO: this shouls iterate over the array in the first bool.must
  if (request.post_filter?.bool?.must?.find(must => must.bool?.should?.[0]?.term?.field_start_date_max)) {
    const requestString = JSON.stringify(request);
    request = JSON.parse(requestString.split('"term":{"field_start_date_max"').join('"range":{"field_start_date_max"'));
  }

  // the hidden list
  if(request.query?.bool && hiddenProfiles?.length > 0 &&  !showHiddenProfiles?.current) {
    request.query.bool = {must: [...request.query.bool.must, {bool: {"must_not": [{"terms": {"uid": hiddenProfiles}}]}}]}
  }

  // Handle facet for showing also aupairs who didn't select my country.
  if (isFamily  && !noFamilyFromCountryFilter.current) {
    const querySnippet = {
      "bool": {
        "should": [
          {
            "terms": {
              "family_from_country.target_id":
                ownProfile?.country_family?.map(country => country.id)

            }
          },
          {
            "bool": {
              "must_not": [
                {
                  "exists": {
                    "field": "family_from_country.target_id"
                  }
                }
              ]
            }
          }
        ]
      }
    };
    
    // when there is no searchBox text query 
    if(request.query.bool.must[0]?.bool.must?.length){
      request.query.bool.must[0].bool = {must: [...request.query.bool.must[0].bool.must, querySnippet]}
    } else {
      // when there is also a searchBox text query
      if(request.query?.bool?.must?.[1]?.bool.must?.length) {
      request.query.bool.must[1].bool = {must: [...request.query.bool.must[1].bool.must, querySnippet]}
      }
    }
  }
  // the initial state
  // the post_filter object loads first with less than 6 properties and should be caught here
  if(!request.post_filter?.bool?.must || request.post_filter.bool.must?.length < 6) {
    request.post_filter = initialPostFilter(profileConfig?.current, ownProfile);
  }

  // scoring
  request = scoreQuery(request, ownProfile);

  // trigger search when 3 char or more
  const searchStringQuery = request.query?.function_score?.query?.bool?.must?.[0]?.bool?.should;
  if(searchStringQuery?.[0]?.multi_match){
    if(searchStringQuery[0].multi_match.query?.length < 3 ){
      
      const noQuery = searchStringQuery.map(
        item => ({multimatch: {...item.multi_match, query: ''}}));
      delete request.query.function_score.query.bool.must[0].bool.should;
    }}

    

  
  return request;
}


const connector = (profileConfig, ownProfile, showHiddenProfiles, metaData, noFamilyFromCountryFilter) => {
  const maySpecialNeeds = (ownProfile) => {
    if (ownProfile?.special_needs === true) {
      return ({
        "match": {
          "may_disabled_children": ownProfile?.special_needs
        }
      })
    } else {
      return null;
    }
  };

  const maySingleParent = (ownProfile) => {
    if (ownProfile?.single_parent === true) {
      return ({
        "match": {
          "may_single_parent": ownProfile?.single_parent
        }
      })
    } else {
      return null;
    }
  };

  const mustDriversLicense = (ownProfile) => {
    if (ownProfile?.driver === false) {
      return ({
        "match": {
          "must_drivers_license": ownProfile?.driver
        }
      })
    } else {
      return null;
    }
  };
  const mayFamilySmoke = (ownProfile) => {
    if (ownProfile?.smoker_family) {
      return {
        "match": {
          "may_family_smoke": ownProfile?.smoker_family
        }
      }
    } else {
      return null;
    }
  }

  const mustAupairNationality = (ownProfile, allNations) => {
    if (ownProfile?.nationality_aupair && !ownProfile?.nationality_aupair.find(nation => nation.id === allNations)) {
      return ({
        "bool": {
          "should": [
            {
              "terms": {
                "aupair_from_nation.target_id": [...ownProfile?.nationality_aupair.map(item => Number(item.id)), allNations || 18792

                ]
              }
            },
            {
              "bool": {
                "must_not": [
                  {
                    "exists": {
                      "field": "aupair_from_nation.target_id"
                    }
                  }
                ]
              }
            }
          ]
        }
      });
    } else {
      return null;
    }
  }

  const mustAupairLanguage = (ownProfile) => {
    let arr = []
    if (ownProfile?.language_basic?.length > 0)
      arr = [...arr, ...ownProfile.language_basic.map(lang => lang.id)]
    if (ownProfile?.language_native?.length > 0)
      arr = [...arr, ...ownProfile.language_native.map(lang => lang.id)]
    if (ownProfile?.language_good?.length > 0)
      arr = [...arr, ...ownProfile.language_good.map(lang => lang.id)]
    if (arr.length === 0) {
      return null;
    } else {
      return ({
        "bool": {
          "should": [
            {
              "terms": {
                "must_aupair_language.target_id": [...new Set(arr)]
              }
            },
            {
              "bool": {
                "must_not": [
                  {
                    "exists": {
                      "field": "must_aupair_language.target_id"
                    }
                  }
                ]
              }
            }
          ]
        }
      })
    }
  }

  const myRegion = (val) => {
    return val?.[0] === 'b' ? ['b', 's'] :
      val?.[0] === 's' ? ['b', 's', 'c'] :
        ['c']
  }

  const alwaysOwnRestrict = isFamily ? [
    {
      "bool": {
        "should": [
          {
            "terms": {
              "must_be_in_region":
                myRegion(ownProfile?.region)
            }
          },
          {
            "bool": {
              "must_not": [
                {
                  "exists": {
                    "field": "must_be_in_region"
                  }
                }
              ]
            }
          }
        ]
      }
    },
    {
      "bool": {
        "should": [
          {
            "range": {
              "field_children_age_min": {
                "lte": ownProfile?.children_age_max ?? ownProfile?.children_age_min
              }
            }
          }
        ]
      }
    },
    {
      "bool": {
        "should": [
          {
            "range": {
              "field_children_age_max": {
                "gte": ownProfile?.children_age_min
              }
            }
          }
        ]
      }
    },
    mayFamilySmoke(ownProfile),
    maySpecialNeeds(ownProfile),
    maySingleParent(ownProfile)
  ].filter(rule => rule !== null) : [
    {
      "bool": {
        "should": [
          {
            "range": {
              "field_aupair_age_min": {
                "lte": ownProfile?.age
              }
            }
          }
        ]
      }
    },
    {
      "bool": {
        "should": [
          {
            "range": {
              "field_aupair_age_max": {
                "gte": ownProfile?.age
              }
            }
          }
        ]
      }
    },
    {
      "bool": {
        "should": [
          {
            "terms": {
              "must_gender": ownProfile?.gender

            }
          },
          {
            "bool": {
              "must_not": [
                {
                  "exists": {
                    "field": "must_gender"
                  }
                }
              ]
            }
          }
        ]
      }
    },
    mustDriversLicense(ownProfile),
    mustAupairLanguage(ownProfile),
    mustAupairNationality(ownProfile, metaData?.all_nationalities)
  ].filter(rule => rule !== null);


  return new ElasticsearchAPIConnector(
    {
      host: '/api-proxy/search',
      index: [drupalSettings.tinode.is_family ? `${indexPrefix}-apw-aupair-user` : `${indexPrefix}-apw-family-user`]

    },
    (request) => postProcess(request, profileConfig, ownProfile, alwaysOwnRestrict, showHiddenProfiles, noFamilyFromCountryFilter )
  );
}

export default connector
