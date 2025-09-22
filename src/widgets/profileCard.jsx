import React, {useEffect, useRef, useState} from 'react';
import { Modal } from 'rsuite';
import {deleteMotivationLetter, deleteProfileNotes, postMotivationLetter, postProfileNotes} from "../api/api";
import Emoji from "react-emoji-render";
import {useProfileConfigAction, useDashboardState, useProfileInteractionsAction } from "../../provider.jsx";
import * as api from "../api/api";
import { useNavigate, useLocation } from 'react-router-dom';
import { useSearch } from "@elastic/react-search-ui";

export default function ProfileCard(props) {
  const {
    key,
    profileId,
    information,
    nationality,
    country,
    activityLevel,
    label,
    uid,
    period,
    duration,
    dearAupair,
    dearFamily,
    redirectToConversation,
    variant,
    handleOpenProfileModal,
    profileIsHidden,
    profileIsFavorite,
    profileIsPreferred,
    profileHasConversation,
    profileNote,
    profileMotivationLetter,
    profileIsOnline,
    profileImageAlt,
    profileImageUri,
    userType,
    familyAccountInfo,
    onFavoritesAlert,
    onPreferredAlert,
    hideMessageButton,
    favoritesRef,
    selected,
    preferred
  } = props;

  const {state} = useDashboardState();
  const navigate = useNavigate();
  const currentState =
    window.localStorage.appState && JSON.parse(window.localStorage.appState);
  const maxLengthNote = 300;
  const maxLengthMotivationLetter = 5000;
  const {callProfileConfig} = useProfileConfigAction();
  const {callProfileInteractions} = useProfileInteractionsAction();

  const userIsFamily = window.drupalSettings?.tinode.is_family;
  const [errorForNotes, setErrorForNotes] = useState('');
  const [note, setNote] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.note || '' : profileNote);
  const [savedNote, setSavedNote] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.note : profileNote);
  const [motivationLetter, setMotivationLetter] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.motivation_letter || '' : profileMotivationLetter || '');
  const [savedMotivationLetter, setSavedMotivationLetter] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.motivation_letter : profileMotivationLetter || '');
  const [errorForMotivationLetter, setErrorForMotivationLetter] = useState('');
  const [isHidden, setIsHidden] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.hidden : profileIsHidden);
  const [isInitiated, setIsInitiated] = useState(state?.profileInteractions?.[profileId]?.has_conversation);
  const [isOnline, setIsOnline] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.online : profileIsOnline);
  const [isFavorite, setIsFavorite] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.favorite : profileIsFavorite);
  const [isPreferred, setIsPreferred] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.preferred : profileIsPreferred);
  const [imgAlt, setImgAlt] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.picture?.[0]?.alt : profileImageAlt);
  const [imgUrl, setImgUrl] = useState(variant !== 'user-modal' ? state?.profileInteractions?.[profileId]?.picture?.[0]?.uri : profileImageUri);
  const [openNoteModal, setOpenNoteModal] = useState(false);
  const [openMotivationLetterModal, setOpenMotivationLetterModal] = useState(false);
  const location = useLocation();
  const { current } = useSearch();
  const cardRef = useRef(null);

  useEffect(() => {
    setSavedNote(profileNote);
    setNote(profileNote);
  }, [profileNote]);

  useEffect(() => {
    setSavedMotivationLetter(motivationLetter);
    setMotivationLetter(motivationLetter);
  }, [motivationLetter]);

  useEffect(() => {
    if(variant !== 'user-modal') {
      setSavedNote(state?.profileInteractions?.[profileId]?.note);
      setNote(state?.profileInteractions?.[profileId]?.note);
      setSavedMotivationLetter(state?.profileInteractions?.[profileId]?.motivation_letter);
      setMotivationLetter(state?.profileInteractions?.[profileId]?.motivation_letter);
      setIsHidden(state?.profileInteractions?.[profileId]?.hidden);
      setIsFavorite(state?.profileInteractions?.[profileId]?.favorite);
      setIsPreferred(state?.profileInteractions?.[profileId]?.preferred);
      setIsOnline(state?.profileInteractions?.[profileId]?.online);
      setIsInitiated(state?.profileInteractions?.[profileId]?.has_conversation);
      setImgAlt(state?.profileInteractions?.[profileId]?.picture?.[0]?.alt);
      setImgUrl(state?.profileInteractions?.[profileId]?.picture?.[0]?.uri);
    }
    if(variant === 'own-user') {
      setImgAlt(state?.ownProfile?.picture?.[0]?.alt);
      setImgUrl(state?.ownProfile?.picture?.[0]?.uri);
    }
    if(variant === 'user') {
      if (!cardRef.current) return;
      const shadowRoot = cardRef.current.shadowRoot;
      if (!shadowRoot) return;

      const modalOpener = shadowRoot.querySelector('.card__modal-opener');
      if (modalOpener) {
        modalOpener.addEventListener('click', handleProfileModalOpenerClick);
      }
      return () => {
        modalOpener?.removeEventListener('click', handleProfileModalOpenerClick);
      };
    }
  }, [state?.profileInteractions, state?.alerts, cardRef.current]);

  const savePagePosition = async (replace) => {
    if (variant !== 'user-modal' && favoritesRef) {
      const scrollTop = favoritesRef?.current?.scrollTop;
      const params = new URLSearchParams(location.search);
      params?.set('scroll', scrollTop?.toString());
      if (location.pathname === '/easyfind') {
        params?.set('page', current?.toString());
      }
      if (!replace) {
        // push an extra item to the history
        navigate(`${location.pathname}?${params?.toString()}`, { replace: replace });
      }

      navigate(`${location.pathname}?${params?.toString()}`, { replace: replace });
    }
  };

  const handleCloseDropdown = (button) => {
    const dropdown = button.closest('qz-dropdown');
    if (dropdown?.shadowRoot) {
      const dropdownOpener = dropdown.querySelector('[slot="opener"]');
      if (dropdownOpener) {
        dropdownOpener.click();
      } else {
        console.warn('Opener not found inside my-dropdown');
      }
    } else {
      console.warn('my-dropdown or its shadowRoot not found');
    }
  }

  const handleCloseNoteModal = (button) => {
    setOpenNoteModal(false);
    // Close the dropdown element
    handleCloseDropdown(button);
  };

  const handleHideProfile = (e) => {
    setIsHidden(prev => !prev);
    api.postActions(profileId, isHidden ? 'unhide' : 'hide', currentState?.csrfToken).then((res) => {
      if (res.status === 200) {
        if(!isHidden){
          callProfileConfig({...state?.profileConfig, hidden_list: [...state?.profileConfig?.hidden_list, uid]} )
          callProfileInteractions({...state?.profileInteractions, [profileId]: {...state?.profileInteractions?.[profileId], hidden: true} })
          setIsHidden(true);
        } else {
          callProfileConfig({...state?.profileConfig, hidden_list: [...state.profileConfig?.hidden_list?.filter(id => id !== uid)]} )
          callProfileInteractions({...state?.profileInteractions, [profileId]: {...state?.profileInteractions?.[profileId], hidden: false} })
          setIsHidden(false);
        };
      } else {
        setIsHidden(state?.profileInteractions?.[profileId]?.hidden);
      }
    });
    handleCloseDropdown(e.currentTarget);
  };

  const handleClickFavorites = () => {
    if (isFavorite) {
      setIsFavorite(false);
      api.postActions(profileId, 'unfavorite', currentState?.csrfToken).then((res) => {
        if (res.status === 200) {
          callProfileInteractions({...state?.profileInteractions, [profileId]: {...state?.profileInteractions?.[profileId], favorite: false}});
        } else {
          setIsFavorite(true);
        }
      });
    } else {
      setIsFavorite(true);
      api.postActions(profileId, 'favorite', currentState?.csrfToken).then((res) => {
        if (res.status === 200) {
          callProfileInteractions({...state?.profileInteractions, [profileId]: {...state?.profileInteractions?.[profileId], favorite: true} })
        } else {
          if (res.status === 412) {
            onFavoritesAlert();
          }
          setIsFavorite(false);
        }
      });
    }
  };

  function sliceAndEllipsis(str) {
    const maxLength = 27;
    if (str?.length > maxLength) {
      return str.slice(0, maxLength) + ' ...';
    }
    return str;
  }
  const handleSubmitMotivationLetter = (e) => {
    e.preventDefault();

    // Validate of the length if correct.
    if (motivationLetter.trim() === '') {
      setErrorForMotivationLetter(Drupal.t('apw.dashboard.profile_card.cannot_submit_empty_letter'));
      return;
    }
    if (motivationLetter?.length > maxLengthMotivationLetter) {
      setErrorForMotivationLetter(Drupal.t('apw.dashboard.profile_card.letter_too_long'));
      return;
    }

    // Save the letter in the backend.
    postMotivationLetter(profileId, motivationLetter, currentState?.csrfToken);

    // Update SavedMotivationLetter to display UI updates - e.g. button texts
    setSavedMotivationLetter(motivationLetter);

    // Reset the form errors and close modal.
    setErrorForMotivationLetter('');
    setOpenMotivationLetterModal(false);
  }
  const handleSubmitNote = (e) => {
    e.preventDefault();
    // Validate of the length if correct.
    if (note.trim() === '') {
      setErrorForNotes(Drupal.t('apw.dashboard.profile_card.cannot_submit_empty_note'));
      return;
    }
    if (note?.length > maxLengthNote) {
      setErrorForNotes(Drupal.t('apw.dashboard.profile_card.note_too_long'));
      return;
    }

    // Save the notes in the backend.
    postProfileNotes(profileId, note, currentState?.csrfToken);

    // Update savedNote to display UI updates - e.g. button texts
    setSavedNote(note);

    // Reset the form errors and close modal.
    setErrorForNotes('');
    handleCloseNoteModal(e.currentTarget);
  };

  const handleDeleteNote = (e) => {
    e.preventDefault();

    // Save an empty note in the backend.
    deleteProfileNotes(profileId, currentState?.csrfToken);

    // Reset the note, the form errors and close modal.
    setSavedNote('');
    setNote('');
    setErrorForNotes('');
    handleCloseNoteModal(e.currentTarget);
  };

  const handleDeleteMotivationLetter = (e) => {
    e.preventDefault();

    // Save an empty note in the backend.
    deleteMotivationLetter(profileId, currentState?.csrfToken);

    // Reset the note, the form errors and close modal.
    setSavedMotivationLetter('');
    setMotivationLetter('');
    setErrorForMotivationLetter('');
    setOpenMotivationLetterModal(false);
  };

  const handleCancelNote = (e) => {
    e.preventDefault();
    setNote(savedNote || '');
    setOpenNoteModal(false);
    setErrorForNotes('');

    handleCloseNoteModal(e.currentTarget);
  };

  const handleCancelMotivationLetter = (e) => {
    e.preventDefault();
    setMotivationLetter(savedMotivationLetter || '');
    setOpenMotivationLetterModal(false);
    setErrorForMotivationLetter('');
  };

  const handleChangeNote = (e) => {
    const newValue = e.target.value;
    setNote(newValue);

    if (newValue.trim() === '') {
      setErrorForNotes(Drupal.t('apw.dashboard.profile.note_empty'));
    } else if (newValue.length > maxLengthNote) {
      setErrorForNotes(Drupal.t('apw.dashboard.profile.note_too_long'));
    } else {
      setErrorForNotes('');
    }
  };

  const handleChangeMotivationLetter = (e) => {
    const newValue = e.target.value;
    setMotivationLetter(newValue);

    if (newValue.trim() === '') {
      setErrorForMotivationLetter(Drupal.t('apw.dashboard.profile_card.cannot_submit_empty_letter'));
    } else if (newValue.length > maxLengthNote) {
      setErrorForMotivationLetter(Drupal.t('apw.dashboard.profile_card.letter_too_long'));
    } else {
      setErrorForMotivationLetter('');
    }
  };

  const handleOpenNoteModal = (e) => {
    setOpenNoteModal(true);
  };

  const getBorderCard = () => {
    if (familyAccountInfo && userType === 'premium family')
      return ('family-premium');
    else if (familyAccountInfo && userType === 'family')
      return ('family-no-premium');
    return ('');
  };

  const handleMessageButtonClick = () => {
    savePagePosition(true).then(() => redirectToConversation(profileId));
  };
  const handlePrefer = () => {
    if (isPreferred) {
      setIsPreferred(false);
      api.postActions(profileId, 'unprefer', currentState?.csrfToken).then((res) => {
        if (res.status === 200) {
          callProfileInteractions({...state?.profileInteractions, [profileId]: {...state?.profileInteractions?.[profileId], preferred: false}});
        } else {
          setIsPreferred(true);
        }
      });
    } else {
      setIsPreferred(true);
      api.postActions(profileId, 'prefer', currentState?.csrfToken).then((res) => {
        if (res.status === 200) {
          callProfileInteractions({...state?.profileInteractions, [profileId]: {...state?.profileInteractions?.[profileId], preferred: true} });
        } else {
          if (res.status === 412) {
            onPreferredAlert();
          }
          setIsPreferred(false);
        }
      });
    }
  };

  const handleProfileModalOpenerClick = () => {
    savePagePosition(false).then(() => handleOpenProfileModal(profileId));
  };

  return (
    <div
      className="card--profile card-wrapper"
      key={`card-wrapper-${profileId}`}
    >
      <qz-card
        hide={isHidden ? "" : undefined}
        key={key}
        data-id={profileId}
        user={profileId}
        variant={variant}
        on-modal={variant === 'user-modal' || undefined}
        information={information}
        country={country}
        nationality={nationality}
        activity={activityLevel}
        online={isOnline ? '' : undefined}
        label={label}
        period={period}
        has-notes={savedNote?.length > 0 || undefined}
        duration={duration}
        has-action=""
        is-initiated={isInitiated ? '' : undefined}
        borderColor={getBorderCard()}
        ref={cardRef}
        class={
          `flex max-w-sm min-h-card
          ${variant === 'user-modal' || variant ==='own-user' ? 'min-w-full' : ''}`
        }
      >

        <article slot="media" alt="media" className="profile-image-wrapper">
          <img
            alt={imgAlt}
            data-sizes="auto"
            loading="lazy"
            src={imgUrl}
            className="lazyload profile-image"/>
        </article>
         {dearFamily && dearFamily.length > 0 && !(selected && userIsFamily && savedMotivationLetter?.length > 0) &&
          <div class="card-user__message" slot="message">{dearFamily}</div>}
        {selected && userIsFamily && savedMotivationLetter?.length > 0 && variant === 'user' &&
          <div class="card-user__message" slot="message">{savedMotivationLetter}</div>}
        {dearAupair && dearAupair.length > 0 &&
          <div class="card-user__message" slot="message">{dearAupair}</div>}
        {familyAccountInfo &&
          <div className={`card-user__account-info ${userType === 'premium family' ? 'card-user__account-info--premium' : ''}`} slot="message">{familyAccountInfo}</div>
        }
        {!hideMessageButton && (!selected || preferred) &&
          <qz-button slot="action" onClick={handleMessageButtonClick} button=""
                  usercard="" block="">
            {Drupal.t('apw.dashboard.profile_card.card.message')}
            {variant === "user-modal" &&
              <>
                <qz-icon class='ml-2' slot="end" width="20" height="20" name="send"></qz-icon>
                <span slot="a11y">Send</span>
              </>
            }
          </qz-button>
        }
        { selected && userIsFamily && !preferred && 
         <qz-button class="pt-2" slot="action" onClick={handlePrefer} button=""
                    usercard="" block="">
           {isPreferred ? Drupal.t('apw.dashboard.profile_card.preferred.unmark') : Drupal.t('apw.dashboard.profile_card.preferred.mark')}
           {variant === "user-modal" &&
            <>
              <qz-icon class='ml-2' slot="end" width="20" height="20" name="star"></qz-icon>
              <span slot="a11y">{isPreferred ? Drupal.t('apw.dashboard.profile_card.preferred.unmark') : Drupal.t('apw.dashboard.profile_card.preferred.mark')}</span>
            </>
           }
         </qz-button>
        }
        {selected && userIsFamily && savedMotivationLetter?.length > 0 && variant === 'user' &&
          <qz-button class="pt-2" slot="action" onClick={() => setOpenMotivationLetterModal(true)} button=""
          usercard="" block="">
            {Drupal.t('apw.dashboard.profile_card.motivation-letter.read-motivation-letter')}
          </qz-button>
        }
        {selected && !userIsFamily &&
          <qz-button class="pt-2" slot="action" onClick={() => setOpenMotivationLetterModal(true)} button=""
                     usercard="" block="">
            {savedMotivationLetter?.length > 0 ? Drupal.t('apw.dashboard.profile_card.motivation-letter.edit-motivation-letter') : Drupal.t('apw.dashboard.profile_card.motivation-letter.add-motivation-letter')}
          </qz-button>
        }
        <div slot="context">
          <span className="cursor-pointer inline-block">
            {!selected ? isFavorite ? (
              <qz-icon
                onClick={handleClickFavorites}
                name="starfilled"
                color="accent"
                width="24"
              ></qz-icon>) : (
              <qz-icon
                onClick={handleClickFavorites}
                name="star"
                color="dark-gray"
                width="24"
              ></qz-icon>) : null
            }
          </span>
          <qz-dropdown variant="dashboard" expanded="" position="bottom" user="">
            <qz-icon slot="opener" colorHover="accent" button ghost name="more-vertical" width="24"></qz-icon>
            <div className="context-menu">
              <div
                className="context-menu__item note-button hover:bg-theme-accent-light cursor-pointer py-3" onClick={handleOpenNoteModal}>
                <div className="card--profile__modal-trigger flex items-center gap-2" >
                  <qz-icon name="note"></qz-icon>
                  <span>{savedNote?.length > 0 ? Drupal.t('apw.dashboard.profile_card.note.edit-note') : Drupal.t('apw.dashboard.profile_card.note.add-note')}</span>
                </div>
              </div>
              {!selected &&
               <div
                 className="context-menu__item hide-button hover:bg-theme-accent-light cursor-pointer py-3 flex items-center gap-2"
                 onClick={(e) => handleHideProfile(e)}>
                 <qz-icon name="hide" slot="start"></qz-icon>
                 <span>
                   {isHidden ? Drupal.t('apw.dashboard.profile_card.card.show') : Drupal.t('apw.dashboard.profile_card.card.hide')}
                 </span>
               </div>}
            </div>
          </qz-dropdown>
        </div>

        {savedNote?.length > 0 && (
          <div slot="notes">
            <span className="notes">
              <Emoji>
                {sliceAndEllipsis(savedNote)}
              </Emoji>
            </span>
          </div>
        )}
      </qz-card>
      <Modal open={openNoteModal} onClose={() => setOpenNoteModal(false)}>
        <Modal.Body>

        <div slot="opener" className="card--profile__modal-opener hidden">
        <span>{savedNote?.length > 0 ? Drupal.t('apw.dashboard.profile_card.note.edit-note') : Drupal.t('apw.dashboard.profile_card.note.add-note')}</span>
        </div>
        <div>
        <h4>{Drupal.t('apw.dashboard.profile_card.note.add-note')}</h4>
          <p>
            {Drupal.t('apw.dashboard.profile_card.note.note-description')}
            <br />
            {Drupal.t('apw.dashboard.profile_card.note.privacy')}
          </p>
          <form onSubmit={handleSubmitNote} className="card--profile__form">
                    <textarea
                      value={note}
                      onChange={handleChangeNote}
                      placeholder={Drupal.t('apw.dashboard.profile_card.note.add-note')}
                      className="card--profile__notes"
                    />
            <div className="card--profile__modal-status-text">{Drupal.t('apw.dashboard.profile_card.max_length')} ({note?.length || 0}/{maxLengthNote})</div>
            {errorForNotes && <div className="card--profile__modal-error" style={{ color: '#E60200' }}>{errorForNotes}</div>}
            <div className="modal-buttons">
              {savedNote?.length > 0 ? (
                <qz-button type="button" outline="true" onClick={handleDeleteNote}>
                  {Drupal.t('apw.dashboard.profile_card.note.delete-note')}
                </qz-button>
              ) : (
                <qz-button type="button" outline="true" onClick={handleCancelNote}>
                  {Drupal.t('apw.dashboard.profile_card.note.cancel')}
                </qz-button>
              )}
              <qz-button type="submit" onClick={handleSubmitNote}>
              {savedNote?.length > 0 ? Drupal.t('apw.dashboard.profile_card.note.edit-note') : Drupal.t('apw.dashboard.profile_card.note.save-note')}
              </qz-button>
            </div>
          </form>
        </div>
      </Modal.Body>
      </Modal>

      <Modal size='lg' open={openMotivationLetterModal} onClose={() => setOpenMotivationLetterModal(false)}>
        {selected && !userIsFamily &&
          <>
            <Modal.Header>
              <Modal.Title>
                <h4>{Drupal.t('apw.dashboard.profile_card.motivation_letter.add-letter')}</h4>
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div slot="opener" className="card--profile__modal-opener hidden">
                <span>{savedMotivationLetter?.length > 0 ? Drupal.t('apw.dashboard.profile_card.motivation_letter.edit-letter') : Drupal.t('apw.dashboard.profile_card.motivation_letter.add-letter')}</span>
              </div>
              <div>
                <p>
                  {Drupal.t('apw.dashboard.profile_card.motivation_letter.letter-description')}
                  <br />
                  {Drupal.t('apw.dashboard.profile_card.motivation_letter.privacy')}
                </p>
                <form onSubmit={handleSubmitMotivationLetter} className="card--profile__form">
                      <textarea
                        value={motivationLetter}
                        onChange={handleChangeMotivationLetter}
                        placeholder={Drupal.t('apw.dashboard.profile_card.motivation_letter.add-letter')}
                        className="card--profile__notes"
                        rows='10'
                      />
                  <div className="card--profile__modal-status-text">{Drupal.t('apw.dashboard.profile_card.motivation_letter.max_length')} ({motivationLetter?.length || 0}/{maxLengthMotivationLetter})</div>
                  {errorForMotivationLetter && <div className="card--profile__modal-error" style={{ color: '#E60200' }}>{errorForMotivationLetter}</div>}
                  <div className="modal-buttons">
                    {savedMotivationLetter?.length > 0 ? (
                      <qz-button type="button" outline="true" onClick={handleDeleteMotivationLetter}>
                        {Drupal.t('apw.dashboard.profile_card.motivation_letter.delete-letter')}
                      </qz-button>
                    ) : (
                      <qz-button type="button" outline="true" onClick={handleCancelMotivationLetter}>
                        {Drupal.t('apw.dashboard.profile_card.motivation_letter.cancel')}
                      </qz-button>
                    )}
                    <qz-button type="submit" onClick={handleSubmitMotivationLetter}>
                      {savedMotivationLetter?.length > 0 ? Drupal.t('apw.dashboard.profile_card.motivation_letter.edit-letter') : Drupal.t('apw.dashboard.profile_card.motivation_letter.save-letter')}
                    </qz-button>
                  </div>
                </form>
              </div>
            </Modal.Body>
          </>
        }
        {selected && userIsFamily && savedMotivationLetter?.length > 0 &&
          <>
            <Modal.Header>
              <Modal.Title><div className="mb-4">{`${Drupal.t('apw.dashboard.profile_card.motivation_letter.letter-from')} ${label}:`}</div></Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="whitespace-pre-line">{savedMotivationLetter}</p>
            </Modal.Body>
          </>
        }
    </Modal>
    </div>
  );
};
