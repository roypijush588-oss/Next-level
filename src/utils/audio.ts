let audioCtx: AudioContext | null = null;
let currentAmbienceOscs: OscillatorNode[] = [];
let currentAmbienceGains: GainNode[] = [];

export const playSound = (type: 'navigate' | 'success' | 'error' | 'levelUp' | 'complete' | 'start' | 'click' | 'notification') => {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    const now = audioCtx.currentTime;

    switch (type) {
      case 'notification':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.setValueAtTime(780, now + 0.08);
        osc.frequency.setValueAtTime(1040, now + 0.16);
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.2, now + 0.04);
        gainNode.gain.linearRampToValueAtTime(0.15, now + 0.16);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
        break;
      case 'click':
      case 'navigate':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      case 'start':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.2, now + 0.05);
        gainNode.gain.linearRampToValueAtTime(0, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      case 'success':
      case 'complete':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.setValueAtTime(750, now + 0.15);
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.15, now + 0.05);
        gainNode.gain.linearRampToValueAtTime(0, now + 0.15);
        gainNode.gain.linearRampToValueAtTime(0.15, now + 0.2);
        gainNode.gain.linearRampToValueAtTime(0, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
        break;
      case 'levelUp':
        osc.type = 'square';
        osc.frequency.setValueAtTime(300, now); // D4
        osc.frequency.setValueAtTime(375, now + 0.1); // F#4
        osc.frequency.setValueAtTime(450, now + 0.2); // A4
        osc.frequency.setValueAtTime(600, now + 0.3); // D5
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.05, now + 0.05);
        gainNode.gain.linearRampToValueAtTime(0.05, now + 0.3);
        gainNode.gain.linearRampToValueAtTime(0, now + 0.8);
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2000, now);
        filter.frequency.exponentialRampToValueAtTime(400, now + 0.8);
        osc.disconnect();
        osc.connect(filter);
        filter.connect(gainNode);
        osc.start(now);
        osc.stop(now + 0.8);
        break;
      
      case 'error':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(0.1, now + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
    }
  } catch (e) {
    console.log("Audio playback failed", e);
  }
};

export const playAmbience = (track: 'focus' | 'epic' | 'relax' | 'stop') => {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const now = audioCtx.currentTime;

    // Stop existing ambience smoothly
    currentAmbienceGains.forEach(gain => {
        try {
            gain.gain.linearRampToValueAtTime(0, now + 2);
        } catch(e) {}
    });
    setTimeout(() => {
        currentAmbienceOscs.forEach(osc => {
            try { osc.stop(); } catch(e) {}
        });
        currentAmbienceOscs = [];
        currentAmbienceGains = [];
    }, 2100);

    if (track === 'stop') return;

    // Start new track
    const masterGain = audioCtx.createGain();
    masterGain.connect(audioCtx.destination);
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.05, now + 3); // fade in

    if (track === 'focus') {
      // Brown noise + subtle binaural sine waves
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      osc1.type = 'sine'; osc2.type = 'sine';
      osc1.frequency.value = 174; // Solfeggio frequency
      osc2.frequency.value = 174 + 8; // Alpha wave binaural beat

      osc1.connect(masterGain);
      osc2.connect(masterGain);
      osc1.start(now);
      osc2.start(now);

      currentAmbienceOscs.push(osc1, osc2);
    } else if (track === 'relax') {
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      osc1.type = 'sine'; osc2.type = 'sine';
      osc1.frequency.value = 285;
      osc2.frequency.value = 285 + 4; // Theta wave binaural beat

      osc1.connect(masterGain);
      osc2.connect(masterGain);
      osc1.start(now);
      osc2.start(now);

      currentAmbienceOscs.push(osc1, osc2);
    } else if (track === 'epic') {
      // Low droning synth
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      osc1.type = 'sawtooth';
      osc2.type = 'square';
      osc1.frequency.value = 65.41; // C2
      osc2.frequency.value = 130.81; // C3
      
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;

      // LFO for filter sweep
      const lfo = audioCtx.createOscillator();
      lfo.frequency.value = 0.2;
      const lfoGain = audioCtx.createGain();
      lfoGain.gain.value = 200;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start(now);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(masterGain);
      
      osc1.start(now);
      osc2.start(now);
      currentAmbienceOscs.push(osc1, osc2, lfo);
    }

    currentAmbienceGains.push(masterGain);

  } catch (e) {
    console.error("Ambience playback failed", e);
  }
};
