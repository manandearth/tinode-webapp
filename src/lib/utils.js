// Odds and ends

import { Tinode } from 'tinode-sdk';
import axios from 'axios';

// Make shortcut icon appear with a green dot + show unread count in title.
export function updateFavicon(count) {
  document.title = (count > 0 ? '('+count+') ' : '') + 'Tinode';
}

// Create theCard which represents user's or topic's "public" info.
export function theCard(fn, imageUrl, imageMimeType, note) {
  let card = null;
  fn = fn && fn.trim();
  note = note && note.trim();

  if (fn) {
    card = {
      fn: fn
    };
  }

  if (typeof note == 'string') {
    card = card || {};
    card.note = note ? note : Tinode.DEL_CHAR;
  }

  if (imageUrl) {
    card = card || {};
    let mimeType = imageMimeType;
    // Is this a data URL "data:[<mediatype>][;base64],<data>"?
    const matches = /^data:(image\/[-a-z0-9+.]+)?(;base64)?,/i.exec(imageUrl);
    if (matches) {
      mimeType = matches[1];
      card.photo = {
        data: imageUrl.substring(imageUrl.indexOf(',') + 1),
        ref: Tinode.DEL_CHAR
      };
    } else {
      card.photo = {
        data: Tinode.DEL_CHAR,
        ref: imageUrl
      };
    }
    card.photo.type = (mimeType || 'image/jpeg').substring('image/'.length);
  }

  return card;
}

// Deep-shallow compare two arrays: shallow compare each element.
export function arrayEqual(a, b) {
  if (a === b) {
    return true;
  }

  if (!Array.isArray(a) || !Array.isArray(b)) {
    return false;
  }

  // Compare lengths first.
  if (a.length != b.length) {
    return false;
  }
  // Order of elements is ignored.
  a.sort();
  b.sort();
  for (let i = 0, l = a.length; i < l; i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
}

// Checks (loosely) if the given string is a phone. If so, returns the phone number in a format
// as close to E.164 as possible.
export function asPhone(val) {
  val = val.trim();
  if (/^(?:\+?(\d{1,3}))?[- (.]*(\d{3})[- ).]*(\d{3})[- .]*(\d{2})[- .]*(\d{2})?$/.test(val)) {
    return val.replace(/[- ().]*/, '');
  }
  return null;
}

// Checks (loosely) if the given string is an email. If so returns the email.
export function asEmail(val) {
  val = val.trim();
  if (/^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/.test(val)) {
    return val;
  }
  return null;
}

// Checks if URL is a relative url, i.e. has no 'scheme://', including the case of missing scheme '//'.
// The scheme is expected to be RFC-compliant, e.g. [a-z][a-z0-9+.-]*
// example.html - ok
// https:example.com - not ok.
// http:/example.com - not ok.
// ' ↲ https://example.com' - not ok. (↲ means carriage return)
export function isUrlRelative(url) {
  return url && !/^\s*([a-z][a-z0-9+.-]*:|\/\/)/im.test(url);
}

// Ensure URL does not present an XSS risk. Optional allowedSchemes may contain an array of
// strings with permitted URL schemes, such as ['ftp', 'ftps']; otherwise accept http and https only.
export function sanitizeUrl(url, allowedSchemes) {
  if (typeof url != 'string') {
    return url;
  }

  // Strip control characters and whitespace. They are not valid URL characters anyway.
  url = url.replace(/[^\x20-\x7E]/gmi, '').trim();

  // Relative URLs are safe.
  // Relative URL does not start with ':', abcd123: or '//'.
  if (!/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) {
    return url;
  }

  // Blob URLs are safe.
  if (/^blob:http/.test(url)) {
    return url;
  }

  // Absolute URL. Accept only safe schemes, or no scheme.
  const schemes = Array.isArray(allowedSchemes) ? allowedSchemes.join('|') : 'http|https';
  const re = new RegExp('^((' + schemes + '):|//)', 'i');
  if (!re.test(url)) {
    return null;
  }

  return url;
}

// Ensure URL is suitable as a source like <img src="url"> field: the URL must be a relative URL or
// have http:, https:, blob: or data: scheme.
// In case of data: scheme, the URL must must be of the right MIME type such as 'data:{mimeMajor}/XXXX;base64,'.
export function sanitizeUrlForMime(url, mimeMajor) {
  if (!url) {
    return null;
  }

  const sanitizedUrl = sanitizeUrl(url);
  if (sanitizedUrl) {
    return sanitizedUrl;
  }

  // Is this a data: URL of the appropriate mime type?
  const re = new RegExp(`data:${mimeMajor}\/[a-z0-9.-]+;base64,`, 'i');
  if (re.test(url.trim())) {
    return url;
  }

  return null;
}

// Given message's received status, return name and color of a delivery indicator icon.
export function deliveryMarker(received) {
  switch (received) {
    case Tinode.MESSAGE_STATUS_SENDING:
      return { name: 'access_time' }; // watch face
    case Tinode.MESSAGE_STATUS_FAILED:
      return { name: 'warning', color: 'danger-color' }; // yellow icon /!\
    case Tinode.MESSAGE_STATUS_SENT:
      return { name: 'done' }; // checkmark
    case Tinode.MESSAGE_STATUS_RECEIVED:
      return { name: 'done_all' }; // double checkmark
    case Tinode.MESSAGE_STATUS_READ:
      return { name: 'done_all', color: 'blue' }; // blue double checkmark
  }
  return null;
}

// Wraps a promise to make it cancelable.
// The parameter can be either a promise or an error. If it's an error, the wrapped promise is
// created in a rejected state.
export function cancelablePromise(promise) {
  let hasCanceled = false;

  const wrappedPromise = promise instanceof Error ?
    Promise.reject(promise) :
    new Promise((resolve, reject) => {
      promise.then(
        result => hasCanceled ? reject({isCanceled: true}) : resolve(result),
        error => hasCanceled ? reject({isCanceled: true}) : reject(error)
      );
    });

  return {
    promise: wrappedPromise,
    cancel() {
      hasCanceled = true;
    },
  };
};

const baseUrl = '';
function postDataToApi(destinationUrl, payload) {
  const postData = async () => {
    try {
      const result = await axios({
        method: 'POST',
        url: destinationUrl,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        data: payload,
        withCredentials: true,
      });
      return result;
    } catch (error) {
      return error.response;
    }
  };
  return postData();
};

export const postIcebreaker = async (payload) => {
  const url = `/api/v1/web_app/tinode/send_system_message`;
  return new Promise(resolve => {
    const response = postDataToApi(url, payload);
    resolve(response);
  });
};

export const postMessageSent = async (payload) => {
  const url = `/api/v1/web_app/tinode/submit_chat_activity`;
  return new Promise(resolve => {
    const response = postDataToApi(url, payload);
    resolve(response)
  });
};

export const authorsList = (topic) => [...new Set(topic._messages?.buffer.map(message => message.from))];

const {icebreakers} = window.drupalSettings.tinode;
export const allIcebreakers = [...icebreakers.initial.ap_to_gf, ...icebreakers.initial.gf_to_ap, ...icebreakers.followup.gf_to_ap, ...icebreakers.followup.ap_to_gf];

export const helpPath = { en: '/en/help/tools/#messenger-problems', fr: '/fr/aide/outils#problemes-de-messager', es: '/es/ayuda/herramientas#messenger-problemas', de: '/de/hilfe/tools#messenger-probleme', it: '/it/aiuto/tools#problemi-di-messaggeria'};

export const formatDate = dateString => {
  const year = String(dateString).slice(0,4);
  const month = String(dateString).slice(4);
  return `${month}/${year}`;
}

export const formatDuration = (start, end) => {
  let duration;
  if (start === end) {
    duration = `${start} month`;
  } else {
    duration = `${start} - ${end} months`;
  }
  return duration
}

export  const activity = (activityLevel) => {
  const language = drupalSettings.language;
  if (activityLevel === 2 ) {
    return "active-"+ language;
  } else if (activityLevel === 1) {
    return "low-"+ language;
  } else if (activityLevel === 0) {
    return "inactive-"+ language;
  } else {
    return undefined;
  }
}

export const ageRange = (ageMin, ageMax, numberChildren) => {
  if( numberChildren > 1 && ageMax > ageMin) {
    return `${ageMin} - ${ageMax} ${Drupal.t('apw.segmentation.utils.years')}`;
  } else {
    return `${ageMin} ${Drupal.t('apw.segmentation.utils.years')}`;
  }
};

export const formatTimestamp = (unixTimestamp) => {
  if (unixTimestamp < 1e12) {
    unixTimestamp *= 1000;
  }

  const inputDate = new Date(unixTimestamp);
  const now = new Date();

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const inputDay = new Date(inputDate.getFullYear(), inputDate.getMonth(), inputDate.getDate());

  if (inputDay.getTime() === today.getTime()) {
    return `${Drupal.t('apw.segmentation.utils.today')}`;
  } else if (inputDay.getTime() === yesterday.getTime()) {
    return `${Drupal.t('apw.segmentation.utils.yesterday')}`;
  } else {
    return inputDate.toDateString();
  }
}

export const formatUnixPeriod = (unixDate) => {
  if (unixDate < 1e12) {
    unixDate *= 1000;
  }

  const inputDate = new Date(unixDate);
  const year = inputDate.getFullYear();
  const month = String(inputDate.getMonth()+1).padStart(1, '0');
  return `${month}/${year}`;
}
