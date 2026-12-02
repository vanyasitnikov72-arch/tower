let lastRenderTime = 0;
let lastHeatStr = '';
let lastHeatColor = '';
let lastCozyStr = '';
let lastClockStr = '';
let lastAmbientHintStr = '';
let lastHudTasksKey = '';
let lastAmbFreq = '';
let lastAmbText = '';
let lastCuSpeaker = '';
let lastCuText = '';
const ambientHintEl = document.getElementById('ambientHint') || document.querySelector('.ambient-hint');

function updateBroadcast(dt, sig) {
  const fStr = state.radioFine ? state.freq.toFixed(2) : state.freq.toFixed(1);
  const nextAmbFreq = state.radioPower ? `РАДИО ${fStr} MHz` : 'РАДИО ВЫКЛ';
  if (nextAmbFreq !== lastAmbFreq) {
    lastAmbFreq = nextAmbFreq;
    ambFreq.textContent = nextAmbFreq;
  }

  if (!state.radioPower) {
    const spk = '[ ПРИЁМНИК ВЫКЛЮЧЕН ]';
    const txt = 'Щёлкните тумблер «СЕТЬ», чтобы включить «Тайгу-М».';
    const amb = 'Приёмник выключен.';
    if (spk !== lastCuSpeaker) { lastCuSpeaker = spk; cuSpeaker.textContent = spk; }
    if (txt !== lastCuText) { lastCuText = txt; cuText.textContent = txt; }
    if (amb !== lastAmbText) { lastAmbText = amb; ambText.textContent = amb; }
    state.lastVoiceLineKey = null;
    return;
  }

  const radioHint = 'Приёмник «Тайга-М»: крутите «НАСТРОЙКА», жмите ◀/▶ или «ПЕРЕДАЧА».';

  if (!sig.station) {
    let spk = `[ ${fStr} МГц · ПОИСК СИГНАЛА ]`;
    let tStr = '...ш-ш-ш... крутите ручку «НАСТРОЙКА» или колёсико мыши...';
    if (sig.lockedHint) {
      spk = `[ ${fStr} МГц · ${sig.lockedHint.title} ]`;
      tStr = sig.lockedHint.text;
    }
    const nextAmb = state.closeup === 'radio' ? radioHint : tStr;
    if (spk !== lastCuSpeaker) { lastCuSpeaker = spk; cuSpeaker.textContent = spk; }
    if (tStr !== lastCuText) { lastCuText = tStr; cuText.textContent = tStr; }
    if (nextAmb !== lastAmbText) { lastAmbText = nextAmb; ambText.textContent = nextAmb; }
    state.activeStationId = null;
    state.lastVoiceLineKey = null;
    return;
  }

  const st = sig.station;
  const spk = sig.quality > 0.5 ? `[ ${fStr} МГц · ${st.shortName} ]` : `[ ${fStr} МГц · СЛАБЫЙ СИГНАЛ ]`;
  if (spk !== lastCuSpeaker) { lastCuSpeaker = spk; cuSpeaker.textContent = spk; }

  if (sig.quality > 0.72 && !state.discoveredFreqs.has(st.id)) {
    state.discoveredFreqs.add(st.id);
    addJournalEntry(st.freq.toFixed(1), st.shortName, st.name);
    if (st.id === 'tourist' && state.directorStage >= 1) {
      revealTask('sos', 'СИГНАЛ SOS НА 91.4 MHz', 'Найдите заблудившегося туриста на карте и отправьте наводку.');
    } else if (st.id === 'numbers' && state.directorStage >= 3) {
      const aCode = NIGHT_CONFIGS[Math.min(5, state.night)].anomalyCode || '031';
      revealTask('anomaly', 'ПЕЛЕНГ АНОМАЛИИ 99.3 MHz', `Код ${aCode} услышан! Найдите ${aCode} в таблице Журнала или на Доске и отметьте квадрат на Карте.`);
    } else if (st.id === 'covert') {
      if (!state.n5CovertHeard) {
        state.n5CovertHeard = true;
        addJournalEntry('97.2', 'ПЕРЕХВАТ: ВЫШКА № 7', 'Михалыч отправил группу ликвидации к Посту № 11! Срочно передайте тревогу на 95.8 MHz!');
        showEventAlert('ПЕРЕХВАТ НА 97.2 MHz!', 'Михалыч передаёт координаты вашей вышки группе ликвидации! Срочно переключитесь на 95.8 MHz (Лесхоз) и нажмите ПЕРЕДАЧА, чтобы поднять тревогу!', 'ОПАСНОСТЬ · ЗАКРЫТЫЙ КАНАЛ');
      }
    } else {
      showToast(`Поймана частота ${st.freq.toFixed(1)} MHz`);
    }
  }
  if (st.id === 'covert' && sig.quality > 0.55 && !state.n5CovertHeard) {
    state.n5CovertHeard = true;
    addJournalEntry('97.2', 'ПЕРЕХВАТ: ВЫШКА № 7', 'Михалыч отправил группу ликвидации к Посту № 11! Срочно передайте тревогу на 95.8 MHz!');
    showEventAlert('ПЕРЕХВАТ НА 97.2 MHz!', 'Михалыч передаёт координаты вашей вышки группе ликвидации! Срочно переключитесь на 95.8 MHz (Лесхоз) и нажмите ПЕРЕДАЧА, чтобы поднять тревогу!', 'ОПАСНОСТЬ · ЗАКРЫТЫЙ КАНАЛ');
  }

  if (state.activeStationId !== st.id) {
    state.activeStationId = st.id;
    state.activeLineIndex = (state.stationLineMap && state.stationLineMap[st.id]) || 0;
    state.lineTimer = 0;
    state.revealChars = 0;
    state.lastVoiceLineKey = null;
  }

  let rawLine = '';
  if (st.type === 'free') {
    state.lineTimer += dt;
    if (state.lineTimer > 7.0) {
      state.lineTimer = 0;
      state.freeNoteIndex = (state.freeNoteIndex + 1) % state.freeNotes.length;
      state.revealChars = 0;
    }
    const note = state.freeNotes[state.freeNoteIndex % state.freeNotes.length];
    rawLine = `[${note.author}]: «${note.text}»`;
  } else if (st.id === 'tourist' && state.touristRescued) {
    rawLine = getStationLines(st)[0];
  } else if (st.id === 'plane' && state.plane.served) {
    rawLine = getStationLines(st)[0];
  } else if (st.id === 'mikhalych' && state.repliedMikhalych && !state.stationLoops['mikhalych_replied']) {
    rawLine = st.replyText;
    state.lineTimer += dt;
    if (state.lineTimer > 7.5) {
      if (st.replyText && typeof st.replyText === 'object' && st.replyText.audio) {
        if (!state.playedVoiceUrls) state.playedVoiceUrls = new Set();
        state.playedVoiceUrls.add(st.replyText.audio);
      }
      state.lineTimer = 0;
      state.stationLoops['mikhalych_replied'] = 1;
      state.stationLoops['mikhalych'] = 1;
      state.revealChars = 0;
    }
  } else {
    const lines = getStationLines(st);
    const staticEnd = {
      mikhalych: '«Михалыч (88.6 MHz): я на связи, одиннадцатый. Следи за задачами в углу экрана.»',
      tourist: '«91.4 MHz: ориентиры переданы. Откройте Карту, выберите квадрат и нажмите ПЕРЕДАТЬ.»',
      weather: '«Лесхоз-Метео (95.8 MHz): сводка передана. Замеры с балкона заносятся в метеожурнал.»',
      numbers: '«99.3 MHz: ...код передан... Сверьте 3 цифры с таблицей в Журнале и отметьте на Карте.»',
      plane: '«Борт Тайга-04 (101.8 MHz): запишите метео на балконе и нажмите ПЕРЕДАЧА.»'
    };
    if (state.stationLoops[st.id] >= 1) {
      rawLine = staticEnd[st.id] || (st.reminderLines && st.reminderLines[0]) || '';
    } else {
      const curRaw = lines[state.activeLineIndex % lines.length];
      const curText = (curRaw && typeof curRaw === 'object') ? (curRaw.text || '') : String(curRaw || '');
      const hasAudio = !!(curRaw && typeof curRaw === 'object' && curRaw.audio);
      const voiceBusy = hasAudio && typeof audio.isVoicePlaying === 'function' && audio.isVoicePlaying();
      const lineDuration = hasAudio
        ? Math.max(3.6, curText.length / 22 + 0.6)
        : Math.max(4.4, curText.length / 18 + 1.0);
      state.lineTimer += dt;
      if (!voiceBusy && state.lineTimer > lineDuration) {
        if (hasAudio && curRaw.audio) {
          if (!state.playedVoiceUrls) state.playedVoiceUrls = new Set();
          state.playedVoiceUrls.add(curRaw.audio);
        }
        state.lineTimer = 0;
        if (state.activeLineIndex + 1 >= lines.length) {
          state.stationLoops[st.id] = (state.stationLoops[st.id] || 0) + 1;
          state.activeLineIndex = 0;
        } else {
          state.activeLineIndex = state.activeLineIndex + 1;
        }
        if (!state.stationLineMap) state.stationLineMap = {};
        state.stationLineMap[st.id] = state.activeLineIndex;
        state.revealChars = 0;
      }
      rawLine = state.stationLoops[st.id] >= 1
        ? (staticEnd[st.id] || '')
        : lines[state.activeLineIndex % lines.length];
    }
  }

  const isObjLine = rawLine && typeof rawLine === 'object';
  const fullLine = isObjLine ? (rawLine.text || '') : String(rawLine || '');
  const lineAudio = isObjLine ? (rawLine.audio || null) : null;
  const lineKey = `${st.id}:${state.activeLineIndex}:${lineAudio || ''}`;
  if (lineAudio && audio.ready && state.lastVoiceLineKey !== lineKey) {
    state.lastVoiceLineKey = lineKey;
    if (!state.playedVoiceUrls) state.playedVoiceUrls = new Set();
    if (!state.playedVoiceUrls.has(lineAudio)) {
      audio.playRadioVoice(lineAudio, st.id);
    }
  } else if (!lineAudio) {
    state.lastVoiceLineKey = lineKey;
  }

  state.revealChars = Math.min(fullLine.length, state.revealChars + dt * 40);
  const rendered = garble(fullLine.slice(0, Math.floor(state.revealChars)), sig.quality);
  const nextAmb = state.closeup === 'radio' ? radioHint : rendered;
  if (rendered !== lastCuText) { lastCuText = rendered; cuText.textContent = rendered; }
  if (nextAmb !== lastAmbText) { lastAmbText = nextAmb; ambText.textContent = nextAmb; }
}

const NEXT_WEATHER_MAP = {
  clear: ['overcast', 'fog'],
  overcast: ['clear', 'snow', 'fog'],
  fog: ['overcast', 'clear'],
  snow: ['overcast', 'blizzard'],
  blizzard: ['snow', 'overcast']
};

function applyWeather(key) {
  const cfg = WEATHER_TYPES[key];
  if (!cfg) return null;
  state.weather = key;
  state.weatherTemp = cfg.tempBase;
  state.weatherWind = cfg.windBase;
  state.weatherPressure = cfg.pressBase;
  state.weatherTimer = 190;
  state.weatherLoggedCurrent = false;
  return cfg;
}

function startNight(nightNum) {
  const n = Math.max(1, Math.min(5, nightNum));
  const cfg = NIGHT_CONFIGS[n];
  state.night = n;
  state.paused = false;
  state.startTime = Date.now();
  state.shiftElapsedSec = 0;
  state.lampMode = userSettings.defaultLamp;
  const btnLamp = document.getElementById('btnLamp');
  if (btnLamp) btnLamp.textContent = ['СВЕТ: ВЫКЛ', 'СВЕТ: ПРИГЛУШ.', 'СВЕТ: ЯРКО'][state.lampMode];
  state.stationLoops = {};
  state.nightEnded = false;
  state.heat = 82;
  state.cozy = 74;
  state.teaLevel = 100;
  state.pinnedCell = null;
  state.touristRescued = false;
  state.rescuePending = false;
  state.rescueTimer = 0;
  state.anomalyFound = false;
  state.birdFed = false;
  state.midnightStoryPlayed = false;
  state.weatherLoggedCurrent = false;
  state.flare.active = false;
  state.plane.active = false;
  state.plane.served = false;
  state.smoke.active = false;
  state.sensorsIced = n === 4;
  state.candleOut = n === 4;
  state.radioTubeLoose = n === 4;
  if (n === 3) state.heat = 58;
  state.stoveDraft = 'open';
  state.journalEntries = [];
  state.discoveredFreqs = new Set();
  state.mealsEaten = 0;
  state.meteoReports = 0;
  state.logsThrown = 0;
  state.teaDrunk = 0;
  state.notesSent = 0;
  state.flaresReported = 0;
  state.smokesReported = 0;
  state.planesServed = 0;
  state.plateReady = false;
  state.microOpen = false;
  state.microRunning = false;
  state.microHasBowl = false;
  state.microCooked = false;
  state.microTimer = 0;
  state.holdingFood = false;
  state.holdingMatch = false;
  state.hasSweetTea = false;
  state.hasCrumbs = false;
  state.repliedMikhalych = false;
  state.noteSentThisShift = false;
  state.shiftSigned = false;
  state.dawnProgress = 0;
  state.shiftReadyNotified = false;
  state.tasksRevealed = { sos: false, anomaly: false, taigaEvent: false };
  state.directorStage = 0;
  state.directorCooldown = 0;
  state.activeLineIndex = 0;
  state.stationLineMap = {};
  state.lineTimer = 0;
  state.revealChars = 0;
  state.lastVoiceLineKey = null;
  state.playedVoiceUrls = new Set();

  applyWeather(cfg.startWeather);
  campaignSave.currentNight = n;
  saveCampaign();

  const titleEl = document.querySelector('.game-title');
  if (titleEl) titleEl.textContent = `ВЫШКА 11 · НОЧЬ ${n}`;
  document.title = `Вышка 11 · ${cfg.title}`;
  showToast(cfg.intro);
  updateAdminStatus();
}


const menuBgCanvas = document.getElementById('menuBgCanvas');
const mctx = menuBgCanvas ? menuBgCanvas.getContext('2d') : null;
if (mctx) mctx.imageSmoothingEnabled = false;

const menuStaticLayer = document.createElement('canvas');
menuStaticLayer.width = W;
menuStaticLayer.height = H;
const msctx = menuStaticLayer.getContext('2d');
msctx.imageSmoothingEnabled = false;

const menuSnow = Array.from({ length: 75 }, () => ({
  x: Math.random() * W,
  y: Math.random() * H,
  speed: 14 + Math.random() * 20,
  drift: -6 - Math.random() * 8,
  size: Math.random() > 0.78 ? 2 : 1
}));

function bakeMenuStaticLayer() {
  // Глубокое ночное небо (плавный градиент из 10 полос)
  const skyBands = [
    [0, 26, '#030610'],
    [26, 28, '#040917'],
    [54, 28, '#060c1f'],
    [82, 28, '#081129'],
    [110, 28, '#0b1634'],
    [138, 28, '#0e1b3e'],
    [166, 28, '#112147'],
    [194, 28, '#152752'],
    [222, 24, '#182c59']
  ];
  for (const [sy, sh, col] of skyBands) {
    msctx.fillStyle = col;
    msctx.fillRect(0, sy, W, sh);
  }

  // Млечный путь в верхней части неба
  for (let i = 0; i < 140; i++) {
    let h = ((i * 2654435761) >>> 0);
    h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
    const u = (h & 0xffff) / 65536;
    const v = ((h >>> 16) & 0xffff) / 65536;
    const px = Math.round(180 + 440 * u + (v - 0.5) * 26);
    const py = Math.round(14 + 125 * u + (v - 0.5) * 32);
    msctx.fillStyle = (i % 4 === 0) ? 'rgba(195, 218, 255, 0.16)' : 'rgba(170, 198, 245, 0.09)';
    msctx.fillRect(px, py, 1, 1);
  }

  // Непрозрачный тёмный фон земли ниже горизонта (чтобы снег не оставлял следов)
  msctx.fillStyle = '#040814';
  msctx.fillRect(0, 240, W, H - 240);

  // 1-й (дальний) горный хребет с лунными снежными гребнями
  for (let x = 0; x < W; x += 2) {
    const ry = 192 - Math.floor(Math.sin(x * 0.011 + 0.4) * 24 + Math.cos(x * 0.027) * 12 + Math.sin(x * 0.055) * 4);
    msctx.fillStyle = '#0c162e';
    msctx.fillRect(x, ry, 2, 260 - ry);
    msctx.fillStyle = '#233a69';
    msctx.fillRect(x, ry, 2, 2);
    if ((x % 6) === 0) {
      msctx.fillStyle = '#152547';
      msctx.fillRect(x, ry + 2, 2, 5);
    }
  }

  // Силуэт дальней Вышки № 7 на хребте (x = 282) — точно привязан к высоте хребта
  const dtx = 282;
  const ridgeY = 192 - Math.floor(Math.sin(dtx * 0.011 + 0.4) * 24 + Math.cos(dtx * 0.027) * 12 + Math.sin(dtx * 0.055) * 4);
  const dty = ridgeY - 17;
  msctx.fillStyle = '#091124';
  msctx.fillRect(dtx - 2, dty + 5, 5, 14);
  msctx.fillRect(dtx - 3, dty + 3, 7, 2);
  msctx.fillRect(dtx - 4, dty + 2, 9, 1);
  msctx.fillRect(dtx, dty - 2, 1, 5);

  // 2-й (средний) хребет
  for (let x = 0; x < W; x += 2) {
    const ry = 214 - Math.floor(Math.sin(x * 0.015 + 2.1) * 16 + Math.cos(x * 0.036 + 0.7) * 7);
    msctx.fillStyle = '#091124';
    msctx.fillRect(x, ry, 2, 265 - ry);
    msctx.fillStyle = '#192b52';
    msctx.fillRect(x, ry, 2, 2);
  }

  // Дальний хвойный лес в долине
  for (let x = -4; x < W; x += 11) {
    const h = 24 + ((x * 29) % 22);
    drawPine(x, 256 + ((x * 7) % 10), h, '#0a162b', 0, 0.34, (x / 11) % 2, msctx);
  }

  // Скалисто-снежный утёс-основание для Вышки № 11 (справа: tx = 468)
  const tx = 468;
  for (let hx = tx - 92; hx < W; hx++) {
    const dx = Math.abs(hx - tx);
    const noise = Math.round(Math.sin(hx * 0.14) * 2 + Math.cos(hx * 0.07) * 2);
    const hy = dx <= 34
      ? 236 + Math.round(dx * 0.06)
      : Math.round(238 + Math.pow((dx - 34) / 56, 1.25) * 34 + noise);
    msctx.fillStyle = '#081020';
    msctx.fillRect(hx, hy, 1, H - hy);
    // Снежный наст на вершине холма
    msctx.fillStyle = dx < 45 ? '#314e82' : '#243b66';
    msctx.fillRect(hx, hy, 1, 3);
    msctx.fillStyle = '#162647';
    msctx.fillRect(hx, hy + 3, 1, 4);
  }
  // Тёплый отблеск от вышки на снегу под опорами
  addEllipticalLight(msctx, tx, 238, 42, 10, [
    [0, 'rgba(255, 178, 84, 0.24)'],
    [0.6, 'rgba(235, 142, 52, 0.09)'],
    [1, 'rgba(235, 142, 52, 0)']
  ]);

  // Средний и ближний таёжный лес (плотные многослойные ели)
  for (let x = 0; x < W; x += 14) {
    const h = 36 + ((x * 23) % 28);
    drawPine(x, 290 + ((x * 11) % 14), h, '#071222', 0, 0.32, (x / 14) % 2, msctx);
  }
  for (let x = -6; x < W; x += 18) {
    // Оставляем просвет прямо перед опорами вышки
    if (x > tx - 38 && x < tx + 38) continue;
    const h = 48 + ((x * 19) % 34);
    drawPine(x, 326 + ((x * 13) % 12), h, '#050d1a', 0, 0.28, (x / 18) % 2, msctx);
  }
  // Крупные переднеплановые ели по краям
  drawPine(596, 360, 104, '#030812', 0, 0.22, 0, msctx);
  drawPine(624, 360, 122, '#02060e', 0, 0.18, 1, msctx);
  drawPine(556, 360, 74, '#040a16', 0, 0.24, 1, msctx);
  drawPine(346, 360, 56, '#040a16', 0, 0.25, 0, msctx);
  for (let x = -8; x < 310; x += 24) {
    const h = 62 + ((x * 17) % 36);
    drawPine(x, 360, h, '#030812', 0, 0.22, (x / 24) % 2, msctx);
  }
}
bakeMenuStaticLayer();

function renderMainMenuBg(t, dt) {
  if (!mctx) return;
  mctx.fillStyle = '#040814';
  mctx.fillRect(0, 0, W, H);
  mctx.drawImage(menuStaticLayer, 0, 0);

  // Мерцающие звёзды
  for (const s of stars) {
    const tw = Math.sin(t * 2.0 + s.phase);
    mctx.fillStyle = tw > 0.25 ? (s.bright ? '#eaf2ff' : '#9cb4e8') : '#384870';
    mctx.fillRect((s.x * 1.2) % W, (s.y * 1.4) % 175, 1, 1);
  }

  // Детализированная пиксельная луна с кратерами и ореолом
  drawPixelMoon(345, 56, 10, mctx);

  // Многослойное северное сияние
  drawAurora(175, W - 12, 46, t, 0.92, mctx);

  // Медленно плывущие ночные облака, подсвеченные луной
  const c1x = ((260 + t * 2.4) % (W + 140)) - 70;
  const c2x = ((490 + t * 1.7) % (W + 140)) - 70;
  drawCloud(c1x, 78, 86, 18, 0.45, true, mctx);
  drawCloud(c2x, 54, 72, 15, 0.36, true, mctx);

  // Маячок дальней Вышки № 7 на хребте
  const dtxBeaconY = (192 - Math.floor(Math.sin(282 * 0.011 + 0.4) * 24 + Math.cos(282 * 0.027) * 12 + Math.sin(282 * 0.055) * 4)) - 20;
  if (Math.sin(t * 1.7 + 1.1) > 0.45) {
    mctx.fillStyle = 'rgba(255, 62, 50, 0.36)';
    mctx.fillRect(280, dtxBeaconY - 2, 5, 5);
    mctx.fillStyle = '#ff4c40';
    mctx.fillRect(282, dtxBeaconY, 1, 1);
  }

  // Волнистый таёжный туман в низинах
  drawWavyMist(218, 4, 14, 0.22, t, 0.22, 0, W, '36, 56, 92', mctx);
  drawWavyMist(250, 3, 12, 0.16, t, -0.14, 0, W, '28, 44, 74', mctx);

  // ВЫШКА № 11 (справа: tx = 468) — детализированная конструкция
  const tx = 468;

  // 1. Опоры, горизонтальные площадки, крестовые раскосы и зигзагообразная лестница
  mctx.fillStyle = '#090e1a';
  for (let ly = 158; ly < 238; ly++) {
    const progress = ly - 158; // 0..80
    const spread = Math.floor(progress * 0.30);
    const lx = tx - 16 - spread;
    const rx = tx + 16 + spread;
    // Внешние мощные опоры
    mctx.fillRect(lx, ly, 3, 1);
    mctx.fillRect(rx - 1, ly, 3, 1);
    // Внутренние продольные стойки
    const ilx = tx - 6 - Math.floor(progress * 0.10);
    const irx = tx + 6 + Math.floor(progress * 0.10);
    mctx.fillStyle = '#0d1424';
    mctx.fillRect(ilx, ly, 1, 1);
    mctx.fillRect(irx, ly, 1, 1);
    mctx.fillStyle = '#090e1a';

    // Горизонтальные ярусы каждые 20px
    if (progress % 20 === 0) {
      mctx.fillRect(lx, ly, rx - lx + 2, 2);
      // Полоска снега на перекладине
      mctx.fillStyle = '#486694';
      mctx.fillRect(lx + 1, ly - 1, rx - lx, 1);
      mctx.fillStyle = '#090e1a';
    }

    // Диагональные раскосы внутри яруса
    const segY = progress % 20;
    const w = rx - lx;
    mctx.fillRect(lx + Math.round((segY / 19) * w), ly, 1, 1);
    mctx.fillRect(rx - Math.round((segY / 19) * w), ly, 1, 1);

    // Зигзагообразная лестница (марш туда-сюда между ярусами)
    const tier = Math.floor(progress / 20);
    const frac = segY / 19;
    const stairX = (tier % 2 === 0)
      ? Math.round(lx + 4 + frac * (w - 10))
      : Math.round(rx - 6 - frac * (w - 10));
    mctx.fillStyle = '#182238';
    mctx.fillRect(stairX, ly, 3, 1);
    mctx.fillStyle = '#090e1a';
  }

  // Тёплый фонарь под настилом балкона (освещает верхний пролёт лестницы)
  addRadialLight(mctx, tx - 24, 161, 1, 22, [
    [0, 'rgba(255, 200, 110, 0.42)'],
    [0.5, 'rgba(245, 155, 65, 0.14)'],
    [1, 'rgba(245, 155, 65, 0)']
  ]);
  mctx.fillStyle = '#ffd584';
  mctx.fillRect(tx - 25, 160, 2, 2);

  // 2. Балконный настил и перила со снегом и сосульками
  mctx.fillStyle = '#141a29';
  mctx.fillRect(tx - 32, 150, 64, 8);
  mctx.fillStyle = '#1d263b';
  mctx.fillRect(tx - 32, 150, 64, 2);
  // Подкосы под балконом
  for (let i = 0; i < 6; i++) {
    mctx.fillStyle = '#0b101d';
    mctx.fillRect(tx - 28 + i, 158 + i, 2, 1);
    mctx.fillRect(tx + 26 - i, 158 + i, 2, 1);
  }
  // Перила
  mctx.fillStyle = '#0b0e18';
  mctx.fillRect(tx - 34, 141, 68, 2);
  for (let px = tx - 32; px <= tx + 30; px += 8) {
    mctx.fillRect(px, 141, 2, 9);
  }
  // Снег на перилах и мелкие сосульки
  mctx.fillStyle = '#b9d1ed';
  mctx.fillRect(tx - 34, 140, 68, 1);
  for (let ix = tx - 30; ix <= tx + 28; ix += 11) {
    mctx.fillStyle = '#92b3db';
    mctx.fillRect(ix, 158, 1, 2 + (ix % 2));
  }

  // 3. Кабина поста № 11 (обшивка, крыша со снегом, труба, антенна)
  mctx.fillStyle = '#131826';
  mctx.fillRect(tx - 23, 116, 46, 34);
  mctx.fillStyle = '#1b2236';
  for (let cy = 118; cy < 150; cy += 4) {
    mctx.fillRect(tx - 23, cy, 46, 1);
  }

  // Двускатная/пологая крыша с глубоким сугробом
  mctx.fillStyle = '#0b0f18';
  mctx.fillRect(tx - 29, 110, 58, 7);
  mctx.fillRect(tx - 25, 106, 50, 4);
  mctx.fillStyle = '#c8dff8';
  mctx.fillRect(tx - 29, 108, 58, 3);
  mctx.fillRect(tx - 24, 104, 48, 3);
  mctx.fillStyle = '#e2efff';
  mctx.fillRect(tx - 22, 103, 44, 1);

  // Печная труба с искрой/дымком
  mctx.fillStyle = '#101521';
  mctx.fillRect(tx - 16, 94, 5, 12);
  mctx.fillStyle = '#1e273d';
  mctx.fillRect(tx - 17, 93, 7, 2);
  for (let i = 0; i < 6; i++) {
    const phase = (t * 0.9 + i * 0.45) % 3;
    const smY = Math.round(90 - phase * 11);
    const smX = Math.round(tx - 15 - phase * 4.5 + Math.sin(t * 2.1 + i) * 2.5);
    const smSize = 3 + Math.round(phase * 1.6);
    const alpha = Math.max(0, 0.28 - phase * 0.085);
    mctx.fillStyle = `rgba(185, 206, 235, ${alpha.toFixed(2)})`;
    mctx.fillRect(smX, smY, smSize, Math.max(2, smSize - 1));
  }

  // Радиомачта с растяжками и мигающим красным маяком
  mctx.fillStyle = '#0f1421';
  mctx.fillRect(tx + 14, 88, 2, 18);
  mctx.fillRect(tx + 10, 94, 10, 1); // перекладина антенны
  // Тонкие растяжки мачты
  mctx.fillStyle = 'rgba(130, 160, 210, 0.24)';
  for (let k = 0; k < 12; k++) {
    mctx.fillRect(tx + 14 - k, 91 + k, 1, 1);
    mctx.fillRect(tx + 16 + Math.floor(k * 0.7), 91 + k, 1, 1);
  }
  if (Math.sin(t * 2.4) > 0.15) {
    addRadialLight(mctx, tx + 15, 87, 1, 11, [
      [0, 'rgba(255, 62, 52, 0.65)'],
      [0.5, 'rgba(255, 50, 42, 0.22)'],
      [1, 'rgba(255, 50, 42, 0)']
    ]);
    mctx.fillStyle = '#ff5449';
    mctx.fillRect(tx + 14, 86, 2, 2);
  } else {
    mctx.fillStyle = '#5c1f1c';
    mctx.fillRect(tx + 14, 86, 2, 2);
  }

  // 4. Тёплый янтарный свет из панорамных окон кабины
  const flicker = 0.94 + Math.sin(t * 7.3) * 0.03 + Math.cos(t * 11.1) * 0.03;
  addRadialLight(mctx, tx, 132, 6, 68, [
    [0, `rgba(255, 195, 98, ${(0.44 * flicker).toFixed(3)})`],
    [0.45, `rgba(245, 152, 56, ${(0.18 * flicker).toFixed(3)})`],
    [1, 'rgba(245, 152, 56, 0)']
  ]);

  // Три светящихся окна с переплётами и тёплой глубиной
  const winXs = [tx - 18, tx - 5, tx + 8];
  for (const wx of winXs) {
    mctx.fillStyle = '#e89d42';
    mctx.fillRect(wx, 122, 10, 16);
    mctx.fillStyle = '#ffd57e';
    mctx.fillRect(wx + 1, 123, 8, 14);
    mctx.fillStyle = '#fff3c4';
    mctx.fillRect(wx + 2, 125, 6, 9);
    // Переплёт рамы
    mctx.fillStyle = '#181d2b';
    mctx.fillRect(wx, 129, 10, 1);
    mctx.fillRect(wx + 4, 122, 2, 16);
  }
  // Силуэт человека/оборудования в центральном окне
  mctx.fillStyle = 'rgba(38, 24, 16, 0.55)';
  mctx.fillRect(tx - 2, 131, 4, 7);

  // Лёгкий падающий снег
  mctx.fillStyle = 'rgba(218, 234, 255, 0.72)';
  for (const f of menuSnow) {
    f.y += f.speed * dt;
    f.x += f.drift * dt;
    if (f.y > H) { f.y = -2; f.x = Math.random() * (W + 30); }
    if (f.x < -2) { f.x = W + 2; }
    mctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
  }
}

function updateShiftDirector(dt) {
  if (state.directorStage === 0) {
    const allStartersDone = getStarterTasksForNight(state.night).every(t => t.done);
    if (allStartersDone) {
      state.directorCooldown -= dt;
      if (state.directorCooldown <= 0) {
        state.directorStage = 1;
        state.directorCooldown = 2.5;
        revealTask('sos', 'СИГНАЛ SOS НА 91.4 MHz', 'Михалыч предупреждал: на 91.4 пробивается сигнал бедствия! Настройте приёмник.');
      }
    } else {
      state.directorCooldown = 2.5;
    }
  } else if (state.directorStage === 1) {
    if (state.rescuePending) {
      state.rescueTimer -= dt;
      if (state.rescueTimer <= 0) {
        state.rescuePending = false;
        state.touristRescued = true;
        const targetSos = NIGHT_CONFIGS[Math.min(5, state.night)].sosCell;
        audio.sfxSuccess();
        const rescueDesc = state.night === 1
          ? 'Спасатели вывели пострадавшего. На столе появился жёлтый фонарь «031».'
          : `Спасатели вывели пострадавшего из квадрата ${targetSos}.`;
        const rescueBody = state.night === 1
          ? `Пострадавший выведен из ${targetSos}! С оказией передали жёлтый фонарь «031» на ваш стол.`
          : `Пострадавший в безопасности (кв. ${targetSos})! Благодарность от дежурной группы.`;
        addJournalEntry('91.4', `Спасение (${targetSos})`, rescueDesc);
        if (typeof showEventAlert === 'function') {
          showEventAlert(
            '91.4 MHz · СПАСАТЕЛИ НА СВЯЗИ',
            rescueBody,
            'ОПЕРАЦИЯ ЗАВЕРШЕНА'
          );
        } else {
          showToast(rescueBody);
        }
      }
    } else if (state.touristRescued) {
      state.directorCooldown -= dt;
      if (state.directorCooldown <= 0) {
        state.directorStage = 2;
        state.directorCooldown = 2.5;
        if (state.night % 2 === 1) triggerFlare();
        else triggerSmoke();
      }
    }
  } else if (state.directorStage === 2) {
    if (!state.flare.active && !state.smoke.active && (state.flaresReported + state.smokesReported) > 0) {
      state.directorCooldown -= dt;
      if (state.directorCooldown <= 0) {
        state.directorStage = 3;
        state.directorCooldown = 2.5;
        if (state.night === 2 || state.night === 3 || state.night === 5) {
          triggerPlane();
        } else {
          const aCode = NIGHT_CONFIGS[Math.min(5, state.night)].anomalyCode || '031';
          revealTask('anomaly', 'ПЕЛЕНГ АНОМАЛИИ 99.3 MHz', `На 99.3 MHz звучит код ${aCode}. Поймайте 99.3, сверьте код с Журналом / Доской и отметьте квадрат на Карте.`);
        }
      }
    }
  } else if (state.directorStage === 3) {
    const needsPlane = state.night === 2 || state.night === 3 || state.night === 5;
    if (!needsPlane || state.plane.served) {
      if (!state.tasksRevealed.anomaly && !state.anomalyFound) {
        state.directorCooldown -= dt;
        if (state.directorCooldown <= 0) {
          state.directorCooldown = 3;
          const aCode = NIGHT_CONFIGS[Math.min(5, state.night)].anomalyCode || '031';
          revealTask('anomaly', 'ПЕЛЕНГ АНОМАЛИИ 99.3 MHz', `На 99.3 MHz звучит код ${aCode}. Поймайте 99.3, сверьте код с Журналом / Доской и отметьте квадрат на Карте.`);
        }
      } else if (state.anomalyFound) {
        state.directorStage = 4;
      }
    }
  }
}

function gameLoop(now) {
  if (document.hidden) {
    lastTime = now;
    requestAnimationFrame(gameLoop);
    return;
  }

  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  if (state.lampPullTimer > 0 && !state.paused) state.lampPullTimer = Math.max(0, state.lampPullTimer - dt);

  if (state.started && !state.paused) {
    state.shiftElapsedSec += dt;
    const draftMul = state.stoveDraft === 'slow' ? 0.55 : 1.0;
    state.heat = Math.max(5, state.heat - dt * (state.ovenOn ? 0.22 : 0.42) * draftMul);
    const lofiBoost = (state.radioPower && state.activeStationId === 'lofi') ? 0.55 : 0;
    const cassetteBoost = state.cassettePlaying ? 0.45 : 0;
    const thermosDecay = campaignSave.trophies.includes('thermos') ? 0.85 : 1;
    state.cozy = Math.min(100, Math.max(10, state.cozy - dt * 0.18 * thermosDecay + dt * (lofiBoost + cassetteBoost)));

    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) {
      const candidates = NEXT_WEATHER_MAP[state.weather] || Object.keys(WEATHER_TYPES).filter(k => k !== state.weather);
      const nextKey = candidates[Math.floor(Math.random() * candidates.length)];
      const nextCfg = WEATHER_TYPES[nextKey];
      state.weather = nextKey;
      state.weatherTemp = nextCfg.tempBase + Math.floor(Math.random() * 5) - 2;
      state.weatherWind = Math.max(1, nextCfg.windBase + Math.floor(Math.random() * 5) - 2);
      state.weatherPressure = nextCfg.pressBase + Math.floor(Math.random() * 5) - 2;
      state.weatherTimer = 190;
      state.weatherLoggedCurrent = false;
      showToast(`МЕТЕОСВОДКА: погода изменилась — ${nextCfg.name}. Проверьте приборы на балконе.`);
    }

    if (state.flare.active) {
      state.flare.launchT += dt;
      if (state.flare.launchT < 0.9) {
        state.flare.y = 168 - (state.flare.launchT / 0.9) * 114;
      } else if (state.flare.launchT >= 1.2) {
        state.flare.y += dt * 0.22;
      }
      state.flare.timer -= dt;
      if (state.flare.timer <= 0) state.flare.timer = 999;
    }
    if (state.smoke.active) {
      state.smoke.timer -= dt;
      if (state.smoke.timer <= 0) state.smoke.timer = 999;
    }
    if (state.plane.active) {
      state.plane.x += dt * 4.5;
      if (state.plane.x > W + 40) {
        if (!state.plane.served) state.plane.x = -40;
        else state.plane.active = false;
      }
    }

    updateShiftDirector(dt);

    state.wolfTimer -= dt;
    if (state.wolfTimer <= 0) {
      state.wolfTimer = 60 + Math.random() * 35;
      if (state.weather === 'clear' || state.weather === 'fog') {
        audio.playWolfHowl();
      }
    }

    if (state.microRunning) {
      state.microTimer -= dt;
      if (state.microTimer <= 0) {
        state.microRunning = false;
        state.microHasBowl = true;
        state.microCooked = true;
        state.microTimer = 0;
        audio.sfxMicroDing();
        showToast('ДЗЫНЬ! Пельмени готовы — откройте дверцу и заберите тарелку!');
      }
    }

    const hPct = Math.round(state.heat);
    const hStr = `${hPct}%`;
    if (hStr !== lastHeatStr) {
      lastHeatStr = hStr;
      heatBar.style.width = hStr;
      heatVal.textContent = hStr;
    }
    const hColor = hPct < 30 ? '#6b8cff' : '#e89b48';
    if (hColor !== lastHeatColor) {
      lastHeatColor = hColor;
      heatBar.style.backgroundColor = hColor;
    }

    const cPct = Math.round(state.cozy);
    const cStr = `${cPct}%`;
    if (cStr !== lastCozyStr) {
      lastCozyStr = cStr;
      cozyBar.style.width = cStr;
      cozyVal.textContent = cStr;
    }

    const taskStatus = getShiftTaskStatus();
    state.dawnProgress += (taskStatus.dawnTarget - state.dawnProgress) * Math.min(1, dt * 1.1);

    const clockStr = `${taskStatus.doneCount} / ${taskStatus.totalCount}`;
    if (clockStr !== lastClockStr) {
      lastClockStr = clockStr;
      if (clockVal) clockVal.textContent = clockStr;
    }

    const nextHint = getCurrentGuidanceHint();
    if (ambientHintEl && (nextHint !== lastAmbientHintStr || ambientHintEl.textContent !== nextHint)) {
      lastAmbientHintStr = nextHint;
      ambientHintEl.textContent = nextHint;
    }

    if (typeof getHudTaskGuide === 'function') {
      const guide = getHudTaskGuide();
      const key = `${guide.title}|${guide.steps.join(';')}|${guide.tasks.map(t => `${t.id}:${t.done}`).join(',')}`;
      if (key !== lastHudTasksKey) {
        lastHudTasksKey = key;
        const kickerEl = document.getElementById('hudTasksKicker');
        const titleEl = document.getElementById('hudTasksTitle');
        const stepsEl = document.getElementById('hudTasksSteps');
        const listEl = document.getElementById('hudTasksList');
        if (kickerEl) kickerEl.textContent = `ЗАДАЧА СМЕНЫ · ${guide.doneCount}/${guide.totalCount}`;
        if (titleEl) titleEl.textContent = guide.title;
        if (stepsEl) {
          stepsEl.innerHTML = guide.steps.map(s => `<div>${s}</div>`).join('');
        }
        if (listEl) {
          listEl.innerHTML = guide.tasks.map(t => {
            const cls = t.done ? 'hud-task-item done' : (t.isEvent ? 'hud-task-item event' : 'hud-task-item');
            const mark = t.done ? '[✓]' : (t.isEvent ? '[!]' : '[ ]');
            return `<div class="${cls}">${mark} ${t.label}</div>`;
          }).join('');
        }
      }
    }

    if (taskStatus.doneCount >= 2 && !state.midnightStoryPlayed) {
      state.midnightStoryPlayed = true;
      addJournalEntry('ЭФИР 88.6', 'Байка у Чёрного болота', 'На 88.6 слышна старая таёжная байка про лесорубов у Чёрного болота.');
      showToast('На частоте 88.6 MHz началась редкая таёжная байка!');
    }
    if (taskStatus.canSignOff && !state.shiftReadyNotified) {
      state.shiftReadyNotified = true;
      state.nightEnded = true;
      if (typeof showEventAlert === 'function') {
        showEventAlert(
          'РАССВЕТ НА ПОСТУ № 11',
          'Все задачи смены выполнены! Откройте журнал и поставьте печать «СМЕНА СДАНА».',
          'СМЕНА ГОТОВА К СДАЧЕ'
        );
      } else {
        showToast('РАССВЕТ: Все задачи смены выполнены! Подпишите журнал для сдачи вахты.');
      }
    }
  }

  const sig = getSignalInfo(state.freq);
  if (state.started && !state.paused) {
    audio.update(dt, sig);
    updateBroadcast(dt, sig);
    if (state.viewFade > 0) {
      state.viewFade = Math.max(0, state.viewFade - dt * 3.2);
    }
  }

  if (now - lastRenderTime >= 32) {
    const renderDt = Math.min(0.1, (now - lastRenderTime) / 1000);
    lastRenderTime = now;

    if (!state.started) {
      renderMainMenuBg(now * 0.001, renderDt);
      requestAnimationFrame(gameLoop);
      return;
    }

    if (state.view === 'cabin') renderCabin(now, renderDt, sig);
    else renderBalcony(now, renderDt, sig);

    if (state.viewFade > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${state.viewFade.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    if (state.closeup === 'radio') renderCloseupRadio(now * 0.001, sig);
    else if (state.closeup === 'map') renderCloseupMap(now * 0.001);
    else if (state.closeup === 'journal') renderCloseupJournal();
    else if (state.closeup === 'stove') renderCloseupStove(now * 0.001, renderDt);
    else if (state.closeup === 'microwave') renderCloseupMicrowave(now * 0.001);
    else if (state.closeup === 'fridge') renderCloseupFridge();
    else if (state.closeup === 'report') renderCloseupReport();
    else if (state.closeup === 'meteo') renderCloseupMeteo();
    else if (state.closeup === 'cassette') renderCloseupCassette(now * 0.001);
    else if (state.closeup === 'board') renderCloseupBoard();
  }

  updateAdminStatus();

  requestAnimationFrame(gameLoop);
}

window.onload = function () {
  const btnToggleHud = document.getElementById('btnToggleHudTasks');
  const hudCard = document.getElementById('hudTasksCard');
  if (btnToggleHud && hudCard) {
    btnToggleHud.addEventListener('click', () => {
      hudCard.classList.toggle('collapsed');
      btnToggleHud.textContent = hudCard.classList.contains('collapsed') ? '[+]' : '[−]';
    });
  }
  PlatformAPI.init().then(() => PlatformAPI.loadingReady());
  requestAnimationFrame(gameLoop);
};
