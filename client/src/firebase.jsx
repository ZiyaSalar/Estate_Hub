// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCl2TyQXFM6pocIE_kW_r0OdcQbm92WFXw",
  authDomain: "estatehub-b2678.firebaseapp.com",
  projectId: "estatehub-b2678",
  storageBucket: "estatehub-b2678.firebasestorage.app",
  messagingSenderId: "601721746362",
  appId: "1:601721746362:web:18787e8e91f56d3a522383",
  measurementId: "G-PFPG7KR86C"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);