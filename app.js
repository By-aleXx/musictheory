// Main Application Logic - Simplified version for testing
class MusicTheoryApp {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'loginPage';
        this.theme = 'light';

        this.init();
    }

    init() {
        this.setupEventListeners();

        // Check for saved theme
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            this.theme = savedTheme;
            document.documentElement.setAttribute('data-theme', savedTheme);
            this.updateThemeIcon();
        }

        // Check for logged in user
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showPage('dashboardPage');
            this.loadUserData();
        }
    }

    setupEventListeners() {
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Auth forms
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Auth navigation
        document.getElementById('showRegister').addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('registerPage');
        });

        document.getElementById('showLogin').addEventListener('click', (e) => {
            e.preventDefault();
            this.showPage('loginPage');
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.handleLogout();
        });

        // Lesson cards
        document.querySelectorAll('.lesson-card').forEach(card => {
            card.addEventListener('click', () => {
                const lessonType = card.dataset.lesson;
                this.startLesson(lessonType);
            });
        });

        // Difficulty selector
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.changeDifficulty(btn.dataset.difficulty);
            });
        });

        // Navigation buttons
        document.getElementById('backToDashboard').addEventListener('click', () => {
            this.showPage('dashboardPage');
            piano.hide();
        });

        document.getElementById('nextQuestion').addEventListener('click', () => {
            lessonSystem.nextQuestion();
        });
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.theme);
        localStorage.setItem('theme', this.theme);
        this.updateThemeIcon();
    }

    updateThemeIcon() {
        const icon = document.getElementById('themeIcon');
        if (this.theme === 'dark') {
            icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
        } else {
            icon.innerHTML = '<path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
        }
    }

    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // Show selected page
        const page = document.getElementById(pageId);
        if (page) {
            page.classList.add('active');
            this.currentPage = pageId;
        }
    }

    handleLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        // Get users from localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = { name: user.name, email: user.email };
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            this.showPage('dashboardPage');
            this.loadUserData();

            // Initialize audio on first user interaction
            audioSystem.init();
        } else {
            alert('Correo o contraseña incorrectos');
        }
    }

    handleRegister() {
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;

        // Get existing users
        const users = JSON.parse(localStorage.getItem('users') || '[]');

        // Check if email already exists
        if (users.find(u => u.email === email)) {
            alert('Este correo ya está registrado');
            return;
        }

        // Add new user
        users.push({ name, email, password });
        localStorage.setItem('users', JSON.stringify(users));

        // Auto login
        this.currentUser = { name, email };
        localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        this.showPage('dashboardPage');
        this.loadUserData();

        // Initialize audio on first user interaction
        audioSystem.init();
    }

    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showPage('loginPage');

        // Clear forms
        document.getElementById('loginForm').reset();
        document.getElementById('registerForm').reset();
    }

    loadUserData() {
        if (this.currentUser) {
            document.getElementById('userName').textContent = this.currentUser.name;
        }
        this.loadProgress();
    }

    loadProgress() {
        const lessons = ['notes', 'intervals', 'chords', 'scales', 'rhythm'];

        lessons.forEach(lesson => {
            const progress = parseInt(localStorage.getItem(`progress_${lesson}`) || '0');
            const progressBar = document.querySelector(`[data-progress="${lesson}"]`);
            const progressText = progressBar?.parentElement.nextElementSibling;

            if (progressBar) {
                progressBar.style.width = `${progress}%`;
            }
            if (progressText) {
                progressText.textContent = `${progress}%`;
            }
        });
    }

    startLesson(lessonType) {
        this.showPage('lessonPage');

        // Set lesson title and description
        const lessonInfo = {
            notes: {
                title: '🎼 Reconocimiento de Notas',
                description: 'Aprende a identificar notas musicales'
            },
            intervals: {
                title: '📏 Intervalos Musicales',
                description: 'Domina los intervalos y su sonido'
            },
            chords: {
                title: '🎹 Acordes',
                description: 'Identifica diferentes tipos de acordes'
            },
            scales: {
                title: '🎶 Escalas',
                description: 'Explora escalas y modos musicales'
            },
            rhythm: {
                title: '🥁 Ritmo',
                description: 'Practica lectura rítmica'
            }
        };

        const info = lessonInfo[lessonType];
        document.getElementById('lessonTitle').textContent = info.title;
        document.getElementById('lessonDescription').textContent = info.description;

        // Reset difficulty to beginner
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector('[data-difficulty="beginner"]').classList.add('active');

        // Start lesson
        lessonSystem.startLesson(lessonType, 'beginner');

        // Initialize audio context on first interaction
        audioSystem.init();
    }

    changeDifficulty(difficulty) {
        // Update UI
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-difficulty="${difficulty}"]`).classList.add('active');

        // Restart lesson with new difficulty
        const currentLessonType = lessonSystem.currentLesson.type;
        lessonSystem.startLesson(currentLessonType, difficulty);
    }
}

// Initialize app when DOM is ready
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new MusicTheoryApp();
    window.app = app; // Make globally accessible
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Space bar for next question
    if (e.code === 'Space' && app && app.currentPage === 'lessonPage') {
        e.preventDefault();
        const nextBtn = document.getElementById('nextQuestion');
        if (nextBtn && !nextBtn.disabled) {
            nextBtn.click();
        }
    }

    // Escape to go back to dashboard
    if (e.code === 'Escape' && app && app.currentPage === 'lessonPage') {
        document.getElementById('backToDashboard').click();
    }

    // Number keys for answer selection
    if (app && app.currentPage === 'lessonPage' && e.key >= '1' && e.key <= '4') {
        const options = document.querySelectorAll('.answer-option');
        const index = parseInt(e.key) - 1;
        if (options[index] && options[index].style.pointerEvents !== 'none') {
            options[index].click();
        }
    }
});

// Add smooth scroll behavior
document.documentElement.style.scrollBehavior = 'smooth';

// Prevent default touch behaviors for better mobile experience
document.addEventListener('touchmove', (e) => {
    if (e.target.closest('.piano-key')) {
        e.preventDefault();
    }
}, { passive: false });

// Add visual feedback for loading
window.addEventListener('load', () => {
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease';
        document.body.style.opacity = '1';
    }, 100);
});
