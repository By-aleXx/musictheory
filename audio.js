// Audio System using Web Audio API
class AudioSystem {
    constructor() {
        this.audioContext = null;
        this.masterGain = null;
        this.initialized = false;
    }

    // Initialize audio context (must be called after user interaction)
    init() {
        if (this.initialized) return;

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.value = 0.3; // Set master volume to 30%
            this.initialized = true;
        } catch (error) {
            console.error('Error initializing audio:', error);
        }
    }

    // Play a piano note
    playNote(frequency, duration = 0.5) {
        if (!this.initialized) this.init();
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;

        // Create oscillator for the fundamental frequency
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;

        // ADSR Envelope for piano-like sound
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.3, now + 0.01); // Attack
        gainNode.gain.exponentialRampToValueAtTime(0.2, now + 0.1); // Decay
        gainNode.gain.exponentialRampToValueAtTime(0.1, now + duration - 0.1); // Sustain
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration); // Release

        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);

        oscillator.start(now);
        oscillator.stop(now + duration);

        // Add harmonics for richer sound
        this.addHarmonic(frequency * 2, 0.15, duration, now); // 2nd harmonic
        this.addHarmonic(frequency * 3, 0.1, duration, now);  // 3rd harmonic
    }

    // Add harmonic overtones
    addHarmonic(frequency, volume, duration, startTime) {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;

        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(volume, startTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);

        oscillator.start(startTime);
        oscillator.stop(startTime + duration);
    }

    // Play chord (multiple notes)
    playChord(frequencies, duration = 1) {
        frequencies.forEach(freq => this.playNote(freq, duration));
    }

    // Play success sound
    playSuccess() {
        if (!this.initialized) this.init();
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5 (C major chord)

        frequencies.forEach((freq, index) => {
            setTimeout(() => this.playNote(freq, 0.3), index * 100);
        });
    }

    // Play error sound
    playError() {
        if (!this.initialized) this.init();
        if (!this.audioContext) return;

        const now = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200, now);
        oscillator.frequency.linearRampToValueAtTime(100, now + 0.2);

        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);

        oscillator.start(now);
        oscillator.stop(now + 0.2);
    }

    // Set master volume
    setVolume(volume) {
        if (this.masterGain) {
            this.masterGain.gain.value = Math.max(0, Math.min(1, volume));
        }
    }
}

// Note frequencies (A4 = 440 Hz)
const NOTE_FREQUENCIES = {
    'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'E3': 164.81,
    'F3': 174.61, 'F#3': 185.00, 'G3': 196.00, 'G#3': 207.65, 'A3': 220.00,
    'A#3': 233.08, 'B3': 246.94,

    'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'E4': 329.63,
    'F4': 349.23, 'F#4': 369.99, 'G4': 392.00, 'G#4': 415.30, 'A4': 440.00,
    'A#4': 466.16, 'B4': 493.88,

    'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'E5': 659.25,
    'F5': 698.46, 'F#5': 739.99, 'G5': 783.99, 'G#5': 830.61, 'A5': 880.00,
    'A#5': 932.33, 'B5': 987.77
};

// Create global audio system instance
const audioSystem = new AudioSystem();
