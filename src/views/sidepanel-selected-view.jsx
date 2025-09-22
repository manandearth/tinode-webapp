import React, {useState, useEffect, Suspense} from 'react';
import CtaButton from '../widgets/cta-button.jsx';


const SidePanelSelected = (props) => {

  useEffect(() => props.onTopicSelected('selected'),[]);
  return (
    <section className="favorites-sidebar-section">
      <CtaButton/>
    </section>);
};
export default SidePanelSelected;
