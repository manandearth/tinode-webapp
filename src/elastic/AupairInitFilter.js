import ebs from 'elastic-builder';

export class AupairInitFilter {
// aupair searching a family
  constructor(profileConfig) {
    this.profile = profileConfig;
  }

  filter() {
    const boolQuery = ebs.boolQuery();
    this.profile?.country_family?.length > 0 && boolQuery.must(ebs.boolQuery().should(ebs.termsQuery('field_country_family.target_id', this.profile.country_family?.map(country => country.id))));
    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_children_age_min').gte(this.profile.children_age_min).lte(this.profile.children_age_max)));
    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_children_age_max').gte(this.profile.children_age_min).lte(this.profile.children_age_max)));
    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_duration_min').lte(this.profile.duration_max)));
    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_duration_max').gte(this.profile.duration_min)));
 if(this.profile?.housework === false) {
      boolQuery.must(ebs.boolQuery().must(ebs.matchQuery('must_housework', this.profile.housework)));
  }
      if(this.profile?.single_parent === false) {
      boolQuery.must(ebs.boolQuery().must(ebs.matchQuery('is_single_parent', this.profile.single_parent)));
  }
 if(this.profile?.smoker_family === false) {
      boolQuery.must(ebs.boolQuery().must(ebs.matchQuery('has_smoker', this.profile.smoker_family)));
    }
    if(this.profile?.special_needs === false) {
      boolQuery.must(ebs.boolQuery().must(ebs.matchQuery('must_disabled_children', this.profile.special_needs)));
      }
    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_start_date_min').lte(this.profile.start_date_max)));

    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_start_date_max').gte(this.profile.start_date_min)));
     boolQuery.must(ebs.boolQuery().should(ebs.termsQuery('is_in_region', this.profile.region)));

    return boolQuery.getDSL();
  }

}
