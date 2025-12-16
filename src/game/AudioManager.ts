type SoundName = 
  | 'move' 
  | 'rotate' 
  | 'softDrop' 
  | 'hardDrop' 
  | 'hold' 
  | 'clear1' 
  | 'clear2' 
  | 'clear3' 
  | 'tetris' 
  | 'levelUp' 
  | 'gameOver'
  | 'countdown';

interface SoundConfig {
  volume: number;
  frequency?: number;
  duration?: number;
  type?: OscillatorType;
}

const SOUND_CONFIGS: Record<SoundName, SoundConfig> = {
  move: { volume: 0.15, frequency: 200, duration: 0.05, type: 'square' },
  rotate: { volume: 0.2, frequency: 300, duration: 0.08, type: 'square' },
  softDrop: { volume: 0.1, frequency: 150, duration: 0.03, type: 'square' },
  hardDrop: { volume: 0.4, frequency: 100, duration: 0.15, type: 'square' },
  hold: { volume: 0.2, frequency: 400, duration: 0.1, type: 'sine' },
  clear1: { volume: 0.3, frequency: 523, duration: 0.15, type: 'square' },
  clear2: { volume: 0.35, frequency: 587, duration: 0.2, type: 'square' },
  clear3: { volume: 0.4, frequency: 659, duration: 0.25, type: 'square' },
  tetris: { volume: 0.5, frequency: 784, duration: 0.4, type: 'square' },
  levelUp: { volume: 0.4, frequency: 880, duration: 0.3, type: 'sine' },
  gameOver: { volume: 0.4, frequency: 200, duration: 0.8, type: 'sawtooth' },
  countdown: { volume: 0.3, frequency: 440, duration: 0.1, type: 'sine' },
};

export class AudioManager {
  private audioContext: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxVolume: number = 0.5;
  private musicVolume: number = 0.3;
  private enabled: boolean = true;

  constructor() {
    this.initAudioContext();
  }

  private initAudioContext(): void {
    try {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.connect(this.audioContext.destination);
      this.masterGain.gain.value = this.sfxVolume;
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  async resume(): Promise<void> {
    if (this.audioContext?.state === 'suspended') {
      await this.audioContext.resume();
    }
  }

  play(sound: SoundName): void {
    if (!this.enabled || !this.audioContext || !this.masterGain) return;

    const config = SOUND_CONFIGS[sound];
    if (!config || !config.frequency) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.type = config.type || 'square';
      oscillator.frequency.value = config.frequency;

      gainNode.gain.value = config.volume * this.sfxVolume;
      gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        this.audioContext.currentTime + (config.duration || 0.1)
      );

      oscillator.connect(gainNode);
      gainNode.connect(this.masterGain);

      oscillator.start();
      oscillator.stop(this.audioContext.currentTime + (config.duration || 0.1));
    } catch (e) {
      console.warn('Error playing sound:', e);
    }
  }

  playLineClear(lines: number): void {
    switch (lines) {
      case 1:
        this.play('clear1');
        break;
      case 2:
        this.play('clear2');
        break;
      case 3:
        this.play('clear3');
        break;
      case 4:
        this.playTetris();
        break;
    }
  }

  playTetris(): void {
    if (!this.enabled || !this.audioContext || !this.masterGain) return;

    // Play a triumphant arpeggio for Tetris
    const notes = [523, 659, 784, 1047]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => {
        if (!this.audioContext || !this.masterGain) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'square';
        oscillator.frequency.value = freq;

        gainNode.gain.value = 0.3 * this.sfxVolume;
        gainNode.gain.exponentialRampToValueAtTime(
          0.001,
          this.audioContext.currentTime + 0.15
        );

        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.15);
      }, i * 80);
    });
  }

  playLevelUp(): void {
    if (!this.enabled || !this.audioContext || !this.masterGain) return;

    // Play ascending notes
    const notes = [440, 554, 659, 880]; // A4, C#5, E5, A5
    notes.forEach((freq, i) => {
      setTimeout(() => {
        if (!this.audioContext || !this.masterGain) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.value = freq;

        gainNode.gain.value = 0.25 * this.sfxVolume;
        gainNode.gain.exponentialRampToValueAtTime(
          0.001,
          this.audioContext.currentTime + 0.2
        );

        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.2);
      }, i * 100);
    });
  }

  playGameOver(): void {
    if (!this.enabled || !this.audioContext || !this.masterGain) return;

    // Play descending sad notes
    const notes = [392, 349, 311, 261]; // G4, F4, Eb4, C4
    notes.forEach((freq, i) => {
      setTimeout(() => {
        if (!this.audioContext || !this.masterGain) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sawtooth';
        oscillator.frequency.value = freq;

        gainNode.gain.value = 0.2 * this.sfxVolume;
        gainNode.gain.exponentialRampToValueAtTime(
          0.001,
          this.audioContext.currentTime + 0.3
        );

        oscillator.connect(gainNode);
        gainNode.connect(this.masterGain);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.3);
      }, i * 150);
    });
  }

  setSfxVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain) {
      this.masterGain.gain.value = this.sfxVolume;
    }
  }

  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    // Music volume reserved for future background music implementation
    console.debug('Music volume set to:', this.musicVolume);
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }
}
