import { Modal } from 'rsuite';
import {useDashboardState, useFiltersUnchanged, useAlertSetByActionButton} from "../../provider.jsx";

const ClearFilters = () => {
  const [open, setOpen] = React.useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  const {callFiltersUnchanged} = useFiltersUnchanged();
  const {callAlertSetByActionButton} = useAlertSetByActionButton();
  const {state} = useDashboardState();


  const handleButtonClick = () => {
    callFiltersUnchanged(true);
    callAlertSetByActionButton(true);
    handleClose();
    window.location.reload();
  }

  return (
    <>
      <qz-button
        outline
        size="big"
        onClick={handleOpen}
        disabled={state?.filtersUnchanged ? true : undefined}
        filter
      >
        {Drupal.t('apw.dashboard.facets.clear_filters')}
      </qz-button>

      <Modal backdrop="static" open={open} onClose={handleClose}>
        <Modal.Header>
          <h4>{Drupal.t('apw.dashboard.facets.clear_popup_title')}</h4>
        </Modal.Header>

        <Modal.Body>
          {Drupal.t('apw.dashboard.facets.clear_popup_message')}
        </Modal.Body>

        <Modal.Footer>
          <div className="flex flex-wrap justify-end gap-2">
            <qz-button onClick={handleClose} outline="">
              {Drupal.t('apw.dashboard.facets.clear_popup_cancel')}
            </qz-button>
            <qz-button onClick={handleButtonClick}>
              {Drupal.t('apw.dashboard.facets.clear_popup_yes')}
            </qz-button>
          </div>
        </Modal.Footer>
      </Modal>
    </>
  );
}
export default ClearFilters;
