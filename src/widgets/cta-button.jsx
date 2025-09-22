const CtaButton = () => { 

  const handleClick = () => window.open('/contact/selected', '_blank'); 
  
  return (<div className="cta-button-container">
        <div className="cta-text-container">
          <span>{Drupal.t('apw.dashboard.selected.cta.text')}</span>
        </div>
        <qz-button onClick={handleClick}>{Drupal.t('apw.dashboard.selected.cta.button')}</qz-button>
         </div>);
};

export default CtaButton;
