import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { getApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';

const firebaseConfig = {
    apiKey: "AIzaSyCfIMc1mhmQqXQGV6FY6YpkiLSZwS_O7Ww",
    authDomain: "react-portfolio-contact-7c5aa.firebaseapp.com",
    projectId: "react-portfolio-contact-7c5aa",
    storageBucket: "react-portfolio-contact-7c5aa.appspot.com",
    messagingSenderId: "120828253887",
    appId: "1:120828253887:web:52fb3f16d50026d0d8980a"
  }; 

const app = firebase.initializeApp(firebaseConfig);

// App Check must initialise before any Firestore call. This module is the single
// entry point every Firestore consumer imports, so initialising here guarantees
// ordering. Uses the modular SDK against the same default app instance that the
// compat layer shares.
const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY;

// Debug tokens are for local development only: import.meta.env.DEV is false in
// production builds, so this branch never ships. `true` makes the SDK generate a
// fresh debug token per browser profile and log it to the console once, ready to
// be registered under App Check > Apps > Manage debug tokens. Never hardcode one.
if (import.meta.env.DEV) {
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

try {
  if (!recaptchaSiteKey) {
    console.warn('[App Check] VITE_RECAPTCHA_ENTERPRISE_SITE_KEY is not set. App Check is off and Firestore writes go unverified. Add it to a local .env file.');
  } else {
    initializeAppCheck(getApp(), {
      provider: new ReCaptchaEnterpriseProvider(recaptchaSiteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }
} catch (error) {
  // Firestore still accepts writes while App Check enforcement is off, so the
  // contact form keeps working; once enforcement is enabled this failure would
  // surface through the form's existing inline error message instead.
  console.error('[App Check] initialisation failed - continuing without App Check.', error);
}

export const db = firebase.firestore()