class TaigaAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.windGain = null;
    this.windFlt = null;
    this.stoveGain = null;
    this.staticGain = null;
    this.hetOsc = null;
    this.hetGain = null;
    this.microOsc = null;
    this.microGain = null;
    this.kettleGain = null;
    this.musicGain = null;
    this.rainGain = null;
    this.planeOsc = null;
    this.planeSub = null;
    this.planeGain = null;
    this.voiceBus = null;
    this.voiceGain = null;
    this.voiceCache = {};
    this.activeVoiceSrc = null;
    this.activeVoiceEl = null;
    this.customSfxBuffers = {};
    this.customLoops = {};
    this.ready = false;
    this.crackleTimer = 0;
    this.toneTimer = 0;
    this.cassetteTimer = 0;
    this.cassetteStep = 0;
    this.lofiStep = 0;
    this.windTime = 0;
    this.sfxBuffers = {};
  }

  init() {
    if (this.ready) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = state.soundOn ? userSettings.volume : 0;
    this.masterGain.connect(this.ctx.destination);

    const len = this.ctx.sampleRate * 3;
    const whiteBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const pinkBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    this.whiteBuf = whiteBuf;
    this.pinkBuf = pinkBuf;
    this.activeVoiceFxNodes = [];
    const wd = whiteBuf.getChannelData(0);
    const pd = pinkBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      wd[i] = w;
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.96300 * b1 + w * 0.296516;
      b2 = 0.57000 * b2 + w * 1.052691;
      pd[i] = (b0 + b1 + b2 + w * 0.1848) * 0.08;
    }

    // Ветер
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = pinkBuf;
    windSrc.loop = true;
    const windFlt = this.ctx.createBiquadFilter();
    windFlt.type = 'bandpass';
    windFlt.frequency.value = 310;
    windFlt.Q.value = 2.4;
    this.windFlt = windFlt;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0.18;
    windSrc.connect(windFlt);
    windFlt.connect(this.windGain);
    this.windGain.connect(this.masterGain);
    windSrc.start();

    // Буржуйка
    const stoveSrc = this.ctx.createBufferSource();
    stoveSrc.buffer = pinkBuf;
    stoveSrc.loop = true;
    const stoveFlt = this.ctx.createBiquadFilter();
    stoveFlt.type = 'lowpass';
    stoveFlt.frequency.value = 140;
    this.stoveGain = this.ctx.createGain();
    this.stoveGain.gain.value = 0.22;
    stoveSrc.connect(stoveFlt);
    stoveFlt.connect(this.stoveGain);
    this.stoveGain.connect(this.masterGain);
    stoveSrc.start();
    this.stoveSrc = stoveSrc;

    // Шум эфира
    const staticSrc = this.ctx.createBufferSource();
    staticSrc.buffer = whiteBuf;
    staticSrc.loop = true;
    const staticFlt = this.ctx.createBiquadFilter();
    staticFlt.type = 'bandpass';
    staticFlt.frequency.value = 1850;
    staticFlt.Q.value = 0.9;
    this.staticGain = this.ctx.createGain();
    this.staticGain.gain.value = 0;
    staticSrc.connect(staticFlt);
    staticFlt.connect(this.staticGain);
    this.staticGain.connect(this.masterGain);
    staticSrc.start();

    // Гетеродин
    this.hetOsc = this.ctx.createOscillator();
    this.hetOsc.type = 'sine';
    this.hetOsc.frequency.value = 850;
    this.hetGain = this.ctx.createGain();
    this.hetGain.gain.value = 0;
    this.hetOsc.connect(this.hetGain);
    this.hetGain.connect(this.masterGain);
    this.hetOsc.start();

    // Микроволновка
    this.microOsc = this.ctx.createOscillator();
    this.microOsc.type = 'sawtooth';
    this.microOsc.frequency.value = 100;
    const microFlt = this.ctx.createBiquadFilter();
    microFlt.type = 'lowpass';
    microFlt.frequency.value = 260;
    this.microGain = this.ctx.createGain();
    this.microGain.gain.value = 0;
    this.microOsc.connect(microFlt);
    microFlt.connect(this.microGain);
    this.microGain.connect(this.masterGain);
    this.microOsc.start();

    // Чайник
    const kettleSrc = this.ctx.createBufferSource();
    kettleSrc.buffer = whiteBuf;
    kettleSrc.loop = true;
    const kettleFlt = this.ctx.createBiquadFilter();
    kettleFlt.type = 'bandpass';
    kettleFlt.frequency.value = 3400;
    kettleFlt.Q.value = 3.2;
    this.kettleGain = this.ctx.createGain();
    this.kettleGain.gain.value = 0;
    kettleSrc.connect(kettleFlt);
    kettleFlt.connect(this.kettleGain);
    this.kettleGain.connect(this.masterGain);
    kettleSrc.start();
    this.kettleSrc = kettleSrc;

    // Музыка
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.2;
    this.musicGain.connect(this.masterGain);

    // Кассета «Летний дождь»
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = pinkBuf;
    rainSrc.loop = true;
    const rainFlt = this.ctx.createBiquadFilter();
    rainFlt.type = 'lowpass';
    rainFlt.frequency.value = 1450;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;
    rainSrc.connect(rainFlt);
    rainFlt.connect(this.rainGain);
    this.rainGain.connect(this.musicGain);
    rainSrc.start();

    // Гул винта Ан-2
    this.planeOsc = this.ctx.createOscillator();
    this.planeOsc.type = 'sawtooth';
    this.planeOsc.frequency.value = 68;
    this.planeSub = this.ctx.createOscillator();
    this.planeSub.type = 'sine';
    this.planeSub.frequency.value = 136;
    const planeFlt = this.ctx.createBiquadFilter();
    planeFlt.type = 'lowpass';
    planeFlt.frequency.value = 180;
    this.planeGain = this.ctx.createGain();
    this.planeGain.gain.value = 0;
    this.planeOsc.connect(planeFlt);
    this.planeSub.connect(planeFlt);
    planeFlt.connect(this.planeGain);
    this.planeGain.connect(this.masterGain);
    this.planeOsc.start();
    this.planeSub.start();

    // Голосовой тракт радиоприёмника (узкий УКВ-диапазон 380–2400 Гц + ламповая сатурация)
    this.voiceHighpass = this.ctx.createBiquadFilter();
    this.voiceHighpass.type = 'highpass';
    this.voiceHighpass.frequency.value = 390;
    this.voiceHighpass.Q.value = 0.8;

    this.voiceBus = this.ctx.createBiquadFilter();
    this.voiceBus.type = 'bandpass';
    this.voiceBus.frequency.value = 1280;
    this.voiceBus.Q.value = 1.45;

    this.voiceLowpass = this.ctx.createBiquadFilter();
    this.voiceLowpass.type = 'lowpass';
    this.voiceLowpass.frequency.value = 2450;
    this.voiceLowpass.Q.value = 0.9;

    const voicePreGain = this.ctx.createGain();
    voicePreGain.gain.value = 2.6;
    const voiceShaper = this.ctx.createWaveShaper();
    const curveLen = 256;
    const curve = new Float32Array(curveLen);
    for (let i = 0; i < curveLen; i++) {
      const x = (i * 2) / curveLen - 1;
      curve[i] = Math.tanh(x * 3.2);
    }
    voiceShaper.curve = curve;
    this.voiceGain = this.ctx.createGain();
    this.voiceGain.gain.value = 0;
    this.voiceBus.connect(this.voiceHighpass);
    this.voiceHighpass.connect(this.voiceLowpass);
    this.voiceLowpass.connect(voicePreGain);
    voicePreGain.connect(voiceShaper);
    voiceShaper.connect(this.voiceGain);
    this.voiceGain.connect(this.masterGain);

    for (const [k, b64] of Object.entries(LUMINA_SFX)) {
      try {
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        this.ctx.decodeAudioData(bytes.buffer.slice(0), (decoded) => { this.sfxBuffers[k] = decoded; }, () => {});
      } catch (e) {}
    }
    this.ready = true;
    this.loadCustomLoop('stove', 'audio/sfx/stove_fire_loop.mp3', this.stoveGain, this.stoveSrc);
    this.loadCustomLoop('micro', 'audio/sfx/micro_hum_loop.mp3', this.microGain, this.microOsc);
    this.loadCustomLoop('kettle', 'audio/sfx/kettle_boil_loop.mp3', this.kettleGain, this.kettleSrc);
  }

  updateMute() {
    if (!this.ready) return;
    this.masterGain.gain.setTargetAtTime(state.soundOn ? userSettings.volume : 0, this.ctx.currentTime, 0.05);
  }

  setVolume(v) {
    userSettings.volume = Math.max(0, Math.min(1, Number(v) || 0));
    saveSettings();
    this.updateMute();
  }

  update(dt, sig) {
    if (!this.ready || !state.soundOn) return;
    const now = this.ctx.currentTime;
    const outdoor = state.view === 'balcony';
    const heatK = state.heat / 100;
    const doorBoost = state.stoveDoorOpen ? 1.5 : 1.0;

    this.windTime += dt;
    const wCfg = WEATHER_TYPES[state.weather];
    const windK = wCfg.windBase / 14;
    const gust = 0.84 + 0.22 * Math.sin(this.windTime * 0.45) + 0.12 * Math.sin(this.windTime * 1.13);
    this.windGain.gain.setTargetAtTime((outdoor ? 0.42 : 0.16) * gust * (0.35 + 0.65 * windK), now, 0.18);
    this.windFlt.frequency.setTargetAtTime(((outdoor ? 540 : 290) + gust * (outdoor ? 120 : 45)) * (0.65 + 0.35 * windK), now, 0.18);
    this.musicGain.gain.setTargetAtTime(outdoor ? 0.06 : 0.2, now, 0.15);

    const stoveTarget = (0.05 + heatK * 0.22) * doorBoost * (outdoor ? 0.25 : 1);
    const microTarget = (state.microRunning ? 0.09 : 0) * (outdoor ? 0.2 : 1);
    const kettleTarget = (state.ovenOn ? 0.025 : 0) * (outdoor ? 0.2 : 1);

    this.stoveGain.gain.setTargetAtTime(this.customLoops.stove?.el ? 0 : stoveTarget, now, 0.1);
    this.microGain.gain.setTargetAtTime(this.customLoops.micro?.el ? 0 : microTarget, now, 0.06);
    this.kettleGain.gain.setTargetAtTime(this.customLoops.kettle?.el ? 0 : kettleTarget, now, 0.25);

    if (this.customLoops.stove?.el) {
      this.customLoops.stove.el.volume = Math.min(1, stoveTarget * 1.4 * userSettings.volume);
    }
    if (this.customLoops.micro?.el) {
      this.customLoops.micro.el.volume = Math.min(1, microTarget * 3.5 * userSettings.volume);
    }
    if (this.customLoops.kettle?.el) {
      this.customLoops.kettle.el.volume = Math.min(1, kettleTarget * 6.0 * userSettings.volume);
    }

    if (this.planeGain) {
      if (state.plane.active) {
        const prox = Math.max(0, 1 - Math.abs(state.plane.x - 320) / 360);
        this.planeGain.gain.setTargetAtTime(prox * (outdoor ? 0.085 : 0.028), now, 0.12);
      } else {
        this.planeGain.gain.setTargetAtTime(0, now, 0.15);
      }
    }
    if (this.voiceGain) {
      const vTarget = state.radioPower ? state.radioVolume * sig.quality * (outdoor ? 0.35 : 1.0) : 0;
      this.voiceGain.gain.setTargetAtTime(vTarget, now, 0.05);
      if (this.activeVoiceEl) {
        this.activeVoiceEl.volume = state.soundOn ? Math.max(0, Math.min(1, userSettings.volume * vTarget)) : 0;
      }
      if (!state.radioPower || !sig.station) {
        this.stopRadioVoice();
      }
    }

    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime((state.cassettePlaying && state.cassetteTrack === 2) ? 0.28 : 0, now, 0.2);
    }
    if (state.cassettePlaying && state.cassetteTrack !== 2) {
      this.cassetteTimer -= dt;
      if (this.cassetteTimer <= 0) {
        if (state.cassetteTrack === 0) {
          this.playLofiChord(0.75);
          this.cassetteTimer = 1.45;
        } else if (state.cassetteTrack === 1) {
          this.playGuitarNote();
          this.cassetteTimer = 0.42;
        } else if (state.cassetteTrack === 3) {
          this.playArchiveSynth();
          this.cassetteTimer = 0.95;
        }
      }
    }

    this.crackleTimer -= dt;
    if (this.crackleTimer <= 0 && heatK > 0.1) {
      this.playCrackle(heatK * doorBoost);
      this.crackleTimer = 0.14 + Math.random() * (0.8 - heatK * 0.45);
    }

    if (!state.radioPower || state.radioVolume <= 0.01) {
      this.staticGain.gain.setTargetAtTime(0, now, 0.05);
      this.hetGain.gain.setTargetAtTime(0, now, 0.05);
      return;
    }

    const vol = state.radioVolume;
    const squelchK = state.radioSquelch ? 0.35 : 1.0;
    const coldNoise = state.heat < 30 ? ((30 - state.heat) / 30) * 0.05 : 0;
    const stLevel = ((1 - sig.quality * 0.86) * 0.065 + coldNoise) * vol * squelchK * (outdoor ? 0.35 : 1);
    this.staticGain.gain.setTargetAtTime(stLevel, now, 0.06);

    if (sig.station && sig.dist > 0.05 && sig.dist < 0.7) {
      this.hetOsc.frequency.setTargetAtTime(480 + sig.dist * 1700, now, 0.03);
      this.hetGain.gain.setTargetAtTime((1 - sig.dist / 0.7) * 0.018 * vol * (outdoor ? 0.35 : 1), now, 0.04);
    } else {
      this.hetGain.gain.setTargetAtTime(0, now, 0.05);
    }

    this.toneTimer -= dt;
    if (sig.station && sig.quality > 0.55 && this.toneTimer <= 0) {
      const t = sig.station.type;
      if (t === 'lofi') {
        this.playLofiChord(sig.quality * vol);
        this.toneTimer = 1.35;
      } else if (t === 'anomaly') {
        this.playAnomalyTone(sig.quality * vol);
        this.toneTimer = 1.55;
      } else if (t === 'sos' && !state.touristRescued) {
        this.playMorsePip(sig.quality * vol);
        this.toneTimer = 1.65;
      }
    }
  }

  playCrackle(k) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(900 + Math.random() * 1400, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.022);
    flt.type = 'bandpass';
    flt.frequency.value = 950;
    flt.Q.value = 1.6;
    g.gain.setValueAtTime(0.038 * Math.min(1.8, k) * (0.4 + Math.random() * 0.6), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
    osc.connect(flt);
    flt.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.028);
  }

  playSample(key, vol = 0.55, rateMin = 0.94, rateMax = 1.06, lowpassHz = 0) {
    if (!this.ready || !state.soundOn) return false;
    const buf = this.sfxBuffers[key];
    if (!buf) return false;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rateMin + Math.random() * (rateMax - rateMin);
    const g = this.ctx.createGain();
    g.gain.value = vol;
    if (lowpassHz > 0) {
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.value = lowpassHz;
      src.connect(flt);
      flt.connect(g);
    } else {
      src.connect(g);
    }
    g.connect(this.masterGain);
    src.start();
    return true;
  }

  playBeep(freq, dur, vol, type = 'sine') {
    if (!this.ready || !state.soundOn) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  loadCustomLoop(key, url, targetGain, fallbackSrc) {
    if (!this.ready || !targetGain) return;
    const useHtmlLoop = () => {
      const el = new Audio(url);
      el.loop = true;
      el.volume = 0;
      el.play().catch(() => {});
      this.customLoops[key] = { el };
    };
    if (window.location && window.location.protocol === 'file:') {
      useHtmlLoop();
      return;
    }
    fetch(url)
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((ab) => this.ctx.decodeAudioData(ab))
      .then((buf) => {
        if (!this.ready) return;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.connect(targetGain);
        src.start();
        if (fallbackSrc) {
          try { fallbackSrc.stop(); } catch (e) {}
          try { fallbackSrc.disconnect(); } catch (e) {}
        }
        this.customLoops[key] = { src };
      })
      .catch(() => useHtmlLoop());
  }

  playCustomSfx(url, vol = 0.65, rateJitter = 0.04) {
    if (!this.ready || !state.soundOn || !url) return false;
    const playHtml = () => {
      const el = new Audio(url);
      el.volume = Math.max(0, Math.min(1, vol * (userSettings.volume || 0.7)));
      el.play().catch(() => {});
    };
    const playBuf = (buf) => {
      if (!this.ready || !state.soundOn) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      if (rateJitter > 0) {
        src.playbackRate.value = 1 + (Math.random() * 2 - 1) * rateJitter;
      }
      const g = this.ctx.createGain();
      g.gain.value = vol;
      src.connect(g);
      g.connect(this.masterGain);
      src.start();
    };
    if (window.location && window.location.protocol === 'file:') {
      playHtml();
      return true;
    }
    const cached = this.customSfxBuffers[url];
    if (cached instanceof AudioBuffer) {
      playBuf(cached);
      return true;
    }
    if (cached === 'loading') return true;
    this.customSfxBuffers[url] = 'loading';
    fetch(url)
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((ab) => this.ctx.decodeAudioData(ab))
      .then((buf) => {
        this.customSfxBuffers[url] = buf;
        playBuf(buf);
      })
      .catch(() => {
        delete this.customSfxBuffers[url];
        playHtml();
      });
    return true;
  }

  sfxVernier() {
    if (!this.playSample('click', 0.22, 1.12, 1.26, 3200)) {
      this.playBeep(1650 + Math.random() * 250, 0.012, 0.02, 'triangle');
    }
  }
  sfxToggle() {
    this.playCustomSfx('audio/sfx/radio_toggle.mp3', 0.55, 0.04);
  }
  sfxPin() { this.playBeep(680, 0.025, 0.07, 'triangle'); setTimeout(() => this.playBeep(280, 0.04, 0.08, 'sine'), 18); }
  sfxStamp() { this.playBeep(140, 0.09, 0.18, 'triangle'); setTimeout(() => this.playBeep(95, 0.08, 0.12, 'sine'), 40); }
  sfxMicroBeep() { this.playCustomSfx('audio/sfx/micro_beep.mp3', 0.5, 0.02); }
  sfxSwitch() { this.sfxToggle(); }
  sfxDoor() { this.playCustomSfx('audio/sfx/door_balcony.mp3', 0.65, 0.03); }
  sfxFridge() { this.playCustomSfx('audio/sfx/fridge_door.mp3', 0.6, 0.03); }
  sfxPaper() { this.playCustomSfx('audio/sfx/paper_rustle.mp3', 0.58, 0.05); }
  sfxClick() { this.playCustomSfx('audio/sfx/ui_click.mp3', 0.45, 0.04); }
  sfxSuccess() { this.playCustomSfx('audio/sfx/ui_success.mp3', 0.6, 0.01); }
  sfxWood() {
    if (!this.ready || !state.soundOn) return;
    this.playCustomSfx('audio/sfx/wood_throw.mp3', 0.65, 0.05);
  }
  sfxMatch() {
    if (!this.ready || !state.soundOn) return;
    const now = this.ctx.currentTime;
    // Короткий чирк спички по коробку (полосовой шум + вспышка)
    if (this.whiteBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.whiteBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(2400, now);
      flt.frequency.exponentialRampToValueAtTime(3800, now + 0.14);
      flt.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      src.connect(flt);
      flt.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + 0.24);
    }
    this.playBeep(520, 0.04, 0.03, 'triangle');
  }
  sfxMicroDing() { this.playCustomSfx('audio/sfx/micro_ding.mp3', 0.7, 0.01); }
  sfxSip() { this.playCustomSfx('audio/sfx/tea_sip.mp3', 0.6, 0.04); }
  sfxEat() { this.playCustomSfx('audio/sfx/eat_meal.mp3', 0.62, 0.04); }
  playMorsePip(q) {
    this.playBeep(880, 0.08, 0.032 * q);
    setTimeout(() => this.playBeep(880, 0.08, 0.032 * q), 140);
    setTimeout(() => this.playBeep(880, 0.18, 0.032 * q), 280);
  }
  playAnomalyTone(q) {
    const seq = [392.0, 466.16, 311.13, 293.66, 523.25];
    const f = seq[Math.floor(Math.random() * seq.length)];
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.linearRampToValueAtTime(f * 0.98, now + 1.0);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.06 * q, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 1.1);
  }
  playLofiChord(q) {
    const chords = [
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 349.23],
      [164.81, 196.0, 246.94, 329.63]
    ];
    const notes = chords[this.lofiStep % chords.length];
    this.lofiStep++;
    const now = this.ctx.currentTime;
    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + idx * 0.03);
      flt.type = 'lowpass';
      flt.frequency.value = 660;
      g.gain.setValueAtTime(0.001, now + idx * 0.03);
      g.gain.linearRampToValueAtTime(0.065 * q, now + idx * 0.03 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.musicGain);
      osc.start(now + idx * 0.03);
      osc.stop(now + 1.35);
    });
  }
  playGuitarNote() {
    const arp = [196.0, 246.94, 293.66, 392.0, 293.66, 246.94, 164.81, 246.94, 329.63, 392.0, 329.63, 246.94];
    const f = arp[this.cassetteStep % arp.length];
    this.cassetteStep++;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, now);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(1400, now);
    flt.frequency.exponentialRampToValueAtTime(420, now + 0.55);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(flt);
    flt.connect(g);
    g.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.62);
  }
  playArchiveSynth() {
    const seq = [220.0, 261.63, 246.94, 196.0, 174.61, 220.0, 196.0, 164.81];
    const f = seq[this.cassetteStep % seq.length];
    this.cassetteStep++;
    const now = this.ctx.currentTime;
    [0.996, 1.004].forEach((det) => {
      const osc = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * det, now);
      flt.type = 'lowpass';
      flt.frequency.value = 520;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 0.96);
    });
  }

  playWolfHowl() {
    if (!this.ready || !state.soundOn) return;
    const outdoor = state.view === 'balcony';
    this.playCustomSfx('audio/sfx/wolf_howl.mp3', outdoor ? 0.62 : 0.26, 0.04);
  }

  isVoicePlaying() {
    if (this.activeVoiceSrc) return true;
    if (this.activeVoiceEl && !this.activeVoiceEl.paused && !this.activeVoiceEl.ended) return true;
    return false;
  }

  stopRadioVoice() {
    if (this.activeVoiceSrc) {
      try { this.activeVoiceSrc.stop(); } catch (e) {}
      try { this.activeVoiceSrc.disconnect(); } catch (e) {}
      this.activeVoiceSrc = null;
    }
    if (this.activeVoiceEl) {
      try { this.activeVoiceEl.pause(); } catch (e) {}
      this.activeVoiceEl.onended = null;
      this.activeVoiceEl = null;
    }
    if (this.activeVoiceFxNodes && this.activeVoiceFxNodes.length > 0) {
      for (const n of this.activeVoiceFxNodes) {
        try { if (typeof n.stop === 'function') n.stop(); } catch (e) {}
        try { if (typeof n.disconnect === 'function') n.disconnect(); } catch (e) {}
      }
      this.activeVoiceFxNodes = [];
    }
  }

  startVoiceAtmosphere(stationId, voiceSrc) {
    if (!this.ctx || !this.voiceGain || !this.voiceBus) return;
    const now = this.ctx.currentTime;
    const fx = [];

    if (stationId === 'plane') {
      // Кабина Ан-2: узкий авиа-диапазон + рокот винта и жужжание бортовой техники
      this.voiceBus.frequency.setValueAtTime(1520, now);
      this.voiceBus.Q.setValueAtTime(2.0, now);

      const propOsc = this.ctx.createOscillator();
      propOsc.type = 'sawtooth';
      propOsc.frequency.value = 68;
      const propFlt = this.ctx.createBiquadFilter();
      propFlt.type = 'lowpass';
      propFlt.frequency.value = 210;
      const propGain = this.ctx.createGain();
      propGain.gain.value = 0.068;
      propOsc.connect(propFlt);
      propFlt.connect(propGain);
      propGain.connect(this.voiceGain);
      propOsc.start();
      fx.push(propOsc, propFlt, propGain);

      const avioOsc = this.ctx.createOscillator();
      avioOsc.type = 'triangle';
      avioOsc.frequency.value = 400; // характерный 400 Hz бортовой фон
      const avioGain = this.ctx.createGain();
      avioGain.gain.value = 0.014;
      avioOsc.connect(avioGain);
      avioGain.connect(this.voiceGain);
      avioOsc.start();
      fx.push(avioOsc, avioGain);
    } else if (stationId === 'tourist') {
      // Портативная рация в лесу: морозный ветер и шелест хвои
      this.voiceBus.frequency.setValueAtTime(1380, now);
      this.voiceBus.Q.setValueAtTime(1.85, now);

      if (this.pinkBuf) {
        const forestWind = this.ctx.createBufferSource();
        forestWind.buffer = this.pinkBuf;
        forestWind.loop = true;
        const windFlt = this.ctx.createBiquadFilter();
        windFlt.type = 'bandpass';
        windFlt.frequency.value = 410;
        windFlt.Q.value = 1.1;
        const windGain = this.ctx.createGain();
        windGain.gain.value = 0.14;
        forestWind.connect(windFlt);
        windFlt.connect(windGain);
        windGain.connect(this.voiceGain);
        forestWind.start();
        fx.push(forestWind, windFlt, windGain);
      }
      if (this.whiteBuf) {
        const needleRustle = this.ctx.createBufferSource();
        needleRustle.buffer = this.whiteBuf;
        needleRustle.loop = true;
        const rustleFlt = this.ctx.createBiquadFilter();
        rustleFlt.type = 'bandpass';
        rustleFlt.frequency.value = 1750;
        rustleFlt.Q.value = 0.9;
        const rustleGain = this.ctx.createGain();
        rustleGain.gain.value = 0.028;
        needleRustle.connect(rustleFlt);
        rustleFlt.connect(rustleGain);
        rustleGain.connect(this.voiceGain);
        needleRustle.start();
        fx.push(needleRustle, rustleFlt, rustleGain);
      }
    } else if (stationId === 'numbers') {
      // Номерная станция 99.3: глухой КВ-резонанс, трансформаторный гул и лёгкое эхо
      this.voiceBus.frequency.setValueAtTime(860, now);
      this.voiceBus.Q.setValueAtTime(2.6, now);

      const humOsc = this.ctx.createOscillator();
      humOsc.type = 'sine';
      humOsc.frequency.value = 110;
      const humGain = this.ctx.createGain();
      humGain.gain.value = 0.032;
      humOsc.connect(humGain);
      humGain.connect(this.voiceGain);
      humOsc.start();
      fx.push(humOsc, humGain);

      if (voiceSrc) {
        const delay = this.ctx.createDelay(0.5);
        delay.delayTime.value = 0.17;
        const fb = this.ctx.createGain();
        fb.gain.value = 0.28;
        const wet = this.ctx.createGain();
        wet.gain.value = 0.32;
        voiceSrc.connect(delay);
        delay.connect(fb);
        fb.connect(delay);
        delay.connect(wet);
        wet.connect(this.voiceBus);
        fx.push(delay, fb, wet);
      }
    } else if (stationId === 'mikhalych') {
      // Вышка № 7: тёплая ламповая рация с мягким сетевым фоном
      this.voiceBus.frequency.setValueAtTime(1040, now);
      this.voiceBus.Q.setValueAtTime(1.25, now);

      const tubeHum = this.ctx.createOscillator();
      tubeHum.type = 'sine';
      tubeHum.frequency.value = 50;
      const tubeGain = this.ctx.createGain();
      tubeGain.gain.value = 0.024;
      tubeHum.connect(tubeGain);
      tubeGain.connect(this.voiceGain);
      tubeHum.start();
      fx.push(tubeHum, tubeGain);
    } else {
      // Лесхоз-Метео и прочие: чистый диспетчерский тракт + короткий сигнальный тон
      this.voiceBus.frequency.setValueAtTime(1160, now);
      this.voiceBus.Q.setValueAtTime(0.9, now);
      if (stationId === 'weather') {
        this.playBeep(1020, 0.06, 0.03 * (state.radioVolume || 0.7), 'sine');
      }
    }

    this.activeVoiceFxNodes = fx;
  }

  playRadioVoice(url, stationId = 'default') {
    if (!this.ready || !state.soundOn || !url || !this.voiceBus) return;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const playHtmlFallback = () => {
      if (!this.ready || !state.soundOn || !state.radioPower) return;
      this.stopRadioVoice();
      this.playBeep(1350, 0.016, 0.025 * (state.radioVolume || 0.7), 'triangle');
      const el = new Audio(url);
      el.volume = Math.max(0, Math.min(1, (userSettings.volume || 0.7) * (state.radioVolume || 0.7)));
      this.startVoiceAtmosphere(stationId, null);
      el.onended = () => {
        if (this.activeVoiceEl === el) this.stopRadioVoice();
      };
      this.activeVoiceEl = el;
      el.play().catch(() => {
        if (this.activeVoiceEl === el) this.stopRadioVoice();
      });
    };

    const startVoice = (buf) => {
      if (!this.ready || !state.soundOn || !state.radioPower) return;
      this.stopRadioVoice();
      // Короткий щелчок тангенты (PTT)
      this.playBeep(1350, 0.016, 0.025 * (state.radioVolume || 0.7), 'triangle');
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.connect(this.voiceBus);
      this.startVoiceAtmosphere(stationId, src);
      src.onended = () => {
        if (this.activeVoiceSrc === src) {
          this.stopRadioVoice();
        }
      };
      this.activeVoiceSrc = src;
      src.start();
    };

    if (window.location && window.location.protocol === 'file:') {
      playHtmlFallback();
      return;
    }

    const cached = this.voiceCache[url];
    if (cached instanceof AudioBuffer) {
      startVoice(cached);
      return;
    }
    if (cached === 'loading') return;
    this.voiceCache[url] = 'loading';
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then((ab) => this.ctx.decodeAudioData(ab))
      .then((buf) => {
        this.voiceCache[url] = buf;
        startVoice(buf);
      })
      .catch(() => {
        delete this.voiceCache[url];
        playHtmlFallback();
      });
  }

  stopShiftAudio() {
    this.stopRadioVoice();
    if (this.customLoops) {
      for (const item of Object.values(this.customLoops)) {
        if (item && item.el) {
          item.el.volume = 0;
          try { item.el.pause(); } catch (e) {}
        }
      }
    }
    if (!this.ready || !this.ctx) return;
    const now = this.ctx.currentTime;
    const buses = [
      this.windGain, this.stoveGain, this.staticGain, this.hetGain,
      this.microGain, this.kettleGain, this.musicGain, this.rainGain,
      this.planeGain, this.voiceGain
    ];
    for (const g of buses) {
      if (g) {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(0, now);
      }
    }
  }

  suspend() {
    if (this.activeVoiceEl && !this.activeVoiceEl.paused) {
      this._voiceElPausedBySuspend = true;
      try { this.activeVoiceEl.pause(); } catch (e) {}
    }
    if (this.customLoops) {
      for (const item of Object.values(this.customLoops)) {
        if (item && item.el && !item.el.paused) {
          item._pausedBySuspend = true;
          try { item.el.pause(); } catch (e) {}
        }
      }
    }
    if (this.ready && this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resume() {
    if (!state.soundOn || document.hidden) return;
    if (this.ready && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (state.started && !state.paused) {
      if (this._voiceElPausedBySuspend && this.activeVoiceEl) {
        this._voiceElPausedBySuspend = false;
        this.activeVoiceEl.play().catch(() => {});
      }
      if (this.customLoops) {
        for (const item of Object.values(this.customLoops)) {
          if (item && item.el && item._pausedBySuspend) {
            item._pausedBySuspend = false;
            item.el.play().catch(() => {});
          }
        }
      }
    }
  }
}

const audio = new TaigaAudio();

document.addEventListener('visibilitychange', () => {
  if (document.hidden) audio.suspend();
  else audio.resume();
});

