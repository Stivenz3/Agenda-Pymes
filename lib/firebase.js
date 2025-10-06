import { initializeApp, getApps, getApp } from "firebase/app"
import { getAuth, GoogleAuthProvider } from "firebase/auth"
import { getAnalytics, isSupported as analyticsSupported } from "firebase/analytics"

const firebaseConfig = {
  apiKey: "AIzaSyAWNWS3QYJnF_clnrmsHqB1MqRLpCrgjzc",
  authDomain: "agendapymes-bfd85.firebaseapp.com",
  projectId: "agendapymes-bfd85",
  storageBucket: "agendapymes-bfd85.firebasestorage.app",
  messagingSenderId: "264901343943",
  appId: "1:264901343943:web:c54c3c1ac5b014f875dce2",
  measurementId: "G-ZY1WHH2XVB",
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()

export let analytics = null
if (typeof window !== "undefined") {
  analyticsSupported().then((ok) => {
    if (ok) analytics = getAnalytics(app)
  })
}

export default app


