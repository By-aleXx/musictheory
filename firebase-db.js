// Firebase Database Service - Firestore Operations
class FirebaseDBService {
    constructor() {
        this.db = window.firebaseDB;
        this.progressListeners = [];
    }

    // Get current user ID
    getCurrentUserId() {
        const user = firebaseAuthService.getCurrentUser();
        return user ? user.uid : null;
    }

    // ==================== PROGRESS OPERATIONS ====================

    // Save lesson progress (0-100)
    async saveProgress(lessonType, progress) {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) throw new Error('User not authenticated');

            await this.db.collection('users').doc(userId).set({
                progress: {
                    [lessonType]: progress
                }
            }, { merge: true });

            console.log(`✅ Progress saved: ${lessonType} = ${progress}%`);
            return { success: true };
        } catch (error) {
            console.error('❌ Error saving progress:', error);
            return { success: false, error: error.message };
        }
    }

    // Get progress for specific lesson
    async getProgress(lessonType) {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) return 0;

            const doc = await this.db.collection('users').doc(userId).get();

            if (doc.exists) {
                const data = doc.data();
                return data.progress?.[lessonType] || 0;
            }

            return 0;
        } catch (error) {
            console.error('❌ Error getting progress:', error);
            return 0;
        }
    }

    // Get all progress
    async getAllProgress() {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) return {};

            const doc = await this.db.collection('users').doc(userId).get();

            if (doc.exists) {
                const data = doc.data();
                return data.progress || {};
            }

            return {};
        } catch (error) {
            console.error('❌ Error getting all progress:', error);
            return {};
        }
    }

    // Listen for progress changes in real-time
    onProgressChange(callback) {
        const userId = this.getCurrentUserId();
        if (!userId) return null;

        const unsubscribe = this.db.collection('users').doc(userId)
            .onSnapshot((doc) => {
                if (doc.exists) {
                    const data = doc.data();
                    callback(data.progress || {});
                }
            }, (error) => {
                console.error('❌ Error listening to progress:', error);
            });

        return unsubscribe;
    }

    // ==================== STREAK OPERATIONS ====================

    // Save best streak
    async saveBestStreak(lessonType, difficulty, streak) {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) throw new Error('User not authenticated');

            const streakKey = `${lessonType}_${difficulty}`;

            await this.db.collection('users').doc(userId).set({
                streaks: {
                    [streakKey]: streak
                }
            }, { merge: true });

            console.log(`✅ Best streak saved: ${streakKey} = ${streak}`);
            return { success: true };
        } catch (error) {
            console.error('❌ Error saving streak:', error);
            return { success: false, error: error.message };
        }
    }

    // Get best streak
    async getBestStreak(lessonType, difficulty) {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) return 0;

            const streakKey = `${lessonType}_${difficulty}`;
            const doc = await this.db.collection('users').doc(userId).get();

            if (doc.exists) {
                const data = doc.data();
                return data.streaks?.[streakKey] || 0;
            }

            return 0;
        } catch (error) {
            console.error('❌ Error getting streak:', error);
            return 0;
        }
    }

    // ==================== SCORE OPERATIONS ====================

    // Save score (for history/analytics)
    async saveScore(lessonType, difficulty, score) {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) throw new Error('User not authenticated');

            await this.db.collection('users').doc(userId)
                .collection('scores').add({
                    lessonType,
                    difficulty,
                    score,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });

            console.log(`✅ Score saved: ${lessonType} (${difficulty}) = ${score}`);
            return { success: true };
        } catch (error) {
            console.error('❌ Error saving score:', error);
            return { success: false, error: error.message };
        }
    }

    // Get recent scores
    async getRecentScores(limit = 10) {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) return [];

            const snapshot = await this.db.collection('users').doc(userId)
                .collection('scores')
                .orderBy('timestamp', 'desc')
                .limit(limit)
                .get();

            const scores = [];
            snapshot.forEach(doc => {
                scores.push({ id: doc.id, ...doc.data() });
            });

            return scores;
        } catch (error) {
            console.error('❌ Error getting scores:', error);
            return [];
        }
    }

    // Get scores for specific lesson
    async getLessonScores(lessonType, limit = 10) {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) return [];

            const snapshot = await this.db.collection('users').doc(userId)
                .collection('scores')
                .where('lessonType', '==', lessonType)
                .orderBy('timestamp', 'desc')
                .limit(limit)
                .get();

            const scores = [];
            snapshot.forEach(doc => {
                scores.push({ id: doc.id, ...doc.data() });
            });

            return scores;
        } catch (error) {
            console.error('❌ Error getting lesson scores:', error);
            return [];
        }
    }

    // ==================== SETTINGS OPERATIONS ====================

    // Save theme preference
    async saveThemePreference(theme) {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) throw new Error('User not authenticated');

            await this.db.collection('users').doc(userId).set({
                settings: {
                    theme: theme
                }
            }, { merge: true });

            console.log(`✅ Theme saved: ${theme}`);
            return { success: true };
        } catch (error) {
            console.error('❌ Error saving theme:', error);
            return { success: false, error: error.message };
        }
    }

    // Get theme preference
    async getThemePreference() {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) return 'light';

            const doc = await this.db.collection('users').doc(userId).get();

            if (doc.exists) {
                const data = doc.data();
                return data.settings?.theme || 'light';
            }

            return 'light';
        } catch (error) {
            console.error('❌ Error getting theme:', error);
            return 'light';
        }
    }

    // ==================== USER PROFILE OPERATIONS ====================

    // Get user profile
    async getUserProfile() {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) return null;

            const doc = await this.db.collection('users').doc(userId).get();

            if (doc.exists) {
                const data = doc.data();
                return data.profile || null;
            }

            return null;
        } catch (error) {
            console.error('❌ Error getting profile:', error);
            return null;
        }
    }

    // ==================== STATISTICS ====================

    // Get user statistics
    async getUserStats() {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) return null;

            const doc = await this.db.collection('users').doc(userId).get();

            if (!doc.exists) return null;

            const data = doc.data();
            const progress = data.progress || {};
            const streaks = data.streaks || {};

            // Calculate total progress
            const lessons = ['notes', 'intervals', 'chords', 'scales', 'rhythm'];
            const totalProgress = lessons.reduce((sum, lesson) => {
                return sum + (progress[lesson] || 0);
            }, 0);
            const averageProgress = Math.round(totalProgress / lessons.length);

            // Get highest streak
            const allStreaks = Object.values(streaks);
            const highestStreak = allStreaks.length > 0 ? Math.max(...allStreaks) : 0;

            // Get total scores
            const scoresSnapshot = await this.db.collection('users').doc(userId)
                .collection('scores')
                .get();

            const totalScores = scoresSnapshot.size;
            let totalPoints = 0;

            scoresSnapshot.forEach(doc => {
                totalPoints += doc.data().score || 0;
            });

            return {
                averageProgress,
                highestStreak,
                totalExercises: totalScores,
                totalPoints,
                progress,
                streaks
            };
        } catch (error) {
            console.error('❌ Error getting stats:', error);
            return null;
        }
    }

    // ==================== BATCH OPERATIONS ====================

    // Initialize user data structure
    async initializeUserData() {
        try {
            const userId = this.getCurrentUserId();
            if (!userId) throw new Error('User not authenticated');

            const doc = await this.db.collection('users').doc(userId).get();

            // Only initialize if document doesn't exist
            if (!doc.exists) {
                await this.db.collection('users').doc(userId).set({
                    progress: {
                        notes: 0,
                        intervals: 0,
                        chords: 0,
                        scales: 0,
                        rhythm: 0
                    },
                    streaks: {},
                    settings: {
                        theme: 'light',
                        lastActive: firebase.firestore.FieldValue.serverTimestamp()
                    }
                });

                console.log('✅ User data initialized');
            }

            return { success: true };
        } catch (error) {
            console.error('❌ Error initializing user data:', error);
            return { success: false, error: error.message };
        }
    }
}

// Create global database service instance
const firebaseDBService = new FirebaseDBService();
