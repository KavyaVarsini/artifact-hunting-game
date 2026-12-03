/* ==========================================================================
   audio.js — Procedural Web Audio API Adventure Sound Engine
   ========================================================================== */
(function (AH) {
  'use strict';

  class AudioEngine {
    constructor(storage) {
      this.storage = storage;
      this.ctx = null;
      this.masterGain = null;
      this.lastStepTime = 0;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.connect(this.ctx.destination);
        this.applyVolume();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    isEnabled() {
      return this.storage.getSettings().soundEnabled;
    }

    getVolume() {
      return this.storage.getSettings().volume;
    }

    applyVolume() {
      if (!this.masterGain || !this.ctx) return;
      const val = this.isEnabled() ? this.getVolume() : 0;
      this.masterGain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.015);
    }

    toggleMute() {
      const next = !this.isEnabled();
      this.storage.updateSettings({ soundEnabled: next });
      this.applyVolume();
      if (next) this.playUiClick();
      return next;
    }

    setVolume(val) {
      const clamped = Math.max(0, Math.min(1, val));
      this.storage.updateSettings({ volume: clamped });
      this.applyVolume();
    }

    playTone(freq, duration, type = 'triangle', gainAmt = 0.2, delay = 0, slideTo = null) {
      if (!this.isEnabled()) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
      }

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainAmt, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    }

    playNoise(duration, filterFreq = 800, filterType = 'lowpass', gainAmt = 0.16, delay = 0) {
      if (!this.isEnabled()) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.value = filterFreq;

      const gain = ctx.createGain();
      const start = ctx.currentTime + delay;
      gain.gain.setValueAtTime(gainAmt, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(start);
      src.stop(start + duration + 0.02);
    }

    playUiClick() {
      this.playTone(420, 0.055, 'triangle', 0.12, 0, 320);
    }

    playFootstep(running = false) {
      const now = performance.now();
      const interval = running ? 210 : 310;
      if (now - this.lastStepTime < interval) return;
      this.lastStepTime = now;
      this.playNoise(0.055, running ? 640 : 480, 'lowpass', running ? 0.09 : 0.06);
    }

    playMapCollect() {
      this.playNoise(0.14, 1800, 'bandpass', 0.12);
      this.playTone(523.25, 0.14, 'triangle', 0.16, 0.03);
      this.playTone(659.25, 0.18, 'triangle', 0.18, 0.11);
    }

    playMapOpen() {
      this.playNoise(0.2, 1400, 'bandpass', 0.12);
      this.playTone(330, 0.12, 'sine', 0.08, 0.02, 440);
    }

    playDig() {
      this.playNoise(0.16, 620, 'bandpass', 0.22);
      this.playTone(135, 0.14, 'triangle', 0.18, 0.02, 75);
    }

    playDigEmpty() {
      this.playNoise(0.14, 380, 'lowpass', 0.16);
      this.playTone(190, 0.16, 'sawtooth', 0.08, 0.02, 120);
    }

    playSwitchActivate() {
      this.playNoise(0.08, 520, 'lowpass', 0.16);
      this.playTone(260, 0.11, 'square', 0.09, 0.01, 310);
    }

    playSwitchReset() {
      this.playTone(180, 0.18, 'sawtooth', 0.1, 0, 110);
      this.playTone(130, 0.2, 'triangle', 0.12, 0.08, 95);
    }

    playDoorOpen() {
      this.playNoise(0.55, 260, 'lowpass', 0.22);
      this.playTone(110, 0.5, 'triangle', 0.18, 0.05, 82);
      this.playTone(392, 0.24, 'sine', 0.12, 0.35);
    }

    playTreasure() {
      this.playTone(587.33, 0.12, 'triangle', 0.16, 0);
      this.playTone(739.99, 0.12, 'triangle', 0.16, 0.08);
      this.playTone(880, 0.24, 'triangle', 0.18, 0.16);
    }

    playArtifactDiscovery() {
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.32, 'triangle', 0.18, idx * 0.09);
      });
    }

    playTrapHit() {
      this.playNoise(0.18, 900, 'bandpass', 0.24);
      this.playTone(165, 0.22, 'sawtooth', 0.15, 0, 80);
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, idx === 3 ? 0.55 : 0.18, 'triangle', 0.2, idx * 0.12);
      });
    }

    playGameOver() {
      const notes = [329.63, 293.66, 261.63, 196.0];
      notes.forEach((n, idx) => {
        this.playTone(n, 0.28, 'triangle', 0.16, idx * 0.16);
      });
    }
  }

  AH.AudioEngine = AudioEngine;
})(window.ArtifactHunting = window.ArtifactHunting || {});
