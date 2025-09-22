import React, {createContext, useState} from 'react'

export const Context = createContext();

const Provider = ({ children }) => {
  const [unreadState, setUnreadState] = useState(() => {
    const unreadStateFromStorage = window.localStorage.getItem('unreadState')
    if(unreadStateFromStorage) {
      return unreadStateFromStorage
    } else {
      return { 
      value: 0,
      ts: new Date(),
      };
    };
  });

  const returnedValue = { unreadState, setUnreadState:
                          (val) => {
                            setUnreadState({value: val, ts: new Date()});
                          
                            window.localStorage.setItem('unreadState',JSON.stringify({value: val, ts: new Date()}))
                          }}

                          return (<Context.Provider value={returnedValue}>
                                    {children}
                                  </Context.Provider>)
}
export default Provider;
