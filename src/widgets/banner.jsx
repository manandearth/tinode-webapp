import * as React from 'react';

export default function Banner (props) {
  const {banner} = props;
  if(banner === "update"){
  return (<>
            <p key={banner} className="info-box warning">To continue messaging, please upgrade your account</p>
          </>);
  }
  else if(banner === "iceBroken"){
return (<>
          <p key={banner} className="info-box warning">Great! the ice is broken.</p>
          </>);

  }
};
