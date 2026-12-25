import { appStore } from '../store/AppStore';

let audioCtx: AudioContext | null = null;
let spaceHumOsc: OscillatorNode | null = null;
let spaceHumGain: GainNode | null = null;

export const initAudioEngine = () => {
  if (audioCtx) return;
  
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  audioCtx = new AudioContextClass();
  
  spaceHumOsc = audioCtx.createOscillator();
  const modulationOsc = audioCtx.createOscillator();
  const modulationGain = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();
  spaceHumGain = audioCtx.createGain();
  
  spaceHumOsc.type = 'sawtooth';
  spaceHumOsc.frequency.value = 55;
  
  filter.type = 'lowpass';
  filter.frequency.value = 110;
  filter.Q.value = 4.5;
  
  modulationOsc.type = 'sine';
  modulationOsc.frequency.value = 0.08; 
  modulationGain.gain.value = 3; 
  
  modulationOsc.connect(modulationGain);
  modulationGain.connect(spaceHumOsc.frequency);
  
  spaceHumOsc.connect(filter);
  filter.connect(spaceHumGain);
  spaceHumGain.connect(audioCtx.destination);
  
  spaceHumGain.gain.setValueAtTime(0, audioCtx.currentTime);
  
  spaceHumOsc.start();
  modulationOsc.start();
};

export const fadeSpaceHum = (fadeIn = true) => {
  if (!audioCtx || !spaceHumGain) return;
  
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const duration = 1.2;
  const targetGain = fadeIn ? 0.28 : 0;
  
  spaceHumGain.gain.linearRampToValueAtTime(targetGain, audioCtx.currentTime + duration);
};

export const playSynthBeep = (freq: number, type: OscillatorType = 'sine', duration = 0.12, endFreq: number | null = null) => {
  if (appStore.audioMuted || !audioCtx) return;

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, audioCtx.currentTime + duration);
  }
  
  gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
};

export const playHoverSound = () => {
  playSynthBeep(650, 'triangle', 0.1, 300);
};

export const playClickSound = () => {
  playSynthBeep(1200, 'sine', 0.06, 600);
};
