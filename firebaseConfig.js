import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBJ27ReTNNx1bWbRICasH1yPEzxShic7eE",
  authDomain: "dead-chat-76b8f.firebaseapp.com",
  projectId: "dead-chat-76b8f",
  storageBucket: "dead-chat-76b8f.firebasestorage.app",
  messagingSenderId: "613363355389",
  appId: "1:613363355389:web:4b88296b629226da91f894",
  measurementId: "G-PSWDF36YK9",
};

// 1. Initialize Firebase
const app = initializeApp(firebaseConfig);

// 2. Export Auth and Firestore (Fixed the missing imports)
export const auth = getAuth(app);
export const db = getFirestore(app);
