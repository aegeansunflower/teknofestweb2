import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// BURAYA KENDİ FIREBASE BİLGİLERİNİ TEKRAR GİR
const firebaseConfig = {
  apiKey: "REMOVED",
  authDomain: "REMOVED",
  projectId: "REMOVED",
  storageBucket: "REMOVED",
  messagingSenderId: "REMOVED",
  appId: "REMOVED",
  measurementId: "REMOVED"
};

const app = initializeApp(firebaseConfig);

// DİKKAT: Aşağıdaki 'export' kelimesi çok önemli, hatayı çözen kısım burası:
export const auth = getAuth(app);
export const db = getFirestore(app);
