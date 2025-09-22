import * as React from 'react';
import axios from 'axios';

export const baseUrl = window.location.origin;
export const currentLang = window.drupalSettings.path.currentLanguage
export const getProfileUrl = '/api/v1/webapp/profile';
export const getFavoritesUrl = '/api/v1/webapp/favorites?page=0&_format=json';
export const getSelectedUrl = '/api/v1/webapp/selected';
export const postConversationUrl = '/api/v1/webapp/conversation?_format=json';
export const getCsrfTokenUrl = '/session/token';
export const postProfileInteractionsUrl = '/api/v1/webapp/profile_interaction';
export const postActionsUrl = '/api/v1/webapp/profile/';
export const spfUrl = '/api/v1/webapp/spf';
export const spaUrl = '/api/v1/webapp/spa';
export const smtUrl = '/api/v1/webapp/smt';
export const profileNotesUrl = '/api/v1/webapp/profile_note/';
export const motivationLetterUrl = '/api/v1/webapp/motivation_letter/';
export const lockSelectedUrl = '/api/v1/webapp/selected/lock'

/*
 * Generic function to send a GET request to the API,
 *
 * Attributes:
 * @url: string: The url for the POST request.
 * @params: object: It contains the params we want to send with the request.
 * @token: string: The authorization token.
 */
function getDataFromApi(destinationUrl) {
  const getData = async () => {
    try {
      const result = await axios({
        method: 'GET',
        url: destinationUrl,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        rejectUnauthorized: false,
        withCredentials: true,
      });
      return result;
    } catch (error) {
      return error;
    }
  };
  return getData();
}
/*
 * Generic function to send a POST request to the API,
 *
 * Attributes:
 * @destinationUrl: string: The url for the POST request.
 * @payload: object: It contains the params we want to send with the request.
 * @token: string: The authorization token.
*/
function postDataToApi(destinationUrl, payload, token) {
  const postData = async () => {
    try {
      const result = await axios({
        method: 'POST',
        url: destinationUrl,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-CSRF-Token': token
        },
        data: JSON.stringify(payload),
        withCredentials: true,
        rejectUnauthorized: false,
      });
      return result;
    } catch (error) {
      return error.response;
    }
  };
  return postData();
}
/*
 * Generic function to send a PATCH request to the API,
 *
 * Attributes:
 * @destinationUrl: string: The url for the PATCH request.
 * @payload: object: It contains the params we want to send with the request.
 * @token: string: The authorization token.
 */

function patchDataToApi(destinationUrl, payload, token) {
  const patchData = async () => {
    try {
      const result = await axios({
        method: 'PATCH',
        url: destinationUrl,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-CSRF-Token': token
        },
        data: JSON.stringify(payload),
        withCredentials: true,
        rejectUnauthorized: false,
      });
      return result;
    } catch (error) {
      return error.response;
    }
  };
  return patchData();
}
/*
 * Generic function to send a DELETE request to the API,
 *
 * Attributes:
 * @destinationUrl: string: The url for the DELETE request.
 * @token: string: The authorization token.
*/
function deleteDataFromApi(destinationUrl, token) {
  const deleteData = async () => {
    try {
      const result = await axios({
        method: 'DELETE',
        url: destinationUrl,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-CSRF-Token': token
        },
        rejectUnauthorized: false,
        withCredentials: true,
      });
      return result;
    } catch (error) {
      return error.response;
    }
  };
  return deleteData();
}


// a wrapper function
export const promiseWrapper = (promise) => {
  let status = "pending";
  let response;
  const suspend = promise.then(
    (res) => {
      status = "success";
      response = res;
    },
    (err) => {
      status = "error";
      response = err;
    }
  );

  return {
    read() {
      if (status === "pending") {
        throw suspend;
      } else if (status === "error") {
        throw response;
      } else {
        return response;
      }
    }
  };
};

export function getProfile(id) {
  return new Promise(resolve => {
    const response = getDataFromApi( id ? `${baseUrl}/${currentLang}${getProfileUrl}/${id}` : `${baseUrl}/${currentLang}${getProfileUrl}` );
    resolve(response);
  });
}

export const fetcher = url => axios.get(url).then(res => {return res.data}).catch(error => {
  console.error('error in fetcher:',  error);
  throw error;
})

export function getCsrfToken() {
    return getDataFromApi(`${baseUrl}/${currentLang}${getCsrfTokenUrl}`);
  };


// Get family search parameters
export function getSpf(){
  return new Promise(resolve => {
    const response = getDataFromApi(`${baseUrl}/${currentLang}${spfUrl}`);
    resolve(response);
  });
}
// Get aupair search parameters
export function getSpa(){
  return new Promise(resolve => {
    const response = getDataFromApi(`${baseUrl}/${currentLang}${spaUrl}`);
    resolve(response);
  });
}

// Patch family search parameters
export function patchSpf(config, token){
  return new Promise(resolve => {
    const response = patchDataToApi(`${baseUrl}/${currentLang}${spfUrl}`, config, token);
    resolve(response);
  });
}
// Patch aupair search parameters
export function patchSpa(config, token){
  return new Promise(resolve => {
    const response = patchDataToApi(`${baseUrl}/${currentLang}${spaUrl}`, config, token);
    resolve(response);
  });
}


  // Get metadata
export function getSmt(){
  return new Promise(resolve => {
    const response = getDataFromApi(`${baseUrl}/${currentLang}${smtUrl}`);
    resolve(response);
  });
}

export const postConversation = async (profileId, token) => {
  const url = `${baseUrl}${postConversationUrl}`;
  return new Promise(resolve => {
    const response = postDataToApi(url, {"profile": profileId}, token);
    resolve(response);
  });
};

export const postProfileInteractions = async (ids, token) => {
  const url = `${baseUrl}${postProfileInteractionsUrl}`;
  return postDataToApi(url, {"profiles": ids}, token)
    .then((res) => res);
  };

export const postActions = async (profileId, action, token) => {
  const url =`${baseUrl}/${currentLang}${postActionsUrl}${profileId}/${action}?_format=json`

  return postDataToApi(url, {}, token)
    .then(res => res);
}

export const postProfileNotes = async (profileId, notes, token) => {
  const url =`${baseUrl}/${currentLang}${profileNotesUrl}${profileId}`

  return postDataToApi(url, {"value": notes}, token)
    .then(res => res);
}

export const deleteProfileNotes = async (profileId, token) => {
  const url =`${baseUrl}/${currentLang}${profileNotesUrl}${profileId}`

  return deleteDataFromApi(url, token)
    .then(res => res);
}

export const postMotivationLetter = async (profileId, letter, token) => {
  const url =`${baseUrl}/${currentLang}${motivationLetterUrl}${profileId}`

  return postDataToApi(url, {"value": letter}, token)
    .then(res => res);
}

export const deleteMotivationLetter = async (profileId, token) => {
  const url =`${baseUrl}/${currentLang}${motivationLetterUrl}${profileId}`

  return deleteDataFromApi(url, token)
    .then(res => res);
}

export const postLockSelected = async (token) => {
  const url = `${baseUrl}/${currentLang}${lockSelectedUrl}`;
  return postDataToApi(url, {}, token)
    .then((res) => res);
  };
