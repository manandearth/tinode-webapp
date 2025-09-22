import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const PreventBackNavigation = (props) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onPageShow = (e) => {
      console.log('page show')
      if (e.persisted) {
        console.log('restored from bfcache');
        // props.callback();
      }
    };
    
    const handlePopState = () => {
      props.callback();
    };
    
    // if(window.location.pathname.includes('/profile')){
      window.addEventListener('popstate', () => handlePopState());
      window.addEventListener('pageshow', (e) => onPageShow(e));
    // }
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('unload', onPageShow);
    }
  }, []);
  
  return null;
};

export default PreventBackNavigation;
