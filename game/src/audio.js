// audio.js - Procedural WebAudio system for EMBER CUP

export function createAudio() {
  let ctx = null;
  let masterGain = null;
  let crowdNode = null;
  let crowdGain = null;
  let isMuted = false;
  let unlocked = false;

  function init() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.35;
    masterGain.connect(ctx.destination);
  }

  function unlock() {
    if (unlocked) return;
    init();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        unlocked = true;
        playBlip();
      });
    } else {
      unlocked = true;
    }
  }

  function setMuted(mute) {
    isMuted = !!mute;
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(isMuted ? 0 : 0.35, ctx.currentTime);
    }
  }

  function muted() {
    return isMuted;
  }

  function setCrowd(energy) {
    if (!ctx || !unlocked) return;
    if (!crowdGain) {
      // Create filtered noise generator for crowd ambiance
      try {
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        crowdNode = ctx.createBufferSource();
        crowdNode.buffer = buffer;
        crowdNode.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 400;
        filter.Q.value = 1.0;

        crowdGain = ctx.createGain();
        crowdGain.gain.value = 0;

        crowdNode.connect(filter);
        filter.connect(crowdGain);
        crowdGain.connect(masterGain);
        crowdNode.start();
      } catch (e) {
        // Audio context restrictions or errors ignored safely
      }
    }

    if (crowdGain) {
      const targetGain = 0.05 + (energy || 0) * 0.25;
      crowdGain.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.2);
    }
  }

  function playKick(power = 1.0) {
    if (!ctx || !unlocked) return;
    const t = ctx.currentTime;
    
    // Thump oscillator
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 0.12);
    
    gain.gain.setValueAtTime(0.7 * power, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start(t);
    osc.stop(t + 0.12);

    // Click/noise transient
    playThud(0.3 * power);
  }

  function playSwish() {
    if (!ctx || !unlocked) return;
    const t = ctx.currentTime;
    
    // Filtered noise for pass swish
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, t);
    filter.frequency.exponentialRampToValueAtTime(300, t + 0.15);
    filter.Q.value = 3.0;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    
    noise.start(t);
  }

  function playWhistle(long = false) {
    if (!ctx || !unlocked) return;
    const t = ctx.currentTime;
    const dur = long ? 0.6 : 0.25;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    // Two-tone pea whistle pitch modulation
    osc.frequency.setValueAtTime(2400, t);
    osc.frequency.setValueAtTime(2700, t + (long ? 0.3 : 0.12));
    if (long) {
      osc.frequency.setValueAtTime(2400, t + 0.5);
    }
    
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.setValueAtTime(0.3, t + dur - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start(t);
    osc.stop(t + dur);
  }

  function playCheer() {
    if (!ctx || !unlocked) return;
    const t = ctx.currentTime;
    
    // Swell noise burst + harmonic fanfare
    const bufferSize = ctx.sampleRate * 2.0;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, t);
    filter.Q.value = 1.5;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.5, t + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 2.0);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    
    noise.start(t);
  }

  function playHorn() {
    if (!ctx || !unlocked) return;
    const t = ctx.currentTime;
    
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    
    osc1.frequency.setValueAtTime(130.81, t); // C3
    osc2.frequency.setValueAtTime(196.00, t); // G3
    
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.setValueAtTime(0.25, t + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    
    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(masterGain);
    
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.8);
    osc2.stop(t + 0.8);
  }

  function playThud(intensity = 0.5) {
    if (!ctx || !unlocked) return;
    const t = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(90, t);
    osc.frequency.exponentialRampToValueAtTime(20, t + 0.15);
    
    gain.gain.setValueAtTime(intensity, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start(t);
    osc.stop(t + 0.15);
  }

  function playBlip() {
    if (!ctx || !unlocked) return;
    const t = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, t); // D5
    osc.frequency.setValueAtTime(880.00, t + 0.05); // A5
    
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    
    osc.connect(gain);
    gain.connect(masterGain);
    
    osc.start(t);
    osc.stop(t + 0.12);
  }

  return {
    unlock,
    kick: playKick,
    swish: playSwish,
    whistle: playWhistle,
    cheer: playCheer,
    horn: playHorn,
    thud: playThud,
    blip: playBlip,
    setMuted,
    muted,
    setCrowd
  };
}
