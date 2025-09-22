import { FamilyInitFilter } from './FamilyInitFilter';
import { AupairInitFilter } from './AupairInitFilter';
import { ScoringFactory }from './ScoringFactory.js';

export class InitPostFilterFactory {

  static create(profileConfig, ownProfile) {
    const { type } = ownProfile;
    switch (type) {
    case 'family':
      return new FamilyInitFilter(profileConfig);
    case 'aupair':
      return new AupairInitFilter(profileConfig);
    default:
      throw new Error('Unknown type in own config: ' + type + '');
    }
  }
}

class InitPostFilterFacade {
  static filter(profileConfig, ownProfile) {
    const filter = InitPostFilterFactory.create(profileConfig, ownProfile);
    return filter.filter();
  }
}


class ScoreFacade {
  static score(store) {
    const scoring = ScoringFactory.create(store);
    return scoring.score();
  }
}


export const scoreQuery = (request, store) => {
  const score =  ScoreFacade.score(store);

  // wrap query into function score if any
  if (score) {
    const {function_score} = score;
    if(function_score){
      if (request.query) {
        function_score.query = request.query;
      }
      request.query = {
        function_score: {
          ...function_score,
        },
      };
    }
  }
  return request;
}

export const initialPostFilter = (profileConfig, ownProfile) => {
  return InitPostFilterFacade.filter(profileConfig, ownProfile);
};

