/**
 * Procedural Location-Based Ambient Soundscape (Web Audio API)
 * Zero external MP3 files / zero 404s. Starts cleanly only on user gesture.
 * Crossfades smoothly based on camera / player (x, z) coordinates:
 *  - Ocean Surf      -> Marina, Beach Cove & Waterfront (z > 30)
 *  - City Hum        -> Downtown, Amethyst Spire & ZCloud HQ
 *  - Beach Club Bass -> Aureon Beach Club & Pub (-64, 112)
 *  - Rotor Thrum     -> Executive Helipad (28, -6)
 */
export interface AmbientAudioController {
  isEnabled: () => boolean;
  toggle: () => boolean;
  update: (x: number, z: number) => void;
  dispose: () => void;
}

export function createAmbientAudio(): AmbientAudioController {
  let ctx: AudioContext | null = null;
  let enabled = false;
  let masterGain: GainNode | null = null;
  let surfGain: GainNode | null = null;
  let cityGain: GainNode | null = null;
  let clubGain: GainNode | null = null;
  let rotorGain: GainNode | null = null;

  const initGraph = () => {
    if (ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0;
    masterGain.connect(ctx.destination);

    // Reusable 2s pink-ish noise buffer for soft ocean surf & air hum
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.02) * 0.45;
    }

    // 1. Ocean Surf (low-pass filtered noise with slow wave LFO)
    const surfSrc = ctx.createBufferSource();
    surfSrc.buffer = noiseBuffer;
    surfSrc.loop = true;
    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.value = 420;
    const waveLfo = ctx.createOscillator();
    waveLfo.frequency.value = 0.14;
    const waveLfoGain = ctx.createGain();
    waveLfoGain.gain.value = 210;
    waveLfo.connect(waveLfoGain);
    waveLfoGain.connect(surfFilter.frequency);
    surfGain = ctx.createGain();
    surfGain.gain.value = 0.08;
    surfSrc.connect(surfFilter);
    surfFilter.connect(surfGain);
    surfGain.connect(masterGain);
    surfSrc.start();
    waveLfo.start();

    // 2. Futuristic Downtown City Hum (gentle low warm chord)
    cityGain = ctx.createGain();
    cityGain.gain.value = 0.04;
    const cityFilter = ctx.createBiquadFilter();
    cityFilter.type = 'lowpass';
    cityFilter.frequency.value = 180;
    const audioCtx = ctx;
    [55, 82.4].forEach((freq) => {
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(cityFilter);
      osc.start();
    });
    cityFilter.connect(cityGain);
    cityGain.connect(masterGain);

    // 3. Beach Club Muffled Lounge Pulse
    clubGain = ctx.createGain();
    clubGain.gain.value = 0.0;
    const clubOsc = ctx.createOscillator();
    clubOsc.type = 'triangle';
    clubOsc.frequency.value = 62;
    const clubLfo = ctx.createOscillator();
    clubLfo.frequency.value = 2.0; // 120 BPM warm pulse
    const clubLfoGain = ctx.createGain();
    clubLfoGain.gain.value = 0.045;
    clubLfo.connect(clubLfoGain);
    const clubPulse = ctx.createGain();
    clubPulse.gain.value = 0.045;
    clubLfoGain.connect(clubPulse.gain);
    const clubFilter = ctx.createBiquadFilter();
    clubFilter.type = 'lowpass';
    clubFilter.frequency.value = 120;
    clubOsc.connect(clubFilter);
    clubFilter.connect(clubPulse);
    clubPulse.connect(clubGain);
    clubGain.connect(masterGain);
    clubOsc.start();
    clubLfo.start();

    // 4. Distant Helicopter Rotor Thrum
    rotorGain = ctx.createGain();
    rotorGain.gain.value = 0.0;
    const rotorSrc = ctx.createBufferSource();
    rotorSrc.buffer = noiseBuffer;
    rotorSrc.loop = true;
    const rotorFilter = ctx.createBiquadFilter();
    rotorFilter.type = 'bandpass';
    rotorFilter.frequency.value = 110;
    rotorFilter.Q.value = 1.6;
    const rotorLfo = ctx.createOscillator();
    rotorLfo.frequency.value = 9.5;
    const rotorLfoGain = ctx.createGain();
    rotorLfoGain.gain.value = 0.04;
    const rotorMod = ctx.createGain();
    rotorMod.gain.value = 0.04;
    rotorLfo.connect(rotorLfoGain);
    rotorLfoGain.connect(rotorMod.gain);
    rotorSrc.connect(rotorFilter);
    rotorFilter.connect(rotorMod);
    rotorMod.connect(rotorGain);
    rotorGain.connect(masterGain);
    rotorSrc.start();
    rotorLfo.start();
  };

  const smoothSet = (param: AudioParam | undefined, target: number) => {
    if (!param || !ctx) return;
    param.setTargetAtTime(target, ctx.currentTime, 0.25);
  };

  return {
    isEnabled: () => enabled,
    toggle() {
      if (!ctx) initGraph();
      if (!ctx || !masterGain) return false;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      enabled = !enabled;
      smoothSet(masterGain.gain, enabled ? 0.42 : 0.0);
      return enabled;
    },
    update(x: number, z: number) {
      if (!enabled || !ctx) return;
      // Surf swells near waterfront & beach (z > 28)
      const surfLevel = Math.min(1, Math.max(0.12, (z - 12) / 55)) * 0.28;
      // City hum strongest near downtown core
      const dCity = Math.hypot(x, z + 4);
      const cityLevel = Math.max(0.02, (1 - Math.min(1, dCity / 95)) * 0.14);
      // Beach club warm pulse near (-64, 112)
      const dClub = Math.hypot(x + 64, z - 112);
      const clubLevel = Math.max(0, (1 - Math.min(1, dClub / 56)) * 0.24);
      // Helicopter thrum near Helipad (28, -6)
      const dHeli = Math.hypot(x - 28, z + 6);
      const rotorLevel = Math.max(0, (1 - Math.min(1, dHeli / 52)) * 0.2);

      smoothSet(surfGain?.gain, surfLevel);
      smoothSet(cityGain?.gain, cityLevel);
      smoothSet(clubGain?.gain, clubLevel);
      smoothSet(rotorGain?.gain, rotorLevel);
    },
    dispose() {
      if (ctx) {
        void ctx.close();
        ctx = null;
      }
    },
  };
}
