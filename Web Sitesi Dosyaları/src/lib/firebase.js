import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// BURAYA KENDİ FIREBASE BİLGİLERİNİ TEKRAR GİR
const firebaseConfig = {
  apiKey: "AIzaSyCyeFQdCKVJmkc7o_heLZnrm6YKfGFsT2g",
  authDomain: "siberya-74d78.firebaseapp.com",
  projectId: "siberya-74d78",
  storageBucket: "siberya-74d78.firebasestorage.app",
  messagingSenderId: "941428250486",
  appId: "1:941428250486:web:53653913e65c1ea5c0cc57",
  measurementId: "G-X5GM542FN1"
};

const app = initializeApp(firebaseConfig);

// DİKKAT: Aşağıdaki 'export' kelimesi çok önemli, hatayı çözen kısım burası:
export const auth = getAuth(app);
export const db = getFirestore(app);