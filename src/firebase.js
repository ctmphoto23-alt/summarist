import { FirebaseError, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

let auth = null
let authConfigurationError = 'Firebase is not configured. See the project README for setup.'

if (Object.values(config).every(Boolean)) {
  try {
    const app = initializeApp(config)
    auth = getAuth(app)
    authConfigurationError = ''
  } catch (error) {
    if (!(error instanceof FirebaseError)) throw error
    console.error('Firebase initialization failed:', error)
    authConfigurationError = 'Firebase could not be initialized. Check your project configuration.'
  }
}

export { auth, authConfigurationError }
