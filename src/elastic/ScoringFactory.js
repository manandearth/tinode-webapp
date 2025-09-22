import { FamilyScoring } from './FamilyScoring.js';
import { AupairScoring } from './AupairScoring.js';

export class ScoringFactory {

  static create(store) {
    const { type } = store;
    switch (type) {
      case 'family':
        return new AupairScoring(store);
      case 'aupair':
        return new FamilyScoring(store);
      default:
        throw new Error('Unkown type: ' + type + '');
    }
  }
}
