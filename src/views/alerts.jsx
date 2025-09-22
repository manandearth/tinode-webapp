import React, {useRef, useEffect, useMemo} from 'react';
import {useAlertsAction, useDashboardState} from "../../provider.jsx";
import {Notification} from "rsuite";
import { useNavigate } from 'react-router';
import SaveFilters from "../widgets/saveFilters.jsx";
import {useSearch} from "@elastic/react-search-ui";

export default function Alerts(props) {
  const { drupalSettings } = window;
  const notices = drupalSettings?.dashboard_notices || [];
  const {state} = useDashboardState();
  const {callAlerts} = useAlertsAction();
  const navigate = useNavigate();
  const { filters: contextFilters } = useSearch();
  const filters = useMemo(() => contextFilters?.reduce((acc, curr) => {
    return Object.assign(acc, {[curr.field]: curr.values});
  }, {}), [contextFilters]);
  const handleClickFilters = () => {
    navigate('/easyfind');
    setTimeout(() => props.onHideMessagesView(), 1000);
  }

  const refNode = useRef(null);

  useEffect(() => {
    const linkToFilters = refNode.current?.querySelector('.link-to-filters');
    if(linkToFilters){
      linkToFilters.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        navigate('/easyfind', {state: {filters: true}});
        props.onHideMessagesView();
      });
    }
  }, [refNode.current]);

  return (
    <div
      ref={refNode}
      id="dashboard-alerts"
      className={`dashboard-alerts ${props.forMobile ? 'dashboard-alerts__mobile' : 'dashboard-alerts__desktop'}`}
    >
      {props?.showDrupalMessages && notices.map((notice, index) => (
        <Notification
          key={index}
          type='info'
          header={notice?.headline}
          closable
        >
          {notice.text && (
            <div className="text-sm font-['Raleway'] leading-tight" dangerouslySetInnerHTML={{ __html: notice.text }} />
          )}
        </Notification>
      ))}
      {state?.alerts?.length > 0 && state?.alerts?.map((notice, index) => (
        <Notification
          key={index}
          type={notice?.type || 'info'}
          header={notice?.headline}
          closable
          onClose={() => {
            const newAlerts = state.alerts.filter((_, i) => i !== index);
            callAlerts(newAlerts);
          }}
        >
          {notice.text && (
            <div className="text-sm font-['Raleway'] leading-tight">{notice.text}
            </div>

          )}
          {notice.save_button && (
            <div className="mt-4">
              <SaveFilters
                filters={filters}
              />
            </div>
          )}
        </Notification>
      )) }
    </div>
  );
}
