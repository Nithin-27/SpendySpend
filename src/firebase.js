// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCtDITlgiN2AON87fiypct9jBd1mNeDpZ4",
  authDomain: "spendyspend.firebaseapp.com",
  projectId: "spendyspend",
  storageBucket: "spendyspend.firebasestorage.app",
  messagingSenderId: "112892740210",
  appId: "1:112892740210:web:808262aa2248baa95b78eb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);