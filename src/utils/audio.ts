import { AnimalCallId, Weapon, parseRange } from '../data/gameData';

/**
 * Enhanced Web Audio synthesizer featuring:
 * - Procedural ConvolverNode forest/valley impulse reverb
 * - WaveShaperNode soft-clipper saturation for crisp firearm cracks & muzzle punch
 * - Distinct action-/caliber-tailored weapon audio (bolt, lever, pump, semi, double, break, muzzle, revolver, pistol, compound, recurve, crossbow, airgun)
 * - Multi-formant layered animal calls with breathing, vibrato, and outdoor valley reflections
 * - Cinematic Mythic Red Deer reveal fanfare + resonant stag roar
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private noiseBuffer: AudioBuffer | null = null;
  private whiteBuffer: AudioBuffer | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;
  private satCurve: Float32Array<ArrayBuffer> | null = null;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.reverbNode = null;
      this.reverbGain = null;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = ctx.sampleRate * 2.5;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.08 * white) / 1.08;
      lastOut = data[i];
      data[i] *= 2.8;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private getWhiteBuffer(ctx: AudioContext): AudioBuffer {
    if (this.whiteBuffer && this.whiteBuffer.sampleRate === ctx.sampleRate) {
      return this.whiteBuffer;
    }
    const len = ctx.sampleRate * 1.5;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.whiteBuffer = buf;
    return buf;
  }

  private getSaturationCurve(drive = 2.6): Float32Array<ArrayBuffer> {
    if (this.satCurve) return this.satCurve;
    const samples = 512;
    const buffer = new ArrayBuffer(samples * 4);
    const curve = new Float32Array(buffer);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
    }
    this.satCurve = curve;
    return curve;
  }

  private createSaturator(ctx: AudioContext): WaveShaperNode {
    const ws = ctx.createWaveShaper();
    ws.curve = this.getSaturationCurve(2.8);
    ws.oversample = '2x';
    return ws;
  }

  /**
   * Procedural outdoor forest/canyon impulse response so gunshots and animal calls
   * carry naturally across the reserve instead of sounding dry inside a small room.
   */
  private getOutdoorReverb(ctx: AudioContext): GainNode {
    if (this.reverbNode && this.reverbGain) return this.reverbGain;
    const duration = 2.15;
    const len = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const env = Math.pow(1 - t, 2.35);
        // Subtle discrete tree-line/valley early reflections
        let early = 0;
        if (Math.abs(t - 0.085) < 0.008 || Math.abs(t - 0.17) < 0.011 || Math.abs(t - 0.29) < 0.015) {
          early = 0.65;
        }
        const raw = (Math.random() * 2 - 1) * (env + early * env);
        // Progressive high-frequency absorption across distance
        const alpha = 0.18 + (1 - t) * 0.45;
        lp = lp + alpha * (raw - lp);
        data[i] = lp * (ch === 0 ? 1 : 0.96);
      }
    }

    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    const wet = ctx.createGain();
    wet.gain.value = 0.42;
    const input = ctx.createGain();
    input.gain.value = 1;
    input.connect(convolver);
    convolver.connect(wet);
    wet.connect(ctx.destination);

    this.reverbNode = convolver;
    this.reverbGain = input;
    return input;
  }

  private connectDryAndWet(ctx: AudioContext, node: AudioNode, wetAmount = 0.35) {
    node.connect(ctx.destination);
    if (wetAmount > 0.01) {
      const send = ctx.createGain();
      send.gain.value = wetAmount;
      node.connect(send);
      send.connect(this.getOutdoorReverb(ctx));
    }
  }

  private playFormantVoice(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    f0Start: number,
    f0Mid: number,
    f0End: number,
    formants: Array<{ freq: number; q: number; gain: number }>,
    options?: {
      wave?: OscillatorType;
      vibratoHz?: number;
      vibratoDepth?: number;
      breathAmount?: number;
      wet?: number;
      volume?: number;
      midAt?: number;
    }
  ) {
    const osc = ctx.createOscillator();
    osc.type = options?.wave || 'sawtooth';
    const midAt = startTime + duration * (options?.midAt ?? 0.4);
    const endAt = startTime + duration;

    osc.frequency.setValueAtTime(Math.max(20, f0Start), startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f0Mid), midAt);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f0End), endAt);

    let lfo: OscillatorNode | null = null;
    if (options?.vibratoHz) {
      lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.setValueAtTime(options.vibratoHz, startTime);
      lg.gain.setValueAtTime(options.vibratoDepth ?? 10, startTime);
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start(startTime);
      lfo.stop(endAt + 0.05);
    }

    const mix = ctx.createGain();
    mix.gain.setValueAtTime(0.001, startTime);
    mix.gain.linearRampToValueAtTime(options?.volume ?? 0.22, startTime + Math.min(0.14, duration * 0.18));
    mix.gain.setValueAtTime((options?.volume ?? 0.22) * 0.88, startTime + duration * 0.65);
    mix.gain.exponentialRampToValueAtTime(0.0008, endAt);

    // Source bus combining voice + optional breath turbulence
    const srcBus = ctx.createGain();
    srcBus.gain.value = 1;
    osc.connect(srcBus);

    let breath: AudioBufferSourceNode | null = null;
    if (options?.breathAmount && options.breathAmount > 0) {
      breath = ctx.createBufferSource();
      breath.buffer = this.getNoiseBuffer(ctx);
      const bg = ctx.createGain();
      bg.gain.value = options.breathAmount;
      breath.connect(bg);
      bg.connect(srcBus);
      breath.start(startTime);
      breath.stop(endAt + 0.05);
    }

    // Parallel formant resonator bank simulating vocal tract cavity
    formants.forEach((fm) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(fm.freq, startTime);
      bp.Q.setValueAtTime(fm.q, startTime);
      const fg = ctx.createGain();
      fg.gain.value = fm.gain;
      srcBus.connect(bp);
      bp.connect(fg);
      fg.connect(mix);
    });

    this.connectDryAndWet(ctx, mix, options?.wet ?? 0.48);
    osc.start(startTime);
    osc.stop(endAt + 0.06);
  }

  /**
   * Tactile wooden/brass wheel detent click when a card passes the center marker.
   */
  public playWheelTick(speedFactor = 0.5, direction = 1) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const clampedSpeed = Math.min(1, Math.max(0.05, speedFactor));

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = direction >= 0 ? 780 + clampedSpeed * 520 : 540 + clampedSpeed * 280;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.3, now + 0.03);

    const vol = 0.055 + clampedSpeed * 0.05;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.036);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getWhiteBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(direction >= 0 ? 2400 : 1600, now);
    filter.Q.setValueAtTime(3.0, now);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(vol * 0.42, now);
    ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.014);

    noise.connect(filter);
    filter.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.02);
  }

  /**
   * Warm brass lodge chime when locking in a weapon, sidearm, or challenge.
   */
  public playLockChime(kind: 'weapon' | 'sidearm' | 'challenge' | 'reserve' = 'weapon') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const chords: Record<string, number[]> = {
      weapon: [392, 493.88, 587.33],
      sidearm: [440, 554.37, 659.25],
      challenge: [293.66, 440, 587.33, 739.99],
      reserve: [261.63, 392],
    };

    const notes = chords[kind] || chords.weapon;
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      const t0 = now + i * 0.045;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.08 / Math.sqrt(notes.length), t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, t0 + (kind === 'challenge' ? 1.2 : 0.65));
      osc.connect(gain);
      this.connectDryAndWet(ctx, gain, 0.35);
      osc.start(t0);
      osc.stop(t0 + (kind === 'challenge' ? 1.25 : 0.72));
    });
  }

  /**
   * Crisp bolt-action rifle rack click-clack when replacing a redundant weapon slot!
   */
  public playSwapBoltSound() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playActionCycle(ctx, 'bolt', now, 1.0);
  }

  private playActionCycle(ctx: AudioContext, action: Weapon['action'], t0: number, scale = 0.85) {
    const patterns: Partial<Record<Weapon['action'], Array<{ t: number; f: number; q: number; dur: number; v: number }>>> = {
      bolt: [
        { t: 0, f: 1650, q: 4.5, dur: 0.032, v: 0.14 },
        { t: 0.085, f: 920, q: 3.0, dur: 0.048, v: 0.18 },
        { t: 0.21, f: 1180, q: 3.4, dur: 0.046, v: 0.19 },
        { t: 0.29, f: 1920, q: 5.0, dur: 0.028, v: 0.14 },
      ],
      lever: [
        { t: 0, f: 1200, q: 3.2, dur: 0.035, v: 0.16 },
        { t: 0.095, f: 740, q: 2.5, dur: 0.055, v: 0.2 },
        { t: 0.21, f: 1480, q: 3.8, dur: 0.036, v: 0.17 },
      ],
      pump: [
        { t: 0, f: 780, q: 2.2, dur: 0.065, v: 0.22 },
        { t: 0.12, f: 1050, q: 2.6, dur: 0.058, v: 0.22 },
      ],
      double: [
        { t: 0, f: 1420, q: 4.0, dur: 0.03, v: 0.16 },
        { t: 0.16, f: 680, q: 2.2, dur: 0.055, v: 0.18 },
      ],
      break: [
        { t: 0, f: 1520, q: 4.2, dur: 0.028, v: 0.15 },
        { t: 0.14, f: 810, q: 2.6, dur: 0.045, v: 0.14 },
      ],
      semi: [
        { t: 0, f: 2200, q: 3.6, dur: 0.02, v: 0.09 },
      ],
    };

    const stages = patterns[action];
    if (!stages) return;

    stages.forEach((st) => {
      const n = ctx.createBufferSource();
      n.buffer = this.getWhiteBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(st.f, t0 + st.t);
      bp.Q.setValueAtTime(st.q, t0 + st.t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(st.v * scale, t0 + st.t);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + st.t + st.dur);
      n.connect(bp);
      bp.connect(g);
      this.connectDryAndWet(ctx, g, 0.14);
      n.start(t0 + st.t);
      n.stop(t0 + st.t + st.dur + 0.015);
    });
  }

  /**
   * Realistic caliber- & action-tailored weapon sound synthesis with WaveShaper crack,
   * chest-thump body, supersonic snap, outdoor canyon reverb, and mechanical action cycling.
   */
  public playWeaponSound(weapon: Weapon) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const [minCls, maxCls] = parseRange(weapon.classes);
    const power = Math.min(1, Math.max(0.18, ((minCls + maxCls * 2) / 3 - 1) / 8));
    const lowerName = weapon.name.toLowerCase();
    const isRimfire = lowerName.includes('.22lr') || lowerName.includes('.22h');
    const isBigMagnum = maxCls >= 9 || lowerName.includes('470') || lowerName.includes('338') || lowerName.includes('375') || lowerName.includes('454');

    // Bow release: taut bowstring harmonic twang + carbon arrow air whistle
    if (weapon.type === 'B') {
      const isCompound = weapon.action === 'compound';
      const f0 = isCompound ? 196 : 138;
      [1, 1.98, 2.95].forEach((mult, i) => {
        const osc = ctx.createOscillator();
        const sg = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f0 * mult, now);
        osc.frequency.exponentialRampToValueAtTime(f0 * mult * 0.64, now + (isCompound ? 0.2 : 0.28));
        sg.gain.setValueAtTime((isCompound ? 0.24 : 0.19) / (i + 1.2), now);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + (isCompound ? 0.22 : 0.31));
        osc.connect(sg);
        this.connectDryAndWet(ctx, sg, 0.24);
        osc.start(now);
        osc.stop(now + 0.34);
      });

      const n = ctx.createBufferSource();
      n.buffer = this.getWhiteBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(isCompound ? 2900 : 2100, now);
      bp.frequency.exponentialRampToValueAtTime(520, now + 0.21);
      bp.Q.setValueAtTime(2.6, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.18, now + 0.025);
      ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.23);
      n.connect(bp);
      bp.connect(ng);
      this.connectDryAndWet(ctx, ng, 0.22);
      n.start(now);
      n.stop(now + 0.25);
      return;
    }

    // Crossbow: heavy limb slap + steel latch snap + bolt hiss
    if (weapon.type === 'A') {
      const thwack = ctx.createOscillator();
      const tg = ctx.createGain();
      thwack.type = 'sawtooth';
      thwack.frequency.setValueAtTime(260, now);
      thwack.frequency.exponentialRampToValueAtTime(58, now + 0.11);
      tg.gain.setValueAtTime(0.26, now);
      tg.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);
      const sat = this.createSaturator(ctx);
      thwack.connect(sat);
      sat.connect(tg);
      this.connectDryAndWet(ctx, tg, 0.28);
      thwack.start(now);
      thwack.stop(now + 0.16);

      const rail = ctx.createBufferSource();
      rail.buffer = this.getWhiteBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(1600, now);
      const rg = ctx.createGain();
      rg.gain.setValueAtTime(0.26, now);
      rg.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);
      rail.connect(hp);
      hp.connect(rg);
      this.connectDryAndWet(ctx, rg, 0.2);
      rail.start(now);
      rail.stop(now + 0.11);
      return;
    }

    // Airgun: crisp pneumatic thump + pressurized air release
    if (weapon.action === 'airgun') {
      const p = ctx.createOscillator();
      const pg = ctx.createGain();
      p.type = 'sine';
      p.frequency.setValueAtTime(195, now);
      p.frequency.exponentialRampToValueAtTime(52, now + 0.095);
      pg.gain.setValueAtTime(0.26, now);
      pg.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
      p.connect(pg);
      this.connectDryAndWet(ctx, pg, 0.22);
      p.start(now);
      p.stop(now + 0.12);

      const puff = ctx.createBufferSource();
      puff.buffer = this.getWhiteBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2800, now);
      bp.frequency.exponentialRampToValueAtTime(980, now + 0.11);
      bp.Q.setValueAtTime(1.6, now);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.22, now);
      ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.115);
      puff.connect(bp);
      bp.connect(ng);
      this.connectDryAndWet(ctx, ng, 0.26);
      puff.start(now);
      puff.stop(now + 0.14);
      return;
    }

    // Firearms: Rifle, Shotgun, Handgun, Muzzleloader
    const isShotgun = weapon.type === 'S';
    const isHandgun = weapon.type === 'H';
    const isMuzzle = weapon.action === 'muzzle';
    const masterGain = ctx.createGain();
    masterGain.gain.value = isRimfire ? 0.58 : isBigMagnum ? 1.0 : 0.86;
    const sat = this.createSaturator(ctx);
    sat.connect(masterGain);
    this.connectDryAndWet(ctx, masterGain, isRimfire ? 0.22 : isHandgun ? 0.34 : isBigMagnum ? 0.68 : 0.52);

    // 1. Sub-bass chest thump body
    const punch = ctx.createOscillator();
    const pg = ctx.createGain();
    punch.type = 'triangle';
    const startFreq = isRimfire ? 280 : isHandgun ? 215 : isShotgun ? 128 : isBigMagnum ? 118 : 152 - power * 32;
    const punchDur = isRimfire ? 0.08 : isMuzzle ? 0.34 : isShotgun ? 0.26 : isBigMagnum ? 0.24 : 0.17;
    punch.frequency.setValueAtTime(startFreq, now);
    punch.frequency.exponentialRampToValueAtTime(isRimfire ? 80 : 32, now + punchDur);
    pg.gain.setValueAtTime(isRimfire ? 0.22 : isShotgun ? 0.52 : isBigMagnum ? 0.56 : 0.38, now);
    pg.gain.exponentialRampToValueAtTime(0.0008, now + punchDur + 0.05);
    punch.connect(pg);
    pg.connect(sat);
    punch.start(now);
    punch.stop(now + punchDur + 0.07);

    // 2. Sharp transient supersonic crack (gives rifles their real "snap!")
    if (!isMuzzle) {
      const crack = ctx.createBufferSource();
      crack.buffer = this.getWhiteBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(isRimfire ? 4200 : isShotgun ? 1850 : isHandgun ? 3400 : 2900, now);
      hp.Q.setValueAtTime(0.9, now);
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(isRimfire ? 0.36 : isHandgun ? 0.52 : 0.62, now);
      cg.gain.exponentialRampToValueAtTime(0.0008, now + (isRimfire ? 0.025 : 0.045));
      crack.connect(hp);
      hp.connect(cg);
      cg.connect(sat);
      crack.start(now);
      crack.stop(now + 0.06);
    }

    // 3. Muzzle blast & rolling valley boom
    const blast = ctx.createBufferSource();
    blast.buffer = this.getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    const cutoff = isRimfire ? 4600 : isMuzzle ? 1250 : isShotgun ? 2100 : isHandgun ? 3400 : 2850 - power * 650;
    const tailDur = isRimfire ? 0.16 : isMuzzle ? 0.95 : isShotgun ? 0.68 : isBigMagnum ? 0.85 : 0.54;
    lp.frequency.setValueAtTime(cutoff, now);
    lp.frequency.exponentialRampToValueAtTime(isMuzzle ? 140 : 210, now + tailDur);

    const bg = ctx.createGain();
    bg.gain.setValueAtTime(isRimfire ? 0.25 : isMuzzle ? 0.62 : isShotgun ? 0.58 : 0.44 + power * 0.18, now);
    bg.gain.exponentialRampToValueAtTime(0.0008, now + tailDur + 0.06);
    blast.connect(lp);
    lp.connect(bg);
    bg.connect(sat);
    blast.start(now);
    blast.stop(now + tailDur + 0.1);

    // 4. Multi-ridge stereo valley slapback echoes (distinct left/right distant reflections like COTW)
    if (!isRimfire && maxCls >= 3) {
      const taps = isBigMagnum
        ? [
            { t: 0.21, pan: -0.55, fc: 760, dur: 0.85, vol: 0.22 },
            { t: 0.49, pan: 0.6, fc: 480, dur: 1.05, vol: 0.16 },
            { t: 0.87, pan: -0.25, fc: 310, dur: 1.35, vol: 0.11 },
          ]
        : isHandgun
          ? [
              { t: 0.19, pan: -0.4, fc: 680, dur: 0.55, vol: 0.12 },
              { t: 0.44, pan: 0.45, fc: 410, dur: 0.72, vol: 0.08 },
            ]
          : [
              { t: 0.22, pan: -0.48, fc: 680, dur: 0.78, vol: 0.17 },
              { t: 0.52, pan: 0.52, fc: 420, dur: 0.96, vol: 0.11 },
              { t: 0.88, pan: 0.05, fc: 280, dur: 1.15, vol: 0.07 },
            ];

      taps.forEach((tap) => {
        const echo = ctx.createBufferSource();
        echo.buffer = this.getNoiseBuffer(ctx);
        const ef = ctx.createBiquadFilter();
        ef.type = 'lowpass';
        ef.frequency.setValueAtTime(tap.fc, now + tap.t);
        ef.frequency.exponentialRampToValueAtTime(Math.max(120, tap.fc * 0.28), now + tap.t + tap.dur);
        const eg = ctx.createGain();
        eg.gain.setValueAtTime(0.001, now + tap.t);
        eg.gain.linearRampToValueAtTime(tap.vol * Math.max(0.55, power), now + tap.t + 0.05);
        eg.gain.exponentialRampToValueAtTime(0.0008, now + tap.t + tap.dur);

        echo.connect(ef);
        ef.connect(eg);
        if (typeof ctx.createStereoPanner === 'function') {
          const panner = ctx.createStereoPanner();
          panner.pan.setValueAtTime(tap.pan, now + tap.t);
          eg.connect(panner);
          this.connectDryAndWet(ctx, panner, 0.42);
        } else {
          this.connectDryAndWet(ctx, eg, 0.48);
        }
        echo.start(now + tap.t);
        echo.stop(now + tap.t + tap.dur + 0.06);
      });
    }

    // 5. Sharp brass/chamber air pop + mechanical action cycling after the shot
    const actionDelay = weapon.action === 'semi' ? 0.048 : isShotgun ? 0.34 : 0.38;
    this.playActionCycle(ctx, weapon.action, now + actionDelay, isRimfire ? 0.48 : 0.86);
  }

  /**
   * Sweeping-formant helper that models jaw/throat cavity opening & closing for lifelike wildlife calls.
   */
  private playDynamicFormantCall(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    f0Points: [number, number, number],
    formants: Array<{ from: number; mid: number; to: number; q: number; gain: number }>,
    opts?: {
      wave?: OscillatorType;
      vibratoHz?: number;
      vibratoDepth?: number;
      raspAmount?: number;
      breathAmount?: number;
      wet?: number;
      volume?: number;
      midAt?: number;
    }
  ) {
    const endAt = startTime + duration;
    const midAt = startTime + duration * (opts?.midAt ?? 0.38);

    const osc = ctx.createOscillator();
    osc.type = opts?.wave || 'sawtooth';
    osc.frequency.setValueAtTime(Math.max(20, f0Points[0]), startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f0Points[1]), midAt);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, f0Points[2]), endAt);

    // Subtle sub-harmonic chest body
    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(Math.max(18, f0Points[0] * 0.5), startTime);
    sub.frequency.exponentialRampToValueAtTime(Math.max(18, f0Points[1] * 0.5), midAt);
    sub.frequency.exponentialRampToValueAtTime(Math.max(18, f0Points[2] * 0.5), endAt);
    const subGain = ctx.createGain();
    subGain.gain.value = 0.35;

    if (opts?.vibratoHz) {
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.setValueAtTime(opts.vibratoHz, startTime);
      lg.gain.setValueAtTime(opts.vibratoDepth ?? 9, startTime);
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start(startTime);
      lfo.stop(endAt + 0.05);
    }

    const srcBus = ctx.createGain();
    srcBus.gain.value = 1;
    osc.connect(srcBus);
    sub.connect(subGain);
    subGain.connect(srcBus);

    // Glottal rasp modulation (AM growl texture)
    if (opts?.raspAmount && opts.raspAmount > 0) {
      const am = ctx.createOscillator();
      const amg = ctx.createGain();
      am.frequency.setValueAtTime(28 + opts.raspAmount * 20, startTime);
      amg.gain.value = opts.raspAmount * 0.42;
      am.connect(amg);
      amg.connect(srcBus.gain);
      am.start(startTime);
      am.stop(endAt + 0.05);
    }

    // Filtered breath air turbulence
    if (opts?.breathAmount && opts.breathAmount > 0) {
      const breath = ctx.createBufferSource();
      breath.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(formants[0]?.mid ?? 600, startTime);
      bp.Q.setValueAtTime(1.1, startTime);
      const bg = ctx.createGain();
      bg.gain.value = opts.breathAmount;
      breath.connect(bp);
      bp.connect(bg);
      bg.connect(srcBus);
      breath.start(startTime);
      breath.stop(endAt + 0.05);
    }

    const outMix = ctx.createGain();
    const vol = opts?.volume ?? 0.28;
    outMix.gain.setValueAtTime(0.001, startTime);
    outMix.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.14, duration * 0.2));
    outMix.gain.setValueAtTime(vol * 0.9, startTime + duration * 0.62);
    outMix.gain.exponentialRampToValueAtTime(0.0008, endAt);

    formants.forEach((fm) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(Math.max(40, fm.from), startTime);
      bp.frequency.exponentialRampToValueAtTime(Math.max(40, fm.mid), midAt);
      bp.frequency.exponentialRampToValueAtTime(Math.max(40, fm.to), endAt);
      bp.Q.setValueAtTime(fm.q, startTime);
      const fg = ctx.createGain();
      fg.gain.value = fm.gain;
      srcBus.connect(bp);
      bp.connect(fg);
      fg.connect(outMix);
    });

    this.connectDryAndWet(ctx, outMix, opts?.wet ?? 0.58);
    osc.start(startTime);
    sub.start(startTime);
    osc.stop(endAt + 0.06);
    sub.stop(endAt + 0.06);
  }

  /**
   * Expressive dynamic-formant animal calls echoing across the reserve!
   */
  public playFlagshipCall(callId: AnimalCallId) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (callId) {
      case 'red_deer': {
        // Multi-part European Red Deer rut roar: low inhale rise -> full guttural bellow -> trailing grunts
        this.playDynamicFormantCall(
          ctx,
          now,
          1.75,
          [92, 235, 86],
          [
            { from: 220, mid: 420, to: 210, q: 2.3, gain: 1.0 },
            { from: 540, mid: 890, to: 470, q: 2.8, gain: 0.72 },
            { from: 1180, mid: 1680, to: 980, q: 3.1, gain: 0.34 },
          ],
          { wave: 'sawtooth', vibratoHz: 14, vibratoDepth: 11, raspAmount: 0.78, breathAmount: 0.34, wet: 0.68, volume: 0.33, midAt: 0.32 }
        );
        [1.38, 1.72].forEach((off, idx) => {
          this.playDynamicFormantCall(
            ctx,
            now + off,
            idx === 0 ? 0.34 : 0.42,
            [98, 126, 72],
            [
              { from: 240, mid: 320, to: 190, q: 2.0, gain: 0.85 },
              { from: 520, mid: 660, to: 410, q: 2.5, gain: 0.48 },
            ],
            { wave: 'sawtooth', raspAmount: 0.85, breathAmount: 0.38, wet: 0.56, volume: 0.22 - idx * 0.04 }
          );
        });
        break;
      }

      case 'wild_boar': {
        // Charging European wild boar: aggressive guttural grunt-snort burst + tusks snap
        [0, 0.34, 0.68].forEach((off, idx) => {
          this.playDynamicFormantCall(
            ctx,
            now + off,
            idx === 1 ? 0.32 : 0.24,
            [idx === 2 ? 125 : 88, idx === 1 ? 156 : 118, 60],
            [
              { from: 190, mid: 340, to: 165, q: 1.9, gain: 1.05 },
              { from: 460, mid: 690, to: 380, q: 2.3, gain: 0.68 },
              { from: 980, mid: 1320, to: 760, q: 2.8, gain: 0.32 },
            ],
            { wave: 'sawtooth', vibratoHz: 28, vibratoDepth: 16, raspAmount: 0.96, breathAmount: 0.56, wet: 0.45, volume: 0.34 - idx * 0.03, midAt: 0.28 }
          );
        });
        // Deep rushing exhale squeal-grunt as boar leaps
        this.playDynamicFormantCall(
          ctx,
          now + 1.02,
          0.38,
          [148, 220, 74],
          [
            { from: 320, mid: 580, to: 210, q: 2.1, gain: 0.92 },
            { from: 740, mid: 1120, to: 490, q: 2.6, gain: 0.5 },
          ],
          { wave: 'sawtooth', vibratoHz: 24, vibratoDepth: 14, raspAmount: 0.9, breathAmount: 0.48, wet: 0.52, volume: 0.26, midAt: 0.24 }
        );
        break;
      }

      case 'elk': {
        // Rocky Mountain Elk piercing bugle sweep + three guttural chuckles
        this.playDynamicFormantCall(
          ctx,
          now,
          1.68,
          [260, 1480, 440],
          [
            { from: 520, mid: 1520, to: 680, q: 2.8, gain: 0.78 },
            { from: 980, mid: 2150, to: 1220, q: 3.8, gain: 0.92 },
            { from: 1800, mid: 3100, to: 1950, q: 4.0, gain: 0.36 },
          ],
          { wave: 'sawtooth', vibratoHz: 6.2, vibratoDepth: 22, raspAmount: 0.2, breathAmount: 0.16, wet: 0.74, volume: 0.28, midAt: 0.38 }
        );
        [1.56, 1.74, 1.92].forEach((off, i) => {
          this.playDynamicFormantCall(
            ctx,
            now + off,
            0.13,
            [185, 130, 82],
            [{ from: 490, mid: 390, to: 260, q: 2.4, gain: 0.8 }],
            { wave: 'sawtooth', raspAmount: 0.8, breathAmount: 0.3, wet: 0.46, volume: 0.18 - i * 0.02 }
          );
        });
        break;
      }

      case 'wolf': {
        // Distant haunting wolf pack chorus with slow rising-then-falling vowel sweep
        this.playDynamicFormantCall(
          ctx,
          now,
          2.2,
          [245, 565, 310],
          [
            { from: 380, mid: 720, to: 420, q: 3.5, gain: 0.95 },
            { from: 880, mid: 1380, to: 920, q: 3.9, gain: 0.52 },
          ],
          { wave: 'triangle', vibratoHz: 4.3, vibratoDepth: 9, breathAmount: 0.2, wet: 0.8, volume: 0.3, midAt: 0.34 }
        );
        this.playDynamicFormantCall(
          ctx,
          now + 0.52,
          1.85,
          [320, 650, 390],
          [{ from: 490, mid: 860, to: 540, q: 3.7, gain: 0.78 }],
          { wave: 'triangle', vibratoHz: 5.1, vibratoDepth: 7, breathAmount: 0.18, wet: 0.88, volume: 0.15, midAt: 0.36 }
        );
        break;
      }

      case 'lion':
      case 'tiger': {
        const isTiger = callId === 'tiger';
        // Deep booming chest-vibrating territorial roars
        [0, 0.84, 1.48].forEach((off, idx) => {
          this.playDynamicFormantCall(
            ctx,
            now + off,
            idx === 0 ? 0.9 : 0.55,
            [isTiger ? 138 : 96, isTiger ? 98 : 72, isTiger ? 62 : 44],
            [
              { from: isTiger ? 340 : 220, mid: isTiger ? 240 : 160, to: isTiger ? 180 : 120, q: 1.7, gain: 1.05 },
              { from: isTiger ? 720 : 510, mid: isTiger ? 520 : 380, to: isTiger ? 380 : 270, q: 2.2, gain: 0.7 },
              { from: 1220, mid: 880, to: 620, q: 2.8, gain: 0.3 },
            ],
            { wave: 'sawtooth', vibratoHz: 22, vibratoDepth: 10, raspAmount: 0.96, breathAmount: 0.5, wet: 0.7, volume: 0.36 - idx * 0.05 }
          );
        });
        break;
      }

      case 'brown_bear': {
        this.playDynamicFormantCall(
          ctx,
          now,
          1.25,
          [88, 66, 44],
          [
            { from: 210, mid: 165, to: 120, q: 1.8, gain: 1.1 },
            { from: 460, mid: 340, to: 240, q: 2.3, gain: 0.6 },
          ],
          { wave: 'sawtooth', vibratoHz: 26, vibratoDepth: 11, raspAmount: 0.95, breathAmount: 0.56, wet: 0.58, volume: 0.36 }
        );
        break;
      }

      case 'alligator':
      case 'crocodile': {
        // Low vibrating water infrasound bellow + sharp wet jaw snap
        this.playDynamicFormantCall(
          ctx,
          now,
          1.18,
          [54, 41, 29],
          [
            { from: 120, mid: 88, to: 64, q: 2.1, gain: 1.2 },
            { from: 260, mid: 190, to: 135, q: 2.5, gain: 0.52 },
          ],
          { wave: 'sawtooth', vibratoHz: 18, vibratoDepth: 6, raspAmount: 0.9, breathAmount: 0.36, wet: 0.64, volume: 0.42 }
        );
        const snap = ctx.createBufferSource();
        snap.buffer = this.getWhiteBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1080, now + 0.88);
        bp.Q.setValueAtTime(2.0, now + 0.88);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.36, now + 0.88);
        sg.gain.exponentialRampToValueAtTime(0.0008, now + 0.96);
        snap.connect(bp);
        bp.connect(sg);
        this.connectDryAndWet(ctx, sg, 0.38);
        snap.start(now + 0.88);
        snap.stop(now + 0.98);
        break;
      }

      case 'whitetail':
      case 'moose': {
        const isMoose = callId === 'moose';
        const count = isMoose ? 2 : 3;
        for (let i = 0; i < count; i++) {
          const t0 = now + i * (isMoose ? 0.58 : 0.31);
          this.playDynamicFormantCall(
            ctx,
            t0,
            isMoose ? 0.52 : 0.25,
            isMoose ? [116, 88, 62] : [185, 148, 96],
            [
              { from: isMoose ? 310 : 480, mid: isMoose ? 240 : 390, to: isMoose ? 175 : 290, q: 2.2, gain: 0.9 },
              { from: isMoose ? 610 : 950, mid: isMoose ? 480 : 790, to: isMoose ? 360 : 580, q: 2.6, gain: 0.48 },
            ],
            { wave: 'sawtooth', vibratoHz: 14, vibratoDepth: 7, raspAmount: 0.72, breathAmount: 0.32, wet: 0.54, volume: 0.28 }
          );
        }
        break;
      }

      case 'waterfowl': {
        // Resonant nasal goose double-honk with natural rising break
        [0, 0.28, 0.62].forEach((offset, idx) => {
          this.playDynamicFormantCall(
            ctx,
            now + offset,
            idx === 2 ? 0.18 : 0.22,
            idx === 0 ? [390, 560, 440] : [350, 460, 290],
            [
              { from: 760, mid: 1080, to: 820, q: 3.6, gain: 0.9 },
              { from: 1480, mid: 1920, to: 1520, q: 3.9, gain: 0.52 },
            ],
            { wave: 'sawtooth', raspAmount: 0.45, breathAmount: 0.16, wet: 0.6, volume: 0.24 - (idx === 2 ? 0.06 : 0) }
          );
        });
        break;
      }

      case 'bobcat': {
        this.playDynamicFormantCall(
          ctx,
          now,
          0.74,
          [590, 1180, 440],
          [
            { from: 1120, mid: 1620, to: 1020, q: 2.8, gain: 0.9 },
            { from: 2150, mid: 2950, to: 1850, q: 3.3, gain: 0.5 },
          ],
          { wave: 'sawtooth', vibratoHz: 12, vibratoDepth: 24, raspAmount: 0.68, breathAmount: 0.32, wet: 0.58, volume: 0.24, midAt: 0.3 }
        );
        break;
      }

      case 'beaver': {
        // Sharp flat tail-slap water splash + rodent alarm whine
        const slapOsc = ctx.createOscillator();
        const slapGain = ctx.createGain();
        slapOsc.type = 'triangle';
        slapOsc.frequency.setValueAtTime(165, now);
        slapOsc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
        slapGain.gain.setValueAtTime(0.46, now);
        slapGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
        slapOsc.connect(slapGain);
        this.connectDryAndWet(ctx, slapGain, 0.45);
        slapOsc.start(now);
        slapOsc.stop(now + 0.2);

        const splash = ctx.createBufferSource();
        splash.buffer = this.getNoiseBuffer(ctx);
        const lp = ctx.createBiquadFilter();
        lp.type = 'bandpass';
        lp.frequency.setValueAtTime(1450, now + 0.01);
        lp.frequency.exponentialRampToValueAtTime(320, now + 0.65);
        lp.Q.setValueAtTime(0.85, now + 0.01);
        const spg = ctx.createGain();
        spg.gain.setValueAtTime(0.55, now + 0.01);
        spg.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);
        splash.connect(lp);
        lp.connect(spg);
        this.connectDryAndWet(ctx, spg, 0.56);
        splash.start(now + 0.01);
        splash.stop(now + 0.78);

        this.playDynamicFormantCall(
          ctx,
          now + 0.42,
          0.46,
          [420, 620, 340],
          [
            { from: 980, mid: 1320, to: 840, q: 3.1, gain: 0.72 },
            { from: 1950, mid: 2450, to: 1700, q: 3.4, gain: 0.32 },
          ],
          { wave: 'triangle', vibratoHz: 11, vibratoDepth: 14, breathAmount: 0.18, wet: 0.52, volume: 0.2, midAt: 0.35 }
        );
        break;
      }

      case 'jaguar': {
        // Signature rhythmic guttural sawing grunts of a South American Jaguar
        [0, 0.32, 0.64, 0.96, 1.32].forEach((off, idx) => {
          this.playDynamicFormantCall(
            ctx,
            now + off,
            idx === 4 ? 0.42 : 0.24,
            [115 - idx * 5, 84, 52],
            [
              { from: 250, mid: 185, to: 135, q: 1.9, gain: 1.05 },
              { from: 540, mid: 410, to: 290, q: 2.4, gain: 0.62 },
            ],
            {
              wave: 'sawtooth',
              vibratoHz: 28,
              vibratoDepth: 9,
              raspAmount: 0.95,
              breathAmount: 0.48,
              wet: 0.64,
              volume: 0.32 - idx * 0.025,
            }
          );
        });
        break;
      }

      case 'watusi': {
        // Deep resonant Ankole-Watusi bovine bellow: long chest roar + trailing low grumble
        this.playDynamicFormantCall(
          ctx,
          now,
          1.85,
          [78, 108, 64],
          [
            { from: 180, mid: 280, to: 160, q: 2.2, gain: 1.1 },
            { from: 420, mid: 590, to: 380, q: 2.8, gain: 0.65 },
            { from: 880, mid: 1150, to: 740, q: 3.2, gain: 0.32 },
          ],
          { wave: 'sawtooth', vibratoHz: 7.2, vibratoDepth: 9, raspAmount: 0.65, breathAmount: 0.38, wet: 0.72, volume: 0.38, midAt: 0.35 }
        );
        this.playDynamicFormantCall(
          ctx,
          now + 1.45,
          0.55,
          [84, 68, 52],
          [
            { from: 190, mid: 220, to: 150, q: 2.0, gain: 0.8 },
            { from: 410, mid: 460, to: 320, q: 2.4, gain: 0.4 },
          ],
          { wave: 'sawtooth', vibratoHz: 9, vibratoDepth: 6, raspAmount: 0.75, breathAmount: 0.35, wet: 0.6, volume: 0.22 }
        );
        break;
      }

      default: {
        // Warm brass hunting horn triad
        [293.66, 369.99, 440].forEach((freq, i) => {
          this.playDynamicFormantCall(
            ctx,
            now + i * 0.2,
            i === 2 ? 0.72 : 0.22,
            [freq * 0.98, freq, freq],
            [
              { from: freq * 2.0, mid: freq * 2.2, to: freq * 2.0, q: 2.2, gain: 0.75 },
              { from: 940, mid: 1080, to: 900, q: 1.8, gain: 0.55 },
            ],
            { wave: 'sawtooth', wet: 0.58, volume: 0.22 }
          );
        });
      }
    }
  }

  /**
   * Dramatic cinematic reveal played when the Mythic Token stag leaps across the screen!
   */
  public playMythicRevealSound() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm golden brass swell chord (D minor -> D major shimmer)
    const chord = [146.83, 220, 293.66, 440, 587.33];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = i < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(340, now);
      lp.frequency.exponentialRampToValueAtTime(2200, now + 0.9);
      lp.frequency.exponentialRampToValueAtTime(720, now + 2.8);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.085 / Math.sqrt(chord.length), now + 0.65);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 3.1);
      osc.connect(lp);
      lp.connect(g);
      this.connectDryAndWet(ctx, g, 0.72);
      osc.start(now);
      osc.stop(now + 3.2);
    });

    // High shimmer harmonic bell sparkle
    [880, 1174.66, 1479.98].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + 0.55 + i * 0.16;
      osc.frequency.setValueAtTime(f, t0);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.055, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 1.4);
      osc.connect(g);
      this.connectDryAndWet(ctx, g, 0.8);
      osc.start(t0);
      osc.stop(t0 + 1.45);
    });
  }

  /**
   * Punchy cinematic magnum shot crack + rolling valley echo timed with the mid-air stag hit.
   */
  public playMythicShotSound() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const sat = this.createSaturator(ctx);
    const master = ctx.createGain();
    master.gain.value = 1.0;
    sat.connect(master);
    this.connectDryAndWet(ctx, master, 0.7);

    // Chest thump
    const punch = ctx.createOscillator();
    const pg = ctx.createGain();
    punch.type = 'triangle';
    punch.frequency.setValueAtTime(140, now);
    punch.frequency.exponentialRampToValueAtTime(30, now + 0.24);
    pg.gain.setValueAtTime(0.68, now);
    pg.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);
    punch.connect(pg);
    pg.connect(sat);
    punch.start(now);
    punch.stop(now + 0.32);

    // Supersonic rifle snap
    const crack = ctx.createBufferSource();
    crack.buffer = this.getWhiteBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2800, now);
    hp.Q.setValueAtTime(0.85, now);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.76, now);
    cg.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    crack.connect(hp);
    hp.connect(cg);
    cg.connect(sat);
    crack.start(now);
    crack.stop(now + 0.07);

    // Heavy rolling blast + valley echoes
    const blast = ctx.createBufferSource();
    blast.buffer = this.getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, now);
    lp.frequency.exponentialRampToValueAtTime(150, now + 1.05);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(0.62, now);
    bg.gain.exponentialRampToValueAtTime(0.0008, now + 1.12);
    blast.connect(lp);
    lp.connect(bg);
    bg.connect(sat);
    blast.start(now);
    blast.stop(now + 1.2);

    [
      { t: 0.24, pan: -0.5, fc: 720, dur: 0.9, vol: 0.22 },
      { t: 0.56, pan: 0.55, fc: 440, dur: 1.1, vol: 0.14 },
    ].forEach((tap) => {
      const e = ctx.createBufferSource();
      e.buffer = this.getNoiseBuffer(ctx);
      const ef = ctx.createBiquadFilter();
      ef.type = 'lowpass';
      ef.frequency.setValueAtTime(tap.fc, now + tap.t);
      ef.frequency.exponentialRampToValueAtTime(140, now + tap.t + tap.dur);
      const eg = ctx.createGain();
      eg.gain.setValueAtTime(0.001, now + tap.t);
      eg.gain.linearRampToValueAtTime(tap.vol, now + tap.t + 0.06);
      eg.gain.exponentialRampToValueAtTime(0.0008, now + tap.t + tap.dur);
      e.connect(ef);
      ef.connect(eg);
      if (typeof ctx.createStereoPanner === 'function') {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(tap.pan, now + tap.t);
        eg.connect(panner);
        this.connectDryAndWet(ctx, panner, 0.45);
      } else {
        this.connectDryAndWet(ctx, eg, 0.5);
      }
      e.start(now + tap.t);
      e.stop(now + tap.t + tap.dur + 0.05);
    });

    // Metallic bolt cycle echo after impact
    this.playActionCycle(ctx, 'bolt', now + 0.48, 0.72);
  }
}

export const soundEngine = new SoundEngine();
