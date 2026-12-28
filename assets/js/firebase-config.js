import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,

  orderBy,
  doc,
  deleteDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAnhUGesukKWMQ5EyKuVU3WLeQeVfTXds4",
  authDomain: "beu-shop-c8b5c.firebaseapp.com",
  projectId: "beu-shop-c8b5c",
  storageBucket: "beu-shop-c8b5c.firebasestorage.app",
  messagingSenderId: "876278462311",
  appId: "1:876278462311:web:05b2c44674fe381cfd61c2"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export {
  db,
  auth,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  setDoc,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  deleteDoc,
  onAuthStateChanged
};