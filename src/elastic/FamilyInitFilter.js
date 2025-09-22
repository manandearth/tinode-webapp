import ebs from 'elastic-builder';

export class FamilyInitFilter {
// family searching an aupair
  constructor(profileConfig) {
    this.profile = profileConfig;
  }

  filter() {
    const boolQuery = ebs.boolQuery();
    boolQuery.must(ebs.boolQuery().should(ebs.termsQuery('field_gender', this.profile.gender)));
    
    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_aupair_age').gte(this.profile.aupair_age_min).lte(this.profile.aupair_age_max)));
    
    boolQuery.must(ebs.boolQuery().filter(ebs.rangeQuery('field_start_date_min').lte(this.profile.start_date_max)));
    
    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_start_date_max').gte(this.profile.start_date_min)));
    
    this.profile.nationality_aupair?.length > 0 && boolQuery.must(ebs.boolQuery().should(ebs.termsQuery('field_nation_aupair.target_id', this.profile.nationality_aupair?.map(nation => nation.id))));
    this.profile.language_basic?.length > 0 && boolQuery.must(ebs.boolQuery().should(ebs.termsQuery('field_language_combined.target_id', this.profile.language_basic.map(lang => lang.id))));
    
    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_duration_min').lte(this.profile.duration_max)));
    boolQuery.must(ebs.boolQuery().should(ebs.rangeQuery('field_duration_max').gte(this.profile.duration_min)));

    if(this.profile?.smoker_aupair === false) {
      boolQuery.must(ebs.boolQuery().must(ebs.matchQuery('is_smoker', this.profile.smoker_aupair)));
    } 
    if(this.profile?.driver === true) {
      boolQuery.must(ebs.boolQuery().must(ebs.matchQuery('has_drivers_license', this.profile.driver)));
    }                                       
  if(this.profile?.housework === true) {
      boolQuery.must(ebs.boolQuery().must(ebs.matchQuery('may_housework', this.profile.housework)));
  }     
    return boolQuery.getDSL();
  }

}
