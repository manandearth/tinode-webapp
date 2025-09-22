/* This is just a static page to display on error. */
import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function ErrorView({ error }) {
  const navigate = useNavigate();

  return (
    <div id="dummy-view" className='bg-theme-primary-100'>
      <div>
        <div className="dashboard__title text-center">
          <h1>{error?.response?.status}</h1>
        </div>
        <p className="apw--no_easyfind_text">
          {error?.response?.data?.error ?
            Drupal.t(`${error?.response?.data?.error}`)
            : error.message}
        </p>
        <div className="text-center">
          <qz-button onClick={() => {navigate('/easyfind'); window.location.reload();}} className="mt-3">
            {Drupal.t('apw.dashboard.empty.easyfind.back')}
          </qz-button>
        </div>
      </div>
    </div>
  );
}
