// fundbay_firebase_setup.js
// 1. Install Firebase in your Vite/React project: npm install firebase
// 2. Replace the firebaseConfig values below with your own from console.firebase.google.com

import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT_ID.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

// ---------------- STARTUPS ----------------

// Save a new startup registration
export async function createStartup(startupData) {
  const docRef = await addDoc(collection(db, 'startups'), {
    ...startupData,
    investorDecision: 'Pending',
    meeting: null,
    createdAtServer: serverTimestamp(),
  });
  return docRef.id;
}

// Fetch all startups (newest first)
export async function fetchStartups() {
  const q = query(collection(db, 'startups'), orderBy('createdAtServer', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ firestoreId: d.id, ...d.data() }));
}

// Update investor decision & messages
export async function updateStartupDecision(firestoreId, decision, messages) {
  const ref = doc(db, 'startups', firestoreId);
  await updateDoc(ref, { investorDecision: decision, messages });
}

// Schedule or update an in-person meeting
export async function saveStartupMeeting(firestoreId, meeting, messages) {
  const ref = doc(db, 'startups', firestoreId);
  await updateDoc(ref, { meeting, messages });
}

// ---------------- EXISTING INVESTORS ----------------

// Add a new invited investor (with private PIN)
export async function addExistingInvestor(investor) {
  const docRef = await addDoc(collection(db, 'investors'), {
    ...investor,
    createdAtServer: serverTimestamp(),
  });
  return docRef.id;
}

// Fetch all existing investors
export async function fetchExistingInvestors() {
  const snapshot = await getDocs(collection(db, 'investors'));
  return snapshot.docs.map((d) => ({ firestoreId: d.id, ...d.data() }));
}

// Remove an existing investor
export async function removeExistingInvestor(firestoreId) {
  await deleteDoc(doc(db, 'investors', firestoreId));
}