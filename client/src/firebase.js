
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD_sVduvdFAixoaExPWyIxyoDIvfusiyzY",
  authDomain: "dev-diagram.firebaseapp.com",
  projectId: "dev-diagram",
  storageBucket: "dev-diagram.firebasestorage.app",
  messagingSenderId: "377943135556",
  appId: "1:377943135556:web:080a87fe8f968992f07311",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () =>
  signInWithPopup(auth, googleProvider);
