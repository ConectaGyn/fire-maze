export class SoundSystem {
  constructor() {
    this.context = null;
    this.master = null;
    this.lastStepAt = 0;
    this.fireTimer = null;
    this.sirenOsc = null;
    this.sirenGain = null;
  }

  unlock() {
    if (!this.context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;

      this.context = new AudioContextClass();
      this.master = this.context.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.context.destination);
    }

    if (this.context.state === 'suspended') {
      this.context.resume();
    }
  }

  playStep() {
    if (!this.canPlay(150)) return;
    this.lastStepAt = performance.now();
    this.playThump(95, 0.035, 0.09, 0.13);
  }

  playSeed() {
    this.playTone(720, 0.04, 0.12, 'sine', 0.16);
    setTimeout(() => this.playTone(980, 0.03, 0.1, 'sine', 0.13), 45);
  }

  playAnimal() {
    this.playTone(520, 0.05, 0.14, 'triangle', 0.16);
    setTimeout(() => this.playTone(680, 0.05, 0.16, 'triangle', 0.14), 70);
  }

  playWater() {
    this.playNoise(0.08, 0.11, 900, 0.09);
    this.playTone(420, 0.025, 0.08, 'sine', 0.04);
  }

  startFire() {
    if (this.fireTimer) return;
    this.fireTimer = setInterval(() => {
      this.playNoise(0.06, 0.055, 320, 0.035);
      if (Math.random() > 0.55) this.playThump(70 + Math.random() * 90, 0.015, 0.06, 0.035);
    }, 180);
  }

  stopFire() {
    if (!this.fireTimer) return;
    clearInterval(this.fireTimer);
    this.fireTimer = null;
  }

  setSirenActive(active) {
    if (!this.context || !this.master) return;

    if (active && !this.sirenOsc) {
      this.sirenOsc = this.context.createOscillator();
      this.sirenGain = this.context.createGain();
      this.sirenOsc.type = 'sine';
      this.sirenOsc.frequency.value = 620;
      this.sirenGain.gain.value = 0;
      this.sirenOsc.connect(this.sirenGain);
      this.sirenGain.connect(this.master);
      this.sirenOsc.start();
    }

    if (!this.sirenGain) return;

    const now = this.context.currentTime;
    this.sirenGain.gain.cancelScheduledValues(now);
    this.sirenGain.gain.linearRampToValueAtTime(active ? 0.045 : 0, now + 0.25);

    if (active) {
      this.sirenOsc.frequency.cancelScheduledValues(now);
      this.sirenOsc.frequency.setValueAtTime(520, now);
      this.sirenOsc.frequency.linearRampToValueAtTime(780, now + 0.45);
      this.sirenOsc.frequency.linearRampToValueAtTime(520, now + 0.9);
    }
  }

  shutdown() {
    this.stopFire();
    if (this.sirenOsc) {
      this.sirenOsc.stop();
      this.sirenOsc.disconnect();
      this.sirenOsc = null;
      this.sirenGain = null;
    }
  }

  canPlay(interval) {
    return performance.now() - this.lastStepAt > interval;
  }

  playTone(frequency, attack, duration, type, volume) {
    if (!this.context || !this.master) return;

    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    const now = this.context.currentTime;
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.02);
  }

  playThump(frequency, attack, duration, volume) {
    this.playTone(frequency, attack, duration, 'square', volume);
  }

  playNoise(duration, volume, filterFrequency, variance = 0) {
    if (!this.context || !this.master) return;

    const sampleRate = this.context.sampleRate;
    const buffer = this.context.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }

    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    filter.type = 'lowpass';
    filter.frequency.value = filterFrequency + Math.random() * filterFrequency * variance;
    gain.gain.value = volume;
    source.buffer = buffer;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start();
  }
}
