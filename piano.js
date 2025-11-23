// Virtual Piano Keyboard
class Piano {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.keys = [];
        this.activeNotes = new Set();
        this.highlightedKeys = new Set();

        // Piano layout: white and black keys for 2 octaves (C4-B5)
        this.layout = [
            { note: 'C4', type: 'white', label: 'C' },
            { note: 'C#4', type: 'black', label: 'C#', offset: 42 },
            { note: 'D4', type: 'white', label: 'D' },
            { note: 'D#4', type: 'black', label: 'D#', offset: 102 },
            { note: 'E4', type: 'white', label: 'E' },
            { note: 'F4', type: 'white', label: 'F' },
            { note: 'F#4', type: 'black', label: 'F#', offset: 222 },
            { note: 'G4', type: 'white', label: 'G' },
            { note: 'G#4', type: 'black', label: 'G#', offset: 282 },
            { note: 'A4', type: 'white', label: 'A' },
            { note: 'A#4', type: 'black', label: 'A#', offset: 342 },
            { note: 'B4', type: 'white', label: 'B' },
            { note: 'C5', type: 'white', label: 'C' },
            { note: 'C#5', type: 'black', label: 'C#', offset: 462 },
            { note: 'D5', type: 'white', label: 'D' },
            { note: 'D#5', type: 'black', label: 'D#', offset: 522 },
            { note: 'E5', type: 'white', label: 'E' },
            { note: 'F5', type: 'white', label: 'F' },
            { note: 'F#5', type: 'black', label: 'F#', offset: 642 },
            { note: 'G5', type: 'white', label: 'G' },
            { note: 'G#5', type: 'black', label: 'G#', offset: 702 },
            { note: 'A5', type: 'white', label: 'A' },
            { note: 'A#5', type: 'black', label: 'A#', offset: 762 },
            { note: 'B5', type: 'white', label: 'B' }
        ];

        this.init();
    }

    init() {
        this.container.innerHTML = '';
        this.keys = [];

        this.layout.forEach((keyData, index) => {
            const key = document.createElement('div');
            key.className = `piano-key ${keyData.type}`;
            key.dataset.note = keyData.note;

            // Position black keys
            if (keyData.type === 'black') {
                key.style.left = `${keyData.offset}px`;
            }

            // Add label
            const label = document.createElement('span');
            label.className = 'key-label';
            label.textContent = keyData.label;
            key.appendChild(label);

            // Event listeners
            key.addEventListener('mousedown', (e) => this.handleKeyPress(keyData.note, e));
            key.addEventListener('mouseup', () => this.handleKeyRelease(keyData.note));
            key.addEventListener('mouseleave', () => this.handleKeyRelease(keyData.note));

            // Touch events for mobile
            key.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleKeyPress(keyData.note, e);
            });
            key.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.handleKeyRelease(keyData.note);
            });

            this.container.appendChild(key);
            this.keys.push({ element: key, note: keyData.note });
        });

        // Keyboard shortcuts
        this.setupKeyboardShortcuts();
    }

    setupKeyboardShortcuts() {
        const keyMap = {
            'a': 'C4', 'w': 'C#4', 's': 'D4', 'e': 'D#4', 'd': 'E4',
            'f': 'F4', 't': 'F#4', 'g': 'G4', 'y': 'G#4', 'h': 'A4',
            'u': 'A#4', 'j': 'B4', 'k': 'C5', 'o': 'C#5', 'l': 'D5',
            'p': 'D#5', ';': 'E5'
        };

        document.addEventListener('keydown', (e) => {
            const note = keyMap[e.key.toLowerCase()];
            if (note && !this.activeNotes.has(note)) {
                this.handleKeyPress(note, e);
            }
        });

        document.addEventListener('keyup', (e) => {
            const note = keyMap[e.key.toLowerCase()];
            if (note) {
                this.handleKeyRelease(note);
            }
        });
    }

    handleKeyPress(note, event) {
        if (this.activeNotes.has(note)) return;

        this.activeNotes.add(note);
        const keyElement = this.keys.find(k => k.note === note)?.element;

        if (keyElement) {
            keyElement.classList.add('active');
        }

        // Play sound
        const frequency = NOTE_FREQUENCIES[note];
        if (frequency) {
            audioSystem.playNote(frequency, 0.5);
        }

        // Trigger custom event for lesson interaction
        const customEvent = new CustomEvent('pianoKeyPressed', {
            detail: { note, frequency }
        });
        document.dispatchEvent(customEvent);
    }

    handleKeyRelease(note) {
        this.activeNotes.delete(note);
        const keyElement = this.keys.find(k => k.note === note)?.element;

        if (keyElement) {
            keyElement.classList.remove('active');
        }
    }

    // Highlight specific keys (for teaching)
    highlightKeys(notes) {
        this.clearHighlights();

        notes.forEach(note => {
            const keyElement = this.keys.find(k => k.note === note)?.element;
            if (keyElement) {
                keyElement.classList.add('highlight');
                this.highlightedKeys.add(note);
            }
        });
    }

    clearHighlights() {
        this.highlightedKeys.forEach(note => {
            const keyElement = this.keys.find(k => k.note === note)?.element;
            if (keyElement) {
                keyElement.classList.remove('highlight');
            }
        });
        this.highlightedKeys.clear();
    }

    // Play a sequence of notes
    playSequence(notes, interval = 500) {
        notes.forEach((note, index) => {
            setTimeout(() => {
                const frequency = NOTE_FREQUENCIES[note];
                if (frequency) {
                    audioSystem.playNote(frequency, 0.5);

                    // Visual feedback
                    const keyElement = this.keys.find(k => k.note === note)?.element;
                    if (keyElement) {
                        keyElement.classList.add('active');
                        setTimeout(() => keyElement.classList.remove('active'), 400);
                    }
                }
            }, index * interval);
        });
    }

    // Play chord
    playChord(notes) {
        const frequencies = notes.map(note => NOTE_FREQUENCIES[note]).filter(f => f);
        audioSystem.playChord(frequencies, 1);

        // Visual feedback
        notes.forEach(note => {
            const keyElement = this.keys.find(k => k.note === note)?.element;
            if (keyElement) {
                keyElement.classList.add('active');
                setTimeout(() => keyElement.classList.remove('active'), 900);
            }
        });
    }

    // Show/hide piano
    show() {
        this.container.parentElement.classList.remove('hidden');
    }

    hide() {
        this.container.parentElement.classList.add('hidden');
    }

    // Enable/disable interaction
    enable() {
        this.container.style.pointerEvents = 'auto';
        this.container.style.opacity = '1';
    }

    disable() {
        this.container.style.pointerEvents = 'none';
        this.container.style.opacity = '0.5';
    }
}

// Initialize piano when DOM is ready
let piano;
document.addEventListener('DOMContentLoaded', () => {
    piano = new Piano('pianoKeyboard');
    piano.hide(); // Hidden by default, shown in lessons
});
