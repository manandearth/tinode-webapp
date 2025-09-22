import React, { useContext } from 'react';
import { SearchContext } from '@elastic/react-search-ui';

const LoadMorePager = ({ increase = 20, initialSize = 20, onBeforeLoad, onAfterLoad }) => {
const context = useContext(SearchContext);
const actions = context.driver.actions;

const currentSize = context.driver.state.resultsPerPage;
const updateSize = (newSize) => {
  // Notify parent to capture scroll position.
  onBeforeLoad?.();

  actions.setResultsPerPage(currentSize + newSize);

  // Scroll to where the user has left off.
  onAfterLoad?.(context.driver.state.results);
};
const resetSize = (initialSize) => {
  actions.setResultsPerPage(initialSize);
};

/**
 *
 * @param increase
 *   increase the results to render by this value
 * @returns {JSX.Element}
 *   a button with on click behaviour
 * @constructor
 */
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <qz-button outline="" onClick={() => updateSize(increase)}>
        {Drupal.t('apw.dashboard.facets.load_more')}
      </qz-button>

      <qz-button outline="" onClick={() => resetSize(initialSize)}>
        {Drupal.t('apw.dashboard.facets.reset_size')}
      </qz-button>
    </div>

  );
};

export default LoadMorePager;
