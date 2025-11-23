// Firebase Configuration
// MusicTheory App - Firebase Project Configuration

const firebaseConfig = {
    apiKey: "AIzaSyAOa56EZqcLR11imlwvqtwRdHwx2zoa564",
    authDomain: "musictheory-aa4d0.firebaseapp.com",
    projectId: "musictheory-aa4d0",
    storageBucket: "musictheory-aa4d0.firebasestorage.app",
    messagingSenderId: "1057591245916",
    appId: "1:1057591245916:web:ff226296b02e16820a3a99"
};

// Initialize Firebase
let app;
let auth;
let db;

try {
    // Initialize Firebase App
    app = firebase.initializeApp(firebaseConfig);

    // Initialize Firebase Authentication
    auth = firebase.auth();

    // Initialize Cloud Firestore
    db = firebase.firestore();

    console.log('✅ Firebase initialized successfully');
} catch (error) {
    console.error('❌ Error initializing Firebase:', error);
}

// Export Firebase instances
window.firebaseApp = app;
window.firebaseAuth = auth;
window.firebaseDB = db;
