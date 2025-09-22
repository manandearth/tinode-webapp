import { Score } from './Scoring';
import ebs, { fieldValueFactorFunction, ScoreFunction } from 'elastic-builder';
import esb from 'elastic-builder';

export class FamilyScoring extends Score {
  constructor(store) {
    super(store);
  }

getScoreFunctions() {
    return [
      esb.decayScoreFunction('linear', 'field_previous_login')
        .origin(Math.floor(Date.now() / 1000))
        .scale('3d')
        .offset('0d')
        .weight(20),
      esb.decayScoreFunction('linear', 'field_received_welcome_mail_at')
        .origin(Math.floor(Date.now() / 1000))
        .scale('7d')
        .offset('0d')
        .weight(20),
      ebs.weightScoreFunction(4).filter(esb.termQuery('is_premium', true)),
      ebs.weightScoreFunction(4).filter(esb.termQuery('has_profile_picture', true)),
      ebs.weightScoreFunction(6).filter(esb.termQuery('has_dear_aupair', true)),
    ]
}
}
