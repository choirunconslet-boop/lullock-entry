// Lullock's sound: one soft hum, made by the browser itself, no audio files.
// Two low sine tones a fifth apart through a low-pass filter, with a slow
// swell that breathes on its own. The hum only ever gets quieter as the
// session goes on — it never swells, never startles, never stops abruptly.
import { HUM_END_GAIN, HUM_START_GAIN } from './config.js';

export function createHum() {
  let context = null;
  let master = null;
  let oscillators = [];
  let started = false;

  function ensure() {
    if (context) return true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(master);
    master.connect(context.destination);
    // A low root, its fifth, and a faint octave shimmer above them.
    const tones = [
      { frequency: 110, gain: 0.5 },
      { frequency: 164.81, gain: 0.28 },
      { frequency: 220, gain: 0.12 },
    ];
    oscillators = tones.map(({ frequency, gain }) => {
      const osc = context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      const voice = context.createGain();
      voice.gain.value = gain;
      osc.connect(voice);
      voice.connect(filter);
      osc.start();
      return osc;
    });
    // A slow swell, about one rise and fall every 12 seconds.
    const lfo = context.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 1 / 12;
    const lfoGain = context.createGain();
    lfoGain.gain.value = 0.15;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    lfo.start();
    oscillators.push(lfo);
    return true;
  }

  function rampTo(value, seconds) {
    if (!context || !master) return;
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setValueAtTime(master.gain.value, context.currentTime);
    master.gain.linearRampToValueAtTime(value, context.currentTime + seconds);
  }

  return {
    // Call from a user gesture (the Begin button): browsers only allow
    // audio after the player has touched the page.
    start() {
      if (!ensure()) return false;
      if (context.state === 'suspended') void context.resume();
      if (!started) {
        started = true;
        rampTo(HUM_START_GAIN, 3);
      }
      return true;
    },
    // progress 0..1: the hum fades from its opening level to a whisper.
    // The fade is always a slow ramp, never a step.
    setProgress(progress) {
      if (!started) return;
      const level = HUM_START_GAIN + (HUM_END_GAIN - HUM_START_GAIN) * progress;
      rampTo(level, 1.5);
    },
    // The breathing cue: the hum sinks to barely there and stays there.
    settleToSleep() {
      if (!started) return;
      rampTo(HUM_END_GAIN * 0.6, 4);
    },
    stop() {
      if (!started) return;
      rampTo(0, 2);
      const stopAt = context ? context.currentTime + 2.2 : 0;
      for (const osc of oscillators) {
        try { osc.stop(stopAt); } catch { /* already stopped */ }
      }
      started = false;
    },
  };
}
