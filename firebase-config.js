// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCDNOU_TuXywv8wnJLtFdLeLLmXInDZO-k",
  authDomain: "kenyan--fashion--store.firebaseapp.com",
  projectId: "kenyan--fashion--store",
  storageBucket: "kenyan--fashion--store.firebasestorage.app",
  messagingSenderId: "657710424742",
  appId: "1:657710424742:web:1c4d7f3148ef9643feca67"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase
try {
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    console.log("✅ Firebase initialized successfully!");
} catch (error) {
    console.error("❌ Firebase initialization error:", error);
}

// Initialize services
const db = firebase.firestore();
const auth = firebase.auth();

// Test Firebase connection
async function testFirebaseConnection() {
    try {
        const testRef = db.collection("test");
        console.log("🔗 Firebase connected successfully!");
        return true;
    } catch (error) {
        console.error("🔴 Firebase connection failed:", error);
        return false;
    }
}

// Call test on page load
window.addEventListener('DOMContentLoaded', testFirebaseConnection);

// Make services globally available
window.db = db;
window.auth = auth;