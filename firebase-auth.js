// Firebase Authentication Module
class FirebaseAuthService {
    constructor() {
        this.auth = window.firebaseAuth;
        this.currentUser = null;
        this.authStateListeners = [];
    }

    // Initialize auth state listener
    init() {
        this.auth.onAuthStateChanged((user) => {
            this.currentUser = user;

            // Notify all listeners
            this.authStateListeners.forEach(callback => {
                callback(user);
            });
        });
    }

    // Register new user
    async registerUser(email, password, displayName) {
        try {
            // Create user account
            const userCredential = await this.auth.createUserWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Update user profile with display name
            await user.updateProfile({
                displayName: displayName
            });

            // Create user document in Firestore
            await window.firebaseDB.collection('users').doc(user.uid).set({
                profile: {
                    name: displayName,
                    email: email,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                },
                settings: {
                    theme: 'light',
                    lastActive: firebase.firestore.FieldValue.serverTimestamp()
                }
            });

            console.log('✅ User registered successfully:', user.uid);
            return { success: true, user };
        } catch (error) {
            console.error('❌ Registration error:', error);
            return { success: false, error: this.getErrorMessage(error) };
        }
    }

    // Login existing user
    async loginUser(email, password) {
        try {
            const userCredential = await this.auth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Update last active timestamp
            await window.firebaseDB.collection('users').doc(user.uid).update({
                'settings.lastActive': firebase.firestore.FieldValue.serverTimestamp()
            });

            console.log('✅ User logged in successfully:', user.uid);
            return { success: true, user };
        } catch (error) {
            console.error('❌ Login error:', error);
            return { success: false, error: this.getErrorMessage(error) };
        }
    }

    // Logout current user
    async logoutUser() {
        try {
            await this.auth.signOut();
            this.currentUser = null;
            console.log('✅ User logged out successfully');
            return { success: true };
        } catch (error) {
            console.error('❌ Logout error:', error);
            return { success: false, error: this.getErrorMessage(error) };
        }
    }

    // Get current user
    getCurrentUser() {
        return this.auth.currentUser;
    }

    // Listen for auth state changes
    onAuthStateChanged(callback) {
        this.authStateListeners.push(callback);

        // Immediately call with current user if available
        if (this.currentUser !== null) {
            callback(this.currentUser);
        }
    }

    // Send password reset email
    async sendPasswordResetEmail(email) {
        try {
            await this.auth.sendPasswordResetEmail(email);
            console.log('✅ Password reset email sent');
            return { success: true };
        } catch (error) {
            console.error('❌ Password reset error:', error);
            return { success: false, error: this.getErrorMessage(error) };
        }
    }

    // Update user profile
    async updateUserProfile(displayName) {
        try {
            const user = this.auth.currentUser;
            if (!user) {
                throw new Error('No user logged in');
            }

            await user.updateProfile({ displayName });

            // Update Firestore
            await window.firebaseDB.collection('users').doc(user.uid).update({
                'profile.name': displayName
            });

            console.log('✅ Profile updated successfully');
            return { success: true };
        } catch (error) {
            console.error('❌ Profile update error:', error);
            return { success: false, error: this.getErrorMessage(error) };
        }
    }

    // Get user-friendly error messages
    getErrorMessage(error) {
        const errorMessages = {
            'auth/email-already-in-use': 'Este correo ya está registrado',
            'auth/invalid-email': 'Correo electrónico inválido',
            'auth/operation-not-allowed': 'Operación no permitida',
            'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres',
            'auth/user-disabled': 'Esta cuenta ha sido deshabilitada',
            'auth/user-not-found': 'Usuario no encontrado',
            'auth/wrong-password': 'Contraseña incorrecta',
            'auth/too-many-requests': 'Demasiados intentos. Intenta más tarde',
            'auth/network-request-failed': 'Error de conexión. Verifica tu internet'
        };

        return errorMessages[error.code] || error.message || 'Error desconocido';
    }

    // Migrate localStorage data to Firebase (one-time migration)
    async migrateLocalStorageData() {
        try {
            const user = this.getCurrentUser();
            if (!user) return;

            // Check if migration already done
            const migrationKey = `migrated_${user.uid}`;
            if (localStorage.getItem(migrationKey)) {
                console.log('Migration already completed for this user');
                return;
            }

            console.log('Starting localStorage migration...');

            // Migrate progress
            const lessons = ['notes', 'intervals', 'chords', 'scales', 'rhythm'];
            const progressData = {};

            lessons.forEach(lesson => {
                const progress = localStorage.getItem(`progress_${lesson}`);
                if (progress) {
                    progressData[lesson] = parseInt(progress);
                }
            });

            if (Object.keys(progressData).length > 0) {
                await window.firebaseDB.collection('users').doc(user.uid).set({
                    progress: progressData
                }, { merge: true });
                console.log('✅ Progress migrated:', progressData);
            }

            // Migrate streaks
            const streakData = {};
            const difficulties = ['beginner', 'intermediate', 'advanced'];

            lessons.forEach(lesson => {
                difficulties.forEach(diff => {
                    const streakKey = `bestStreak_${lesson}_${diff}`;
                    const streak = localStorage.getItem(streakKey);
                    if (streak) {
                        streakData[`${lesson}_${diff}`] = parseInt(streak);
                    }
                });
            });

            if (Object.keys(streakData).length > 0) {
                await window.firebaseDB.collection('users').doc(user.uid).set({
                    streaks: streakData
                }, { merge: true });
                console.log('✅ Streaks migrated:', streakData);
            }

            // Migrate theme
            const theme = localStorage.getItem('theme');
            if (theme) {
                await window.firebaseDB.collection('users').doc(user.uid).set({
                    settings: { theme }
                }, { merge: true });
                console.log('✅ Theme migrated:', theme);
            }

            // Mark migration as complete
            localStorage.setItem(migrationKey, 'true');
            console.log('✅ Migration completed successfully');

        } catch (error) {
            console.error('❌ Migration error:', error);
        }
    }
}

// Create global auth service instance
const firebaseAuthService = new FirebaseAuthService();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    firebaseAuthService.init();
});
