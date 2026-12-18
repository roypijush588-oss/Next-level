import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function sanitizeFirestoreData<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as any;
  }

  // Handle strings (truncate huge base64 strings / data URLs and oversized strings)
  if (typeof data === 'string') {
    // If it's a base64 data URL or payload over 50KB, replace with a compact placeholder for DB storage
    if (data.length > 50000 && (data.startsWith('data:') || data.includes('base64,'))) {
      return "[Payload truncated for database storage - local copy preserved]" as any;
    }
    // Hard limit on any individual string field to 250KB
    if (data.length > 250000) {
      return (data.substring(0, 250000) + '... [Truncated to fit Firestore 1MB document limit]') as any;
    }
    return data;
  }

  // Handle primitive non-object types
  if (typeof data !== 'object') {
    return data;
  }

  // Handle Arrays
  if (Array.isArray(data)) {
    const cleanArray = data
      .filter((item) => item !== undefined)
      .map((item) => sanitizeFirestoreData(item));
    return cleanArray as any;
  }

  // Handle Objects
  const clean: Record<string, any> = {};
  for (const [key, value] of Object.entries(data as Record<string, any>)) {
    if (value !== undefined) {
      clean[key] = sanitizeFirestoreData(value);
    }
  }

  // Special handling for chat session objects with a large `messages` array
  if (clean.messages && Array.isArray(clean.messages)) {
    // Keep trimming oldest messages if estimated session JSON string size exceeds 750KB
    let sessionJson = JSON.stringify(clean);
    while (clean.messages.length > 5 && sessionJson.length > 750000) {
      clean.messages.shift(); // Remove oldest message
      sessionJson = JSON.stringify(clean);
    }
  }

  return clean as T;
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();
