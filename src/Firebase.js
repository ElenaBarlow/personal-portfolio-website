import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore'; 

const firebaseConfig = {
    apiKey: "AIzaSyCfIMc1mhmQqXQGV6FY6YpkiLSZwS_O7Ww",
    authDomain: "react-portfolio-contact-7c5aa.firebaseapp.com",
    projectId: "react-portfolio-contact-7c5aa",
    storageBucket: "react-portfolio-contact-7c5aa.appspot.com",
    messagingSenderId: "120828253887",
    appId: "1:120828253887:web:52fb3f16d50026d0d8980a"
  }; 

const app = firebase.initializeApp(firebaseConfig);
export const db = firebase.firestore()