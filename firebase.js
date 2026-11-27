import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'
import { initializeAuth, getReactNativePersistence } from 'firebase/auth'
import AsyncStorage from '@react-native-async-storage/async-storage'

const firebaseConfig = {
  apiKey: 'INDSÆT_DIN_API_KEY',
  authDomain: 'INDSÆT.firebaseapp.com',
  projectId: 'INDSÆT',
  storageBucket: 'INDSÆT.firebasestorage.app',
  messagingSenderId: 'INDSÆT',
  appId: 'INDSÆT',
}

const app = initializeApp(firebaseConfig)
const database = getFirestore(app)
const storage = getStorage(app)
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
})

export { app, database, storage, auth }
