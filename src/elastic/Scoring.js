import esb from 'elastic-builder';

export class Score {
  constructor(store) {
    this.store = store;
  }

  score() {
    const sort = esb.sort('_score', 'desc');
    const functions = this.getScoreFunctions();
    if (functions && functions.length > 0) {
      const functionScore = esb.functionScoreQuery();
      functionScore.query(esb.matchAllQuery());
      functionScore.functions(functions);
      functionScore.scoreMode('sum'); // Summing the base score with the boost
      functionScore.boostMode('multiply');// Combine original _score and function boost
      return functionScore.getDSL();
    }
    return false;
  }

  getScoreFunctions() {
    // nothing to do here
    return [];
  }
}
