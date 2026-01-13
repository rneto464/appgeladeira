// src/config/firebase.tsx

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "app-geladeira.firebaseapp.com",
  projectId: "app-geladeira",
  storageBucket: "app-geladeira.appspot.com",
  messagingSenderId: "822941743313",
  appId: "1:822941743313:web:09b26e582daef07b9e6df0"
};

// CORREÇÃO AQUI: Adicione 'export' para que outros arquivos possam usar 'app'
export const app = initializeApp(firebaseConfig);

// A variável 'db' já está sendo exportada corretamente
export const db = getFirestore(app);