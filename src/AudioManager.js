export class AudioManager {
    constructor() {
        this.audioContext = null;
        this.isMuted = localStorage.getItem('flappy_muted') === 'true';
        this.initialized = false;
    }

    init() {
        // Create context on user gesture (e.g. menu button click)
        if (this.initialized && this.audioContext && this.audioContext.state === 'running') return;
        
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!this.audioContext && AudioContext) {
                this.audioContext = new AudioContext();
            }
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.initialized = true;
        } catch (e) {
            console.warn("Audio initialization failed:", e);
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        try {
            localStorage.setItem('flappy_muted', this.isMuted);
        } catch(e) {}
    }

    playTone(frequency, type, duration, vol) {
        if (!this.initialized || this.isMuted || !this.audioContext) return;

        const time = this.audioContext.currentTime;
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, time);

        // Immediate gain jump then envelope out
        gainNode.gain.setValueAtTime(vol, time);
        gainNode.gain.exponentialRampToValueAtTime(0.01, time + duration);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start(time);
        oscillator.stop(time + duration);
    }

    playFlap() {
        // High pitched blip that drops slightly
        if (!this.initialized || this.isMuted || !this.audioContext) return;
        
        const time = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, time);
        osc.frequency.exponentialRampToValueAtTime(300, time + 0.1);

        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.1);

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.start(time);
        osc.stop(time + 0.1);
    }

    playScore() {
        // Soft ascending chime
        if (!this.initialized || this.isMuted || !this.audioContext) return;
        
        const time = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, time);
        osc.frequency.linearRampToValueAtTime(1400, time + 0.1);

        gain.gain.setValueAtTime(0.1, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.3);

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.start(time);
        osc.stop(time + 0.3);
    }

    playHit() {
        // Low crunch
        this.playTone(150, 'sawtooth', 0.2, 0.2);
    }

    playGameOver() {
        // Descending tone sequence
        if (!this.initialized || this.isMuted || !this.audioContext) return;
        
        const time = this.audioContext.currentTime;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, time);
        osc.frequency.exponentialRampToValueAtTime(80, time + 0.5);

        gain.gain.setValueAtTime(0.2, time);
        gain.gain.linearRampToValueAtTime(0.01, time + 0.5);

        osc.connect(gain);
        gain.connect(this.audioContext.destination);

        osc.start(time);
        osc.stop(time + 0.5);
    }
}
