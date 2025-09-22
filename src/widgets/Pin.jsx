import React from 'react';
const Pin = props => {
  //Pins
    // const me = props.tinode.getMeTopic();
  const me = props.me;
  const pins = me.private?.pinned || [];
  const [pinned, setPinned] = React.useState(pins.includes(props.item));


  const handlePin = () => {
      if (!pinned) {
      me.setMeta(
        {desc:
         {private: {pinned: [...pins, props.item]}}
        }
      );
        setPinned(true);
      } else {
        const filteredPinned = pins.filter(topic => topic !== props.item);
      me.setMeta(
        {desc:
         {private: {pinned: filteredPinned.length > 0 ? filteredPinned : ['0']}}
        }
      );
        setPinned(false);
    }
  };

  React.useEffect(() => {
    setPinned(pins.includes(props.item));
  },[props.item, props.me.private?.pinned]);
  
return (

  <div onClick={() => handlePin(props.item)}><i className={`pin-icon${pinned ? ' pin-icon--filled' : ''}`}></i></div>
)  
}
export default Pin;
