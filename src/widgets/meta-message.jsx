// Message bubble with non-payload content, such as an indicator of deleted content or a date stamp.

import React from 'react';
import { FormattedMessage } from 'react-intl';
import { MIGRATION_DATE } from '../config.js';

export default class MetaMessage extends React.PureComponent {
  constructor(props) {
    super(props);
  }

  render() {
    let content = null;
    let bubbleClass = 'bubble';
    let dateClass;
    if (this.props.deleted) {
      // Message represents a range of deleted messages.
      content = <><i className="material-icons gray">block</i> <i className="gray">
        <FormattedMessage id="deleted_content"
          defaultMessage="content deleted" description="Shown when messages are deleted" />
      </i></>
      bubbleClass += ' deleted';
    } else if (this.props.date) {
      const date = new Date(this.props.date);
      if (new Date(this.props.ts) <= MIGRATION_DATE) 
     {
        return<>{null}</>} else {
      content = <>{this.props.date}</>
      bubbleClass = 'bubble-date';
      }      // A date badge.
    }

    if (!content) {
      return <>{null}</>
    }

    return (
      <li className="meta">
        <div className={bubbleClass}>
          <div className="message-content">
            {content}
          </div>
        </div>
      </li>
    );
  }
};
