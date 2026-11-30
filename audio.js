/* ============================================================
   SOUNDCITY — Web Audio API Procedural Synthesis Engine
   Zero external dependencies, pure native procedural audio
   ============================================================ */

(function (window) {
  'use strict';

  class SoundCityAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.isEnabled = false;
      this.masterVolume = 0.18; // Subtle, refined level (~18%)
      this.activeCalcOscs = [];
      this.calcDebounceTimer = null;

      // Check stored preference
      const saved = localStorage.getItem('soundcity_audio_enabled');
      if (saved === 'true') {
        this.isEnabled = true;
      }
    }

    // Initialize context on user gesture
    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          console.warn('Web Audio API is not supported in this browser.');
          return false;
        }
        this.ctx = new AudioCtx();

        // Dynamics compressor to ensure soft, crystal-clean sound without distortion
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-24, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(30, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isEnabled ? this.masterVolume : 0, this.ctx.currentTime);

        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);
      }

      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return true;
    }

    // Toggle sound on/off
    toggle(force) {
      this.ensureContext();
      this.isEnabled = typeof force === 'boolean' ? force : !this.isEnabled;
      localStorage.setItem('soundcity_audio_enabled', this.isEnabled ? 'true' : 'false');

      if (this.masterGain && this.ctx) {
        const targetGain = this.isEnabled ? this.masterVolume : 0;
        this.masterGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.05);
      }

      // Notify listeners (UI toggle, EQ bars, banners)
      window.dispatchEvent(new CustomEvent('soundcity:audio-state', {
        detail: { isEnabled: this.isEnabled }
      }));

      if (this.isEnabled) {
        this.playClick();
      }
      return this.isEnabled;
    }

    // Expressive procedural chord reflecting city sustainability score (1.0 to 10.0)
    playCityTone(score) {
      if (!this.isEnabled || !this.ensureContext()) return;
      const t = this.ctx.currentTime;

      // Score-based harmonic profiles:
      // High score (>= 7.5): Harmonious Major 7th chord (Vienna, Copenhagen, Glasgow)
      // Mid score (6.0 - 7.4): Neutral minor 7th chord with urban rhythm (Manchester, Leeds, Birmingham)
      // Low score (< 6.0): Tense, dissonant tritone interval with low frequency urban pressure (London)
      let notes = [];
      let type = 'sine';
      let filterFreq = 1400;

      if (score >= 7.5) {
        notes = [261.63, 329.63, 392.00, 493.88]; // C4, E4, G4, B4 (Major 7th)
        type = 'sine';
        filterFreq = 2200;
      } else if (score >= 6.0) {
        notes = [220.00, 261.63, 329.63, 392.00]; // A3, C4, E4, G4 (Minor 7th)
        type = 'triangle';
        filterFreq = 1100;
      } else {
        notes = [130.81, 185.00, 246.94]; // C3, F#3 (tritone dissonance), B3
        type = 'sawtooth';
        filterFreq = 500;
      }

      notes.forEach((freq, idx) => {
        const start = t + idx * 0.055;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, start);

        const peakGain = (score < 6 ? 0.04 : 0.06) / (idx + 1);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peakGain, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55 + idx * 0.08);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(start);
        osc.stop(start + 0.65 + idx * 0.08);
      });
    }

    // Dynamic sonic feedback for Direct Impact slider
    playImpactTone(val) {
      if (!this.isEnabled || !this.ensureContext()) return;
      clearTimeout(this.calcDebounceTimer);
      this.calcDebounceTimer = setTimeout(() => {
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        // Frequency scales smoothly with spend amount £5 -> £100 (330Hz to 660Hz)
        const freq = 330 + (val / 100) * 330;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.06, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(t);
        osc.stop(t + 0.13);
      }, 25);
    }

    // Modern sleek UI click (sine burst with rapid exponential decay)
    playClick() {
      if (!this.isEnabled || !this.ensureContext()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(440, t + 0.04);

      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.045);
    }

    // Success chime (ascending clean arpeggiated triad)
    playSuccess() {
      if (!this.isEnabled || !this.ensureContext()) return;
      const t = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

      notes.forEach((freq, idx) => {
        const start = t + idx * 0.08;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.12, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(start);
        osc.stop(start + 0.36);
      });
    }

    // Warning / Error blip (descending minor interval)
    playWarning() {
      if (!this.isEnabled || !this.ensureContext()) return;
      const t = this.ctx.currentTime;
      const notes = [329.63, 277.18]; // E4, C#4

      notes.forEach((freq, idx) => {
        const start = t + idx * 0.07;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.1, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(start);
        osc.stop(start + 0.22);
      });
    }

    // Celebratory rich arpeggio for signing the pledge
    playPledgeChime() {
      if (!this.isEnabled || !this.ensureContext()) return;
      const t = this.ctx.currentTime;
      const chords = [392.00, 493.88, 587.33, 783.99, 987.77]; // G4, B4, D5, G5, B5

      chords.forEach((freq, i) => {
        const start = t + i * 0.09;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.6);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(start);
        osc.stop(start + 0.65);
      });
    }

    // Venue acoustic identity
    playVenueTone(status) {
      if (!this.isEnabled || !this.ensureContext()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      if (status === 'threatened') {
        // Melancholic, slightly detuned interval
        const osc2 = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc2.type = 'sawtooth';
        osc.frequency.setValueAtTime(311.13, t); // Eb4
        osc2.frequency.setValueAtTime(316.5, t); // Detuned semitone clash

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, t);

        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);

        osc.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(t);
        osc2.start(t);
        osc.stop(t + 0.52);
        osc2.stop(t + 0.52);
      } else if (status === 'closed') {
        // Low muffled thud with heavy filter
        osc.type = 'sine';
        osc.frequency.setValueAtTime(146.83, t); // D3
        osc.frequency.exponentialRampToValueAtTime(55, t + 0.3);

        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.36);
      } else {
        // Vibrant venue: bright, lively bell tone
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, t); // E5
        osc.frequency.exponentialRampToValueAtTime(587.33, t + 0.25); // D5

        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.31);
      }
    }

    // Dynamic Data Sonification for Cost of Living Calculator
    // Modulates frequency, dissonance, and harmonics according to financial balance
    playCalculatorTone(balance, rentPercent) {
      if (!this.isEnabled || !this.ensureContext()) return;

      // Debounce continuous rapid slider movements slightly to maintain smooth acoustic flow
      clearTimeout(this.calcDebounceTimer);
      this.calcDebounceTimer = setTimeout(() => {
        const t = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        filter.type = 'lowpass';

        if (balance >= 500) {
          // Sustainable: harmonious pure major 5th (C5 & G5)
          osc1.type = 'sine';
          osc2.type = 'sine';
          osc1.frequency.setValueAtTime(523.25, t);
          osc2.frequency.setValueAtTime(783.99, t);
          filter.frequency.setValueAtTime(2500, t);
          gain.gain.setValueAtTime(0.08, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        } else if (balance >= 100) {
          // Barely making it: neutral fourth interval (D4 & G4)
          osc1.type = 'triangle';
          osc2.type = 'sine';
          osc1.frequency.setValueAtTime(293.66, t);
          osc2.frequency.setValueAtTime(392.00, t);
          filter.frequency.setValueAtTime(1500, t);
          gain.gain.setValueAtTime(0.09, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        } else if (balance >= -500) {
          // Struggling: warm tense interval with gentle cutoff
          osc1.type = 'triangle';
          osc2.type = 'triangle';
          osc1.frequency.setValueAtTime(261.63, t);
          osc2.frequency.setValueAtTime(369.99, t);
          filter.frequency.setValueAtTime(600, t);
          gain.gain.setValueAtTime(0.08, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        } else {
          // In Crisis: low warm semitone thrum (A2 & Bb2)
          osc1.type = 'sine';
          osc2.type = 'triangle';
          osc1.frequency.setValueAtTime(110.00, t);
          osc2.frequency.setValueAtTime(116.54, t);
          filter.frequency.setValueAtTime(400, t);
          gain.gain.setValueAtTime(0.09, t);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        }

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc1.start(t);
        osc2.start(t);
        osc1.stop(t + 0.52);
        osc2.stop(t + 0.52);
      }, 35);
    }
  }

  // Expose global instance
  window.SoundCityAudio = new SoundCityAudioEngine();
})(window);
