export class AlarmSystem {
  private audioContext: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private isPlaying: boolean = false;
  private intervalId: number | null = null;

  constructor() {
    if (typeof window !== 'undefined' && (window.AudioContext || (window as any).webkitAudioContext)) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  start(): void {
    if (this.isPlaying || !this.audioContext) return;

    this.isPlaying = true;
    this.playBeep();
  }

  private playBeep(): void {
    if (!this.audioContext || !this.isPlaying) return;

    this.oscillator = this.audioContext.createOscillator();
    this.gainNode = this.audioContext.createGain();

    this.oscillator.connect(this.gainNode);
    this.gainNode.connect(this.audioContext.destination);

    this.oscillator.frequency.value = 800;
    this.oscillator.type = 'sine';

    this.gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);

    this.oscillator.start(this.audioContext.currentTime);
    this.oscillator.stop(this.audioContext.currentTime + 0.5);

    this.oscillator.onended = () => {
      if (this.isPlaying) {
        this.intervalId = window.setTimeout(() => this.playBeep(), 500);
      }
    };
  }

  stop(): void {
    this.isPlaying = false;

    if (this.intervalId) {
      clearTimeout(this.intervalId);
      this.intervalId = null;
    }

    if (this.oscillator) {
      try {
        this.oscillator.stop();
      } catch (e) {
      }
      this.oscillator = null;
    }

    if (this.gainNode) {
      this.gainNode = null;
    }
  }

  getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

let alarmInstance: AlarmSystem | null = null;

export const getAlarmInstance = (): AlarmSystem => {
  if (!alarmInstance) {
    alarmInstance = new AlarmSystem();
  }
  return alarmInstance;
};
