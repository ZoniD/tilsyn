import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { Platform } from 'react-native'
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth'
import AsyncStorage from '@react-native-async-storage/async-storage'

const firebaseConfig = {
  apiKey: 'AIzaSyBmps2bxZTSBQe6TLUAOlisTrRmc0DJE0Q',
  authDomain: 'tilsyn-cc2d5.firebaseapp.com',
  projectId: 'tilsyn-cc2d5',
  storageBucket: 'tilsyn-cc2d5.firebasestorage.app',
  messagingSenderId: '705103887755',
  appId: '1:705103887755:web:cfaa78c2171bfd7e17438e',
}

const app = initializeApp(firebaseConfig)
const database = getFirestore(app)
const auth = Platform.OS === 'web'
  ? getAuth(app)
  : initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })

export { app, database, auth }
