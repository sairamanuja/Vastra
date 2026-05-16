import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const firebasePrivateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
const firebaseProjectId = process.env.FIREBASE_PROJECT_ID;

const hasFirebaseServiceAccount =
  firebaseProjectId &&
  process.env.FIREBASE_CLIENT_EMAIL &&
  firebasePrivateKey;

if (!getApps().length) {
  if (hasFirebaseServiceAccount) {
    initializeApp({
      credential: cert({
        projectId: firebaseProjectId,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: firebasePrivateKey,
      }),
      projectId: firebaseProjectId,
    });
  } else if (firebaseProjectId) {
    initializeApp({ projectId: firebaseProjectId });
  }
}

export const verifyFirebaseIdToken = async (idToken) => {
  if (!firebaseProjectId) {
    throw new Error('Firebase project ID is not configured on the backend');
  }

  return getAuth().verifyIdToken(idToken);
};
