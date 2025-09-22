import * as React from 'react';

import { Tinode } from 'tinode-sdk';

import { idToColorClass } from '../lib/strformat.js';
import { sanitizeUrlForMime } from '../lib/utils.js';
const LetterTile = (props) => {
  let tile;
  const [avatar, setAvatar] = React.useState(props.avatar);
  if (avatar === true) {
      const isGroup = Tinode.isGroupTopicName(props.topic);
      const iconColor = idToColorClass(props.topic, isGroup);
      if (props.topic && props.title && props.title.trim()) {
        const letter = props.title.trim().charAt(0);
        const className = 'lettertile ' + iconColor + (props.deleted ? ' disabled' : '');
        tile = (<div className={className}><div>{letter}</div></div>);
      } else {
        const className = 'material-icons ' + iconColor + (props.deleted ? ' disabled' : '');
        tile = isGroup ? <i className={className}>group</i> : <i className={className}>person</i>;
      }
    } else if (avatar) {
      const url = props.tinode.authorizeURL(sanitizeUrlForMime(props.avatar, 'image'));
      // If avatar image is invalid, show a placeholder.
      const className = 'avatar' + (props.deleted ? ' deleted' : '');
      tile = <img
                 className={className}
                 alt={props.title}
                 title={props.title}
                 src={url}
                 onError={(e)=>{
                   e.target.onerror = "";
                   setAvatar(true);
                 }
                 } />;
    } else {
      tile = null;
    }
    return tile;
};

export default LetterTile;
