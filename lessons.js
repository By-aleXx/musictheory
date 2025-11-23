// Lesson System - Interactive Music Theory Exercises
class LessonSystem {
    constructor() {
        this.currentLesson = null;
        this.currentDifficulty = 'beginner';
        this.score = 0;
        this.streak = 0;
        this.bestStreak = 0;
        this.questionsAnswered = 0;
        this.correctAnswers = 0;
        this.currentQuestion = null;

        this.lessons = {
            notes: new NoteRecognitionLesson(),
            intervals: new IntervalsLesson(),
            chords: new ChordsLesson(),
            scales: new ScalesLesson(),
            rhythm: new RhythmLesson()
        };
    }

    async startLesson(lessonType, difficulty = 'beginner') {
        this.currentLesson = this.lessons[lessonType];
        this.currentDifficulty = difficulty;
        this.score = 0;
        this.streak = 0;
        this.questionsAnswered = 0;
        this.correctAnswers = 0;

        // Load best streak from Firebase
        this.bestStreak = await firebaseDBService.getBestStreak(lessonType, difficulty);

        this.updateScoreDisplay();
        this.nextQuestion();
    }

    nextQuestion() {
        this.currentQuestion = this.currentLesson.generateQuestion(this.currentDifficulty);
        this.displayQuestion(this.currentQuestion);
    }

    displayQuestion(question) {
        document.getElementById('questionText').textContent = question.question;
        document.getElementById('questionHint').textContent = question.hint || '';

        const feedbackArea = document.getElementById('feedbackArea');
        feedbackArea.innerHTML = '';

        const answerOptions = document.getElementById('answerOptions');
        answerOptions.innerHTML = '';

        // Display answer options
        question.options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'answer-option';
            optionElement.textContent = option;
            optionElement.dataset.index = index;

            optionElement.addEventListener('click', () => {
                this.checkAnswer(index);
            });

            answerOptions.appendChild(optionElement);
        });

        // Show/hide piano based on lesson type
        if (question.showPiano) {
            piano.show();
            if (question.highlightKeys) {
                piano.highlightKeys(question.highlightKeys);
            }
            if (question.playOnLoad) {
                setTimeout(() => {
                    if (question.playChord) {
                        piano.playChord(question.playChord);
                    } else if (question.playSequence) {
                        piano.playSequence(question.playSequence);
                    }
                }, 500);
            }
        } else {
            piano.hide();
        }
    }

    checkAnswer(selectedIndex) {
        const isCorrect = selectedIndex === this.currentQuestion.correctAnswer;
        this.questionsAnswered++;

        // Visual feedback
        const options = document.querySelectorAll('.answer-option');
        options.forEach((option, index) => {
            option.style.pointerEvents = 'none';
            if (index === this.currentQuestion.correctAnswer) {
                option.classList.add('correct');
            } else if (index === selectedIndex && !isCorrect) {
                option.classList.add('incorrect');
            }
        });

        // Show feedback message
        const feedbackArea = document.getElementById('feedbackArea');
        const feedback = document.createElement('div');
        feedback.className = `feedback ${isCorrect ? 'success' : 'error'}`;

        if (isCorrect) {
            this.correctAnswers++;
            this.score += this.getDifficultyPoints();
            this.streak++;

            if (this.streak > this.bestStreak) {
                this.bestStreak = this.streak;
                // Save best streak to Firebase
                firebaseDBService.saveBestStreak(
                    this.currentLesson.type,
                    this.currentDifficulty,
                    this.bestStreak
                );
            }

            feedback.textContent = this.getSuccessMessage();
            audioSystem.playSuccess();
        } else {
            this.streak = 0;
            feedback.textContent = `Incorrecto. La respuesta correcta es: ${this.currentQuestion.options[this.currentQuestion.correctAnswer]}`;
            audioSystem.playError();
        }

        feedbackArea.appendChild(feedback);
        this.updateScoreDisplay();
        this.updateProgress();
    }

    getDifficultyPoints() {
        const points = {
            beginner: 10,
            intermediate: 20,
            advanced: 30
        };
        return points[this.currentDifficulty] || 10;
    }

    getSuccessMessage() {
        const messages = [
            '¡Excelente! 🎵',
            '¡Correcto! 🎶',
            '¡Muy bien! ⭐',
            '¡Perfecto! 🌟',
            '¡Increíble! 🎹',
            '¡Fantástico! 🎼'
        ];
        return messages[Math.floor(Math.random() * messages.length)];
    }

    updateScoreDisplay() {
        document.getElementById('currentScore').textContent = this.score;
        document.getElementById('currentStreak').textContent = this.streak;
        document.getElementById('bestStreak').textContent = this.bestStreak;
    }

    async updateProgress() {
        const accuracy = this.questionsAnswered > 0
            ? Math.round((this.correctAnswers / this.questionsAnswered) * 100)
            : 0;

        // Get current progress from Firebase
        const currentProgress = await firebaseDBService.getProgress(this.currentLesson.type);
        const newProgress = Math.max(currentProgress, accuracy);

        // Save progress to Firebase (only if improved)
        if (newProgress > currentProgress) {
            await firebaseDBService.saveProgress(this.currentLesson.type, newProgress);
        }

        // Save score for history
        await firebaseDBService.saveScore(
            this.currentLesson.type,
            this.currentDifficulty,
            this.score
        );
    }
}

// Note Recognition Lesson
class NoteRecognitionLesson {
    constructor() {
        this.type = 'notes';
        this.notes = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        this.octaves = [3, 4, 5];
    }

    generateQuestion(difficulty) {
        const notePool = difficulty === 'beginner'
            ? ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4']
            : difficulty === 'intermediate'
                ? ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5']
                : Object.keys(NOTE_FREQUENCIES);

        const correctNote = notePool[Math.floor(Math.random() * notePool.length)];
        const options = this.generateOptions(correctNote, notePool, 4);

        return {
            question: '¿Qué nota está sonando?',
            hint: 'Escucha atentamente y selecciona la nota correcta',
            options: options.map(note => this.formatNoteName(note)),
            correctAnswer: options.indexOf(correctNote),
            showPiano: true,
            highlightKeys: [correctNote],
            playOnLoad: true,
            playSequence: [correctNote]
        };
    }

    formatNoteName(note) {
        return note.replace('#', '♯');
    }

    generateOptions(correct, pool, count) {
        const options = [correct];
        const poolCopy = pool.filter(n => n !== correct);

        while (options.length < count && poolCopy.length > 0) {
            const randomIndex = Math.floor(Math.random() * poolCopy.length);
            options.push(poolCopy.splice(randomIndex, 1)[0]);
        }

        return this.shuffle(options);
    }

    shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// Intervals Lesson
class IntervalsLesson {
    constructor() {
        this.type = 'intervals';
        this.intervals = {
            beginner: [
                { name: 'Segunda Mayor', semitones: 2 },
                { name: 'Tercera Mayor', semitones: 4 },
                { name: 'Quinta Justa', semitones: 7 },
                { name: 'Octava', semitones: 12 }
            ],
            intermediate: [
                { name: 'Segunda Menor', semitones: 1 },
                { name: 'Segunda Mayor', semitones: 2 },
                { name: 'Tercera Menor', semitones: 3 },
                { name: 'Tercera Mayor', semitones: 4 },
                { name: 'Cuarta Justa', semitones: 5 },
                { name: 'Quinta Justa', semitones: 7 },
                { name: 'Sexta Mayor', semitones: 9 }
            ],
            advanced: [
                { name: 'Segunda Menor', semitones: 1 },
                { name: 'Segunda Mayor', semitones: 2 },
                { name: 'Tercera Menor', semitones: 3 },
                { name: 'Tercera Mayor', semitones: 4 },
                { name: 'Cuarta Justa', semitones: 5 },
                { name: 'Tritono', semitones: 6 },
                { name: 'Quinta Justa', semitones: 7 },
                { name: 'Sexta Menor', semitones: 8 },
                { name: 'Sexta Mayor', semitones: 9 },
                { name: 'Séptima Menor', semitones: 10 },
                { name: 'Séptima Mayor', semitones: 11 }
            ]
        };
    }

    generateQuestion(difficulty) {
        const intervalPool = this.intervals[difficulty];
        const correctInterval = intervalPool[Math.floor(Math.random() * intervalPool.length)];

        const baseNote = 'C4';
        const baseIndex = Object.keys(NOTE_FREQUENCIES).indexOf(baseNote);
        const targetNote = Object.keys(NOTE_FREQUENCIES)[baseIndex + correctInterval.semitones];

        const options = this.generateOptions(correctInterval, intervalPool, 4);

        return {
            question: '¿Qué intervalo estás escuchando?',
            hint: 'Escucha las dos notas y determina el intervalo',
            options: options.map(i => i.name),
            correctAnswer: options.indexOf(correctInterval),
            showPiano: true,
            highlightKeys: [baseNote, targetNote],
            playOnLoad: true,
            playSequence: [baseNote, targetNote]
        };
    }

    generateOptions(correct, pool, count) {
        const options = [correct];
        const poolCopy = pool.filter(i => i.name !== correct.name);

        while (options.length < count && poolCopy.length > 0) {
            const randomIndex = Math.floor(Math.random() * poolCopy.length);
            options.push(poolCopy.splice(randomIndex, 1)[0]);
        }

        return this.shuffle(options);
    }

    shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// Chords Lesson
class ChordsLesson {
    constructor() {
        this.type = 'chords';
        this.chords = {
            beginner: [
                { name: 'Do Mayor', notes: ['C4', 'E4', 'G4'] },
                { name: 'Fa Mayor', notes: ['F4', 'A4', 'C5'] },
                { name: 'Sol Mayor', notes: ['G4', 'B4', 'D5'] }
            ],
            intermediate: [
                { name: 'Do Mayor', notes: ['C4', 'E4', 'G4'] },
                { name: 'Do Menor', notes: ['C4', 'D#4', 'G4'] },
                { name: 'Fa Mayor', notes: ['F4', 'A4', 'C5'] },
                { name: 'Fa Menor', notes: ['F4', 'G#4', 'C5'] },
                { name: 'Sol Mayor', notes: ['G4', 'B4', 'D5'] },
                { name: 'Sol Menor', notes: ['G4', 'A#4', 'D5'] }
            ],
            advanced: [
                { name: 'Do Mayor', notes: ['C4', 'E4', 'G4'] },
                { name: 'Do Menor', notes: ['C4', 'D#4', 'G4'] },
                { name: 'Do Séptima', notes: ['C4', 'E4', 'G4', 'A#4'] },
                { name: 'Do Mayor Séptima', notes: ['C4', 'E4', 'G4', 'B4'] },
                { name: 'Re Menor', notes: ['D4', 'F4', 'A4'] },
                { name: 'Mi Menor', notes: ['E4', 'G4', 'B4'] },
                { name: 'Fa Mayor', notes: ['F4', 'A4', 'C5'] },
                { name: 'Sol Mayor', notes: ['G4', 'B4', 'D5'] },
                { name: 'La Menor', notes: ['A4', 'C5', 'E5'] }
            ]
        };
    }

    generateQuestion(difficulty) {
        const chordPool = this.chords[difficulty];
        const correctChord = chordPool[Math.floor(Math.random() * chordPool.length)];

        const options = this.generateOptions(correctChord, chordPool, 4);

        return {
            question: '¿Qué acorde estás escuchando?',
            hint: 'Escucha el acorde y determina su tipo',
            options: options.map(c => c.name),
            correctAnswer: options.indexOf(correctChord),
            showPiano: true,
            highlightKeys: correctChord.notes,
            playOnLoad: true,
            playChord: correctChord.notes
        };
    }

    generateOptions(correct, pool, count) {
        const options = [correct];
        const poolCopy = pool.filter(c => c.name !== correct.name);

        while (options.length < count && poolCopy.length > 0) {
            const randomIndex = Math.floor(Math.random() * poolCopy.length);
            options.push(poolCopy.splice(randomIndex, 1)[0]);
        }

        return this.shuffle(options);
    }

    shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// Scales Lesson
class ScalesLesson {
    constructor() {
        this.type = 'scales';
        this.scales = {
            beginner: [
                { name: 'Do Mayor', pattern: 'Mayor' },
                { name: 'Sol Mayor', pattern: 'Mayor' },
                { name: 'Fa Mayor', pattern: 'Mayor' }
            ],
            intermediate: [
                { name: 'Do Mayor', pattern: 'Mayor' },
                { name: 'La Menor Natural', pattern: 'Menor Natural' },
                { name: 'Sol Mayor', pattern: 'Mayor' },
                { name: 'Mi Menor Natural', pattern: 'Menor Natural' },
                { name: 'Re Mayor', pattern: 'Mayor' }
            ],
            advanced: [
                { name: 'Do Mayor', pattern: 'Mayor' },
                { name: 'La Menor Natural', pattern: 'Menor Natural' },
                { name: 'La Menor Armónica', pattern: 'Menor Armónica' },
                { name: 'Do Dórico', pattern: 'Dórico' },
                { name: 'Do Frigio', pattern: 'Frigio' },
                { name: 'Do Lidio', pattern: 'Lidio' },
                { name: 'Do Mixolidio', pattern: 'Mixolidio' }
            ]
        };
    }

    generateQuestion(difficulty) {
        const scalePool = this.scales[difficulty];
        const correctScale = scalePool[Math.floor(Math.random() * scalePool.length)];

        const options = this.generateOptions(correctScale, scalePool, 4);

        return {
            question: '¿Qué tipo de escala o modo es este?',
            hint: 'Identifica el patrón de la escala',
            options: options.map(s => s.pattern),
            correctAnswer: options.indexOf(correctScale),
            showPiano: false
        };
    }

    generateOptions(correct, pool, count) {
        const options = [correct];
        const poolCopy = pool.filter(s => s.pattern !== correct.pattern);

        while (options.length < count && poolCopy.length > 0) {
            const randomIndex = Math.floor(Math.random() * poolCopy.length);
            options.push(poolCopy.splice(randomIndex, 1)[0]);
        }

        return this.shuffle(options);
    }

    shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// Rhythm Lesson
class RhythmLesson {
    constructor() {
        this.type = 'rhythm';
        this.rhythms = {
            beginner: [
                { name: 'Redonda', beats: 4, symbol: '𝅝' },
                { name: 'Blanca', beats: 2, symbol: '𝅗𝅥' },
                { name: 'Negra', beats: 1, symbol: '♩' },
                { name: 'Corchea', beats: 0.5, symbol: '♪' }
            ],
            intermediate: [
                { name: 'Redonda', beats: 4, symbol: '𝅝' },
                { name: 'Blanca', beats: 2, symbol: '𝅗𝅥' },
                { name: 'Negra', beats: 1, symbol: '♩' },
                { name: 'Corchea', beats: 0.5, symbol: '♪' },
                { name: 'Semicorchea', beats: 0.25, symbol: '𝅘𝅥𝅯' },
                { name: 'Blanca con Puntillo', beats: 3, symbol: '𝅗𝅥.' }
            ],
            advanced: [
                { name: 'Redonda', beats: 4, symbol: '𝅝' },
                { name: 'Blanca', beats: 2, symbol: '𝅗𝅥' },
                { name: 'Negra', beats: 1, symbol: '♩' },
                { name: 'Corchea', beats: 0.5, symbol: '♪' },
                { name: 'Semicorchea', beats: 0.25, symbol: '𝅘𝅥𝅯' },
                { name: 'Blanca con Puntillo', beats: 3, symbol: '𝅗𝅥.' },
                { name: 'Negra con Puntillo', beats: 1.5, symbol: '♩.' },
                { name: 'Tresillo de Corcheas', beats: 0.33, symbol: '♪♪♪' }
            ]
        };
    }

    generateQuestion(difficulty) {
        const rhythmPool = this.rhythms[difficulty];
        const correctRhythm = rhythmPool[Math.floor(Math.random() * rhythmPool.length)];

        const options = this.generateOptions(correctRhythm, rhythmPool, 4);

        return {
            question: `¿Cuántos tiempos dura esta figura? ${correctRhythm.symbol}`,
            hint: 'Cuenta los tiempos de la figura rítmica',
            options: options.map(r => r.name),
            correctAnswer: options.indexOf(correctRhythm),
            showPiano: false
        };
    }

    generateOptions(correct, pool, count) {
        const options = [correct];
        const poolCopy = pool.filter(r => r.name !== correct.name);

        while (options.length < count && poolCopy.length > 0) {
            const randomIndex = Math.floor(Math.random() * poolCopy.length);
            options.push(poolCopy.splice(randomIndex, 1)[0]);
        }

        return this.shuffle(options);
    }

    shuffle(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
}

// Create global lesson system instance
const lessonSystem = new LessonSystem();
