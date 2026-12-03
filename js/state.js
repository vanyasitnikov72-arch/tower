const CAMPAIGN_STORAGE_KEY = 'vyshka11_campaign_v1';
const SETTINGS_STORAGE_KEY = 'vyshka11_settings_v1';

function loadSettings() {
  const defaults = { volume: 0.72, soundOn: true, defaultLamp: 2, subtitles: true };
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const vol = Number(parsed.volume);
        const lamp = Number(parsed.defaultLamp);
        return {
          volume: Number.isFinite(vol) ? Math.max(0, Math.min(1, vol)) : defaults.volume,
          soundOn: typeof parsed.soundOn === 'boolean' ? parsed.soundOn : defaults.soundOn,
          defaultLamp: (lamp === 1 || lamp === 2) ? lamp : defaults.defaultLamp,
          subtitles: typeof parsed.subtitles === 'boolean' ? parsed.subtitles : defaults.subtitles
        };
      }
    }
  } catch (e) {}
  return defaults;
}

const userSettings = loadSettings();

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(userSettings));
  } catch (e) {}
}

function loadCampaignSave() {
  try {
    const raw = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          currentNight: Math.max(1, Math.min(5, Number(parsed.currentNight) || 1)),
          trophies: Array.isArray(parsed.trophies) ? parsed.trophies : [],
          completedNights: Array.isArray(parsed.completedNights) ? parsed.completedNights : [],
          anomalyChoice: (parsed.anomalyChoice === 'reported' || parsed.anomalyChoice === 'kept') ? parsed.anomalyChoice : null,
          clues: Array.isArray(parsed.clues) ? parsed.clues : []
        };
      }
    }
  } catch (e) {}
  return { currentNight: 1, trophies: [], completedNights: [], anomalyChoice: null, clues: [] };
}

function isVkEnv() {
  return /[?&](vk_app_id|vk_user_id)=/.test(window.location.search);
}

function getPikabuGlobal() {
  return window.PkbSDK || window.PikabuSDK || window.pikabuSDK || null;
}

const PlatformAPI = {
  pkb: null,
  vkReady: false,
  _initPromise: null,
  init() {
    if (this._initPromise) return this._initPromise;
    this._initPromise = (async () => {
      if (isVkEnv() && window.vkBridge && !this.vkReady) {
        try {
          await window.vkBridge.send('VKWebAppInit');
          this.vkReady = true;
          console.log('[PlatformAPI] VK Bridge ready');
        } catch (e) {
          console.warn('[PlatformAPI] VK init error:', e);
        }
      }
      const pkbGlobal = getPikabuGlobal();
      if (pkbGlobal && !this.pkb) {
        try {
          this.pkb = typeof pkbGlobal.init === 'function' ? await pkbGlobal.init() : pkbGlobal;
          console.log('[PlatformAPI] Pikabu SDK ready:', Object.keys(this.pkb || {}));
        } catch (e) {
          console.error('[PlatformAPI] Pikabu init error:', e);
        }
      }
    })().finally(() => {
      // Позволяем повторную попытку, если SDK догрузился позже
      if (!this.pkb && !this.vkReady) {
        this._initPromise = null;
      }
    });
    return this._initPromise;
  },
  loadingReady() {
    try { window.ysdk?.features?.LoadingAPI?.ready?.(); } catch (e) {}
    if (this.pkb) {
      try { this.pkb.gameStarted?.(); } catch (e) {}
    } else if (this._initPromise) {
      this._initPromise.then(() => {
        try { this.pkb?.gameStarted?.(); } catch (e) {}
      }).catch(() => {});
    }
  },
  gameplayStart() {
    try { window.ysdk?.features?.GameplayAPI?.start?.(); } catch (e) {}
  },
  gameplayStop() {
    try { window.ysdk?.features?.GameplayAPI?.stop?.(); } catch (e) {}
  },
  saveCloud(data) {
    try {
      window.ysdk?.getPlayer?.({ scopes: false }).then((p) => p.setData(data)).catch(() => {});
    } catch (e) {}
  }
};

function saveCampaign() {
  try {
    localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(campaignSave));
  } catch (e) {}
  PlatformAPI.saveCloud(campaignSave);
}
const campaignSave = loadCampaignSave();

// ---------- 1.5 МЕНЕДЖЕР РЕКЛАМЫ (Yandex Games / Pikabu Games / VK Bridge / Dev) ----------
const AdManager = {
  lastInterstitial: 0,
  _getPikabuRewardedFn(sdk) {
    if (!sdk) return null;
    if (typeof sdk.showRewardedAd === 'function') return () => sdk.showRewardedAd();
    if (typeof sdk.ads?.showRewarded === 'function') return () => sdk.ads.showRewarded();
    if (typeof sdk.showRewardedVideo === 'function') return () => sdk.showRewardedVideo();
    if (typeof sdk.ads?.showRewardedVideo === 'function') return () => sdk.ads.showRewardedVideo();
    if (typeof sdk.showRewarded === 'function') return () => sdk.showRewarded();
    return null;
  },
  _getPikabuInterstitialFn(sdk) {
    if (!sdk) return null;
    if (typeof sdk.showFullscreenAd === 'function') return () => sdk.showFullscreenAd();
    if (typeof sdk.ads?.showFullscreen === 'function') return () => sdk.ads.showFullscreen();
    if (typeof sdk.showInterstitialAd === 'function') return () => sdk.showInterstitialAd();
    if (typeof sdk.ads?.showInterstitial === 'function') return () => sdk.ads.showInterstitial();
    if (typeof sdk.showInterstitial === 'function') return () => sdk.showInterstitial();
    return null;
  },
  async showRewarded(reason, onReward) {
    if (!PlatformAPI.pkb && getPikabuGlobal()) {
      await PlatformAPI.init();
    }
    const wasPaused = typeof state !== 'undefined' ? state.paused : false;
    if (typeof state !== 'undefined') state.paused = true;
    if (typeof audio !== 'undefined') audio.suspend();
    let finished = false;
    const finish = (ok) => {
      if (finished) return;
      finished = true;
      if (typeof state !== 'undefined') state.paused = wasPaused;
      if (typeof audio !== 'undefined') audio.resume();
      if (ok) onReward();
    };

    if (window.ysdk && ysdk.adv && ysdk.adv.showRewardedVideo) {
      let rewarded = false;
      ysdk.adv.showRewardedVideo({
        callbacks: {
          onRewarded: () => { rewarded = true; },
          onClose: () => finish(rewarded),
          onError: (e) => { console.error('[AdManager] Yandex rewarded error:', e); finish(false); }
        }
      });
    } else if (PlatformAPI.pkb) {
      const fn = this._getPikabuRewardedFn(PlatformAPI.pkb);
      if (!fn) {
        console.error('[AdManager] Метод Rewarded не найден в Pikabu SDK:', Object.keys(PlatformAPI.pkb || {}), PlatformAPI.pkb);
        finish(false);
        return;
      }
      console.log('[AdManager] Pikabu rewarded:', reason);
      Promise.resolve(fn())
        .then((res) => finish(res !== false))
        .catch((e) => { console.error('[AdManager] Pikabu rewarded error:', e); finish(false); });
    } else if (isVkEnv() && window.vkBridge && vkBridge.send) {
      vkBridge.send('VKWebAppShowNativeAds', { ad_format: 'reward' })
        .then((res) => finish(res?.result !== false))
        .catch((e) => { console.error('[AdManager] VK rewarded error:', e); finish(false); });
    } else {
      console.warn('[AdManager] SDK не найден, тестовый режим (rewarded):', reason);
      showToast(`РЕКЛАМА (ТЕСТ): ${reason} — награда выдаётся...`);
      setTimeout(() => finish(true), 650);
    }
  },
  async showInterstitial(onDone) {
    const now = Date.now();
    if (now - this.lastInterstitial < 180000) {
      onDone();
      return;
    }
    if (!PlatformAPI.pkb && getPikabuGlobal()) {
      await PlatformAPI.init();
    }
    const wasPaused = typeof state !== 'undefined' ? state.paused : false;
    if (typeof state !== 'undefined') state.paused = true;
    if (typeof audio !== 'undefined') audio.suspend();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      this.lastInterstitial = Date.now();
      if (typeof state !== 'undefined') state.paused = wasPaused;
      if (typeof audio !== 'undefined') audio.resume();
      onDone();
    };

    if (window.ysdk && ysdk.adv && ysdk.adv.showFullscreenAdv) {
      ysdk.adv.showFullscreenAdv({
        callbacks: {
          onClose: finish,
          onError: (e) => { console.error('[AdManager] Yandex interstitial error:', e); finish(); }
        }
      });
    } else if (PlatformAPI.pkb) {
      const fn = this._getPikabuInterstitialFn(PlatformAPI.pkb);
      if (!fn) {
        console.error('[AdManager] Метод Interstitial не найден в Pikabu SDK:', Object.keys(PlatformAPI.pkb || {}), PlatformAPI.pkb);
        finish();
        return;
      }
      console.log('[AdManager] Pikabu interstitial');
      Promise.resolve(fn())
        .then(finish)
        .catch((e) => { console.error('[AdManager] Pikabu interstitial error:', e); finish(); });
    } else if (isVkEnv() && window.vkBridge && vkBridge.send) {
      vkBridge.send('VKWebAppShowNativeAds', { ad_format: 'interstitial' })
        .then(finish)
        .catch((e) => { console.error('[AdManager] VK interstitial error:', e); finish(); });
    } else {
      console.warn('[AdManager] SDK не найден, тестовый режим (interstitial)');
      finish();
    }
  },
  showBanner() {
    const slot = document.getElementById('adBannerSlot');
    if (slot) slot.style.display = 'flex';
    try { window.ysdk?.adv?.showBannerAdv?.(); } catch (e) {}
    if (isVkEnv()) {
      try { window.vkBridge?.send?.('VKWebAppShowBannerAd', { banner_location: 'bottom' }); } catch (e) {}
    }
  },
  hideBanner() {
    const slot = document.getElementById('adBannerSlot');
    if (slot) slot.style.display = 'none';
    try { window.ysdk?.adv?.hideBannerAdv?.(); } catch (e) {}
    if (isVkEnv()) {
      try { window.vkBridge?.send?.('VKWebAppHideBannerAd'); } catch (e) {}
    }
  }
};

const DEFAULT_FREE_NOTES = [
  { author: 'Смотритель_7', text: 'Всем спокойной ночи! Подкинул дров, разогрел пельмени — красота.' },
  { author: 'Пикабушник_Тайга', text: 'Ребята, кто на смене в три ночи — вы лучшие. Атмосфера просто ламповая.' },
  { author: 'Ольга_Пост4', text: 'Покрутите ручку «ТОЧНО» на приёмнике — так приятно щёлкает верньер!' },
  { author: 'Лесник_ВК', text: 'На 99.3 опять эта странная шифровка про Г-4... аж мурашки по спине.' },
  { author: 'Дежурный_19', text: 'Не забывайте закидывать поленья в буржуйку, иначе стёкла инеем затянет!' }
];

const MAP_COLS = ['А', 'Б', 'В', 'Г'];
const MAP_CELLS = {
  'А-1': { label: 'Излучина', river: true },
  'Б-1': { label: 'Кедрач', river: false },
  'В-1': { label: 'Вышка №7', river: false, tower7: true },
  'Г-1': { label: 'Гряда', river: false },
  'А-2': { label: 'Река', river: true },
  'Б-2': { label: 'Просека', river: false },
  'В-2': { label: 'Ельник', river: false },
  'Г-2': { label: 'Гарище', river: false },
  'А-3': { label: 'Брод', river: true },
  'Б-3': { label: 'Тропа', river: false },
  'В-3': { label: 'Вышка 11', river: false, tower11: true },
  'Г-3': { label: 'Чаща', river: false },
  'А-4': { label: 'Кордон', river: true },
  'Б-4': { label: 'Зимник', river: false },
  'В-4': { label: 'Сопка', river: false },
  'Г-4': { label: 'Болото', river: false }
};

const FREE_FREQ_API_URL = ''; // Укажите URL бэкенда для онлайн-синхронизации 104.2 MHz

function syncFreeNotesRemote() {
  if (!FREE_FREQ_API_URL) return;
  fetch(FREE_FREQ_API_URL)
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const list = Array.isArray(data) ? data : (data && Array.isArray(data.notes) ? data.notes : null);
      if (!list || list.length === 0) return;
      const valid = list.filter((n) => n && typeof n.author === 'string' && typeof n.text === 'string');
      if (valid.length === 0) return;
      state.freeNotes = valid.slice(0, 30);
      try { localStorage.setItem('vyshka11_free_notes', JSON.stringify(state.freeNotes.slice(0, 20))); } catch (e) {}
    })
    .catch(() => {});
}

function postFreeNoteRemote(author, text) {
  if (!FREE_FREQ_API_URL) return;
  fetch(FREE_FREQ_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ author, text })
  }).catch(() => {});
}

function loadSavedNotes() {
  try {
    const raw = localStorage.getItem('vyshka11_free_notes');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {}
  return [...DEFAULT_FREE_NOTES];
}

// ---------- 2. СОСТОЯНИЕ ИГРЫ ----------
const WEATHER_TYPES = {
  clear:    { name: 'ЯСНО',     snowRate: 0,    cloudCover: 0.05, fogDensity: 0,    windBase: 4,  tempBase: -25, pressBase: 765, stars: true,  moon: true,  aurora: true  },
  overcast: { name: 'ПАСМУРНО', snowRate: 0.12, cloudCover: 0.92, fogDensity: 0.12, windBase: 8,  tempBase: -16, pressBase: 750, stars: false, moon: false, aurora: false },
  fog:      { name: 'ТУМАН',    snowRate: 0.04, cloudCover: 0.65, fogDensity: 0.88, windBase: 3,  tempBase: -9,  pressBase: 756, stars: false, moon: false, aurora: false },
  snow:     { name: 'МЕТЕЛЬ',   snowRate: 0.65, cloudCover: 0.55, fogDensity: 0.28, windBase: 14, tempBase: -19, pressBase: 740, stars: true,  moon: true,  aurora: false },
  blizzard: { name: 'БУРАН',    snowRate: 1.0,  cloudCover: 1.0,  fogDensity: 0.45, windBase: 23, tempBase: -24, pressBase: 729, stars: false, moon: false, aurora: false }
};

const FLARE_SPOTS = {
  'А-2': { x: 138, color: '#ff4a3d', desc: 'красная ракета у реки (запад)' },
  'Б-1': { x: 225, color: '#58f296', desc: 'зелёная ракета над кедрачом' },
  'В-2': { x: 345, color: '#ff4a3d', desc: 'красная ракета над ельником' },
  'Г-2': { x: 525, color: '#58f296', desc: 'зелёная ракета у гарища (восток)' }
};

const SMOKE_SPOTS = {
  'А-3': { x: 118, desc: 'дым у брода на западе' },
  'Б-4': { x: 248, desc: 'дым у зимника на юге' },
  'В-4': { x: 372, desc: 'дым у сопки' },
  'Г-3': { x: 506, desc: 'дым в чаще на востоке' }
};

function triggerFlare(cellOpt) {
  const keys = Object.keys(FLARE_SPOTS);
  const cell = (cellOpt && FLARE_SPOTS[cellOpt]) ? cellOpt : keys[Math.floor(Math.random() * keys.length)];
  const spot = FLARE_SPOTS[cell];
  state.flare = { active: true, cell, x: spot.x, y: 168, launchT: 0, timer: 999, color: spot.color };
  revealTask('taigaEvent', 'СИГНАЛЬНАЯ РАКЕТА В НЕБЕ', 'Осмотрите горизонт с балкона и отметьте квадрат на карте.');
}

function triggerSmoke(cellOpt) {
  const keys = Object.keys(SMOKE_SPOTS);
  const cell = (cellOpt && SMOKE_SPOTS[cellOpt]) ? cellOpt : keys[Math.floor(Math.random() * keys.length)];
  const spot = SMOKE_SPOTS[cell];
  state.smoke = { active: true, cell, x: spot.x, timer: 999 };
  revealTask('taigaEvent', 'ДЫМ В ТАЙГЕ', 'Выйдите на балкон, определите сектор дыма и отметьте его на карте.');
}

function triggerPlane() {
  state.plane = { active: true, x: -30, y: 62 + Math.floor(Math.random() * 14), dir: 1, served: false };
  revealTask('taigaEvent', 'БОРТ АН-2 В ЗОНЕ ВЫШКИ', 'Настройте приёмник «Тайга-М» на 101.8 MHz и передайте погоду.');
}

function triggerIcing() {
  state.sensorsIced = true;
  showToast('ОБЛЕДЕНЕНИЕ: уличные приборы на балконе покрылись коркой льда.');
}

const state = {
  started: false,
  paused: false,
  night: campaignSave.currentNight || 1,
  nightEnded: false,
  soundOn: userSettings.soundOn,
  startTime: Date.now(),
  shiftElapsedSec: 0,
  stationLoops: {},
  heat: 82,
  cozy: 74,
  teaLevel: 100,
  lampMode: userSettings.defaultLamp, // 2=Ярко, 1=Приглушённо, 0=Выкл
  lampPullTimer: 0,

  // Погода и метеопост
  weather: 'snow',
  weatherTimer: 190,
  weatherTemp: -19,
  weatherWind: 14,
  weatherPressure: 740,
  meteoReports: 0,
  weatherLoggedCurrent: false,

  // Радио «Тайга-М» и кассетник
  radioPower: true,
  radioFine: false,    // false = 0.2 MHz, true = 0.05 MHz
  radioSquelch: false, // шумодав
  radioVolume: 0.78,   // 0..1
  freq: 90.0,          // 88.0..108.0
  pttPressed: false,
  radiogramOpen: false,
  cassettePlaying: false,
  cassetteTrack: 0,    // 0: Тайга Lo-Fi, 1: Гитара у костра, 2: Летний дождь, 3: Архив-74
  bonusCassetteUnlocked: false,
  stoveDraft: 'open',  // 'open' | 'slow'
  candleOut: false,
  radioTubeLoose: false,

  // Кухня и печка
  stoveDoorOpen: false,
  fridgeOpen: false,
  holdingFood: false,
  holdingMatch: false,
  hasSweetTea: false,
  microOpen: false,
  microHasBowl: false,
  microCooked: false,
  microRunning: false,
  microTimer: 0,
  plateReady: false,
  ovenOn: false,

  // Карта и журнал
  pinnedCell: null,
  shiftSigned: false,
  dawnProgress: 0,
  shiftReadyNotified: false,
  tasksRevealed: { sos: false, anomaly: false, taigaEvent: false },
  directorStage: 0,
  directorCooldown: 0,

  // Прогресс и сюжет
  logsThrown: 0,
  teaDrunk: 0,
  mealsEaten: 0,
  notesSent: 0,
  noteSentThisShift: false,
  repliedMikhalych: false,
  touristRescued: false,
  rescuePending: false,
  rescueTimer: 0,
  anomalyFound: false,
  n5CovertHeard: false,
  n5AlertSent: false,
  hasCrumbs: false,
  birdFed: false,
  midnightStoryPlayed: false,
  flashlightOn: false,
  discoveredFreqs: new Set(),
  journalEntries: [],
  freeNotes: loadSavedNotes(),
  freeNoteIndex: 0,

  // Ночные события
  flare: { active: false, cell: null, x: 0, y: 0, launchT: 0, timer: 0, color: '#ff4a3d' },
  smoke: { active: false, cell: null, x: 0, timer: 0 },
  plane: { active: false, x: -40, y: 66, dir: 1, served: false },
  sensorsIced: false,
  eventTimer: 38,
  wolfTimer: 60 + Math.random() * 35,
  flaresReported: 0,
  smokesReported: 0,
  planesServed: 0,

  // Вид и балкон
  view: 'cabin', // 'cabin' | 'balcony'
  viewFade: 0,
  meteoForm: { weather: 'snow', temp: -19, wind: 14, pressure: 740 },

  // Close-Up состояние
  closeup: null, // null | 'radio' | 'map' | 'journal' | 'stove' | 'microwave' | 'fridge' | 'report' | 'meteo'
  hoveredHotspot: null,
  cuHover: null,
  draggingKnob: null, // 'tune' | 'vol' | null
  dragStartX: 0,
  dragStartVal: 0,

  // Эфир
  activeStationId: null,
  activeLineIndex: 0,
  stationLineMap: {},
  lineTimer: 0,
  revealChars: 0,
  lastVoiceLineKey: null,
  playedVoiceUrls: new Set(),

  // Частицы
  sparks: [],
  cuSparks: []
};

function revealTask(key, alertTitle, alertBody) {
  if (!state.tasksRevealed) state.tasksRevealed = { sos: false, anomaly: false, taigaEvent: false };
  const isNew = !state.tasksRevealed[key];
  state.tasksRevealed[key] = true;
  if (typeof showEventAlert === 'function' && alertTitle) {
    showEventAlert(alertTitle, alertBody, isNew ? 'НОВОЕ СОБЫТИЕ · ДОБАВЛЕНО В ЖУРНАЛ' : 'ОБНОВЛЕНИЕ СОБЫТИЯ');
  } else if (typeof showToast === 'function' && alertBody) {
    showToast(`${alertTitle}: ${alertBody}`);
  }
}

function getStarterTasksForNight(night) {
  const n = Math.max(1, Math.min(5, night || 1));
  if (n === 2) {
    return [
      { id: 'tea', done: state.teaDrunk > 0, label: 'Заварить чай (или сгущёнку)', short: 'заварить чай', guideStep: '• Чай: заварите кружку на столе (можно со сгущёнкой)', isEvent: false },
      { id: 'meteo', done: state.meteoReports > 0, label: 'Записать метео для Ан-2', short: 'записать метео для Ан-2', guideStep: '• Метео: [ БАЛКОН ] → приборы и планшет для Ан-2', isEvent: false },
      { id: 'mikhalych', done: state.discoveredFreqs.has('mikhalych'), label: 'Связь с Михалычем (88.6)', short: 'связаться с Михалычем (88.6)', guideStep: '• Связь: Приёмник → 88.6 MHz → ПЕРЕДАЧА', isEvent: false }
    ];
  }
  if (n === 3) {
    return [
      { id: 'stove', done: state.logsThrown > 0, label: 'Протопить печь (дрова/заслонка)', short: 'протопить печь (дрова)', guideStep: '• Печь: подкиньте берёзовые дрова и проверьте заслонку', isEvent: false },
      { id: 'meteo', done: state.meteoReports > 0, label: 'Записать метео (на балконе)', short: 'записать метео на балконе', guideStep: '• Метео: [ БАЛКОН ] → приборы и планшет', isEvent: false },
      { id: 'mikhalych', done: state.discoveredFreqs.has('mikhalych'), label: 'Связь с Михалычем (88.6)', short: 'связаться с Михалычем (88.6)', guideStep: '• Связь: Приёмник → 88.6 MHz → ПЕРЕДАЧА', isEvent: false }
    ];
  }
  if (n === 4) {
    return [
      { id: 'repair', done: !state.candleOut && !state.radioTubeLoose, label: 'Зажечь свечу и поправить лампу 6Е5С', short: 'зажечь свечу и поправить лампу 6Е5С', guideStep: '• Авария: зажгите свечу и поправьте лампу 6Е5С в [ ПРИЁМНИКЕ ]', isEvent: false },
      { id: 'meteo', done: state.meteoReports > 0, label: 'Очистить приборы и записать метео', short: 'очистить приборы и записать метео', guideStep: '• Метео: [ БАЛКОН ] → очистить приборы ото льда и записать сводку', isEvent: false },
      { id: 'mikhalych', done: state.discoveredFreqs.has('mikhalych'), label: 'Связь с Михалычем (88.6)', short: 'связаться с Михалычем (88.6)', guideStep: '• Связь: Приёмник → 88.6 MHz → ПЕРЕДАЧА', isEvent: false }
    ];
  }
  if (n === 5) {
    return [
      { id: 'snack', done: state.teaDrunk > 0 || state.mealsEaten > 0, label: 'Выпить горячий чай / перекусить', short: 'выпить чай или перекусить', guideStep: '• Привал: выпейте горячий чай или разогрейте пельмени', isEvent: false },
      { id: 'meteo', done: state.meteoReports > 0, label: 'Записать метео (на балконе)', short: 'записать метео на балконе', guideStep: '• Метео: [ БАЛКОН ] → приборы и планшет', isEvent: false },
      { id: 'mikhalych', done: state.discoveredFreqs.has('mikhalych'), label: 'Связь с Михалычем (88.6)', short: 'связаться с Михалычем (88.6)', guideStep: '• Связь: Приёмник → 88.6 MHz → ПЕРЕДАЧА', isEvent: false }
    ];
  }
  return [
    { id: 'meal', done: state.mealsEaten > 0, label: 'Поужинать (пельмени в СВЧ)', short: 'поужинать (СВЧ)', guideStep: '• Ужин: холодильник → пельмени в СВЧ', isEvent: false },
    { id: 'meteo', done: state.meteoReports > 0, label: 'Записать метео (на балконе)', short: 'записать метео на балконе', guideStep: '• Метео: [ БАЛКОН ] → приборы и планшет', isEvent: false },
    { id: 'mikhalych', done: state.discoveredFreqs.has('mikhalych'), label: 'Связь с Михалычем (88.6)', short: 'связаться с Михалычем (88.6)', guideStep: '• Связь: Приёмник → 88.6 MHz → ПЕРЕДАЧА', isEvent: false }
  ];
}

function getShiftTaskStatus() {
  const rev = state.tasksRevealed || {};
  const tasks = getStarterTasksForNight(state.night).map(({ id, done, label, short, isEvent }) => ({
    id, done, label, short, isEvent
  }));

  const taigaActive = state.flare.active || state.smoke.active || (state.plane.active && !state.plane.served);
  const taigaDone = !taigaActive && (state.flaresReported + state.smokesReported + state.planesServed) > 0;
  if (rev.taigaEvent || taigaDone) {
    tasks.push({ id: 'taigaEvent', done: taigaDone, label: 'Событие в тайге / Борт Ан-2', short: 'доложить о событии в тайге', isEvent: true });
  }
  if (rev.sos || state.touristRescued) {
    tasks.push({ id: 'sos', done: state.touristRescued, label: 'Спасти туриста (сигнал 91.4)', short: 'спасти туриста по SOS (91.4)', isEvent: true });
  }
  if (rev.anomaly || state.anomalyFound) {
    tasks.push({ id: 'anomaly', done: state.anomalyFound, label: 'Отметить аномалию (99.3)', short: 'отметить аномалию 99.3', isEvent: true });
  }

  const doneCount = tasks.filter(t => t.done).length;
  const totalCount = tasks.length;
  const remaining = tasks.filter(t => !t.done);
  const canSignOff = remaining.length === 0 && state.directorStage >= 4;
  const dawnTarget = canSignOff
    ? 1
    : Math.min(0.88, doneCount / Math.max(6, totalCount));

  return {
    tasks,
    doneCount,
    totalCount,
    remainingCount: remaining.length,
    remaining,
    canSignOff,
    dawnTarget
  };
}

function getCurrentGuidanceHint() {
  if (state.nightEnded) {
    return state.shiftSigned
      ? 'Смена сдана. Переходите к следующей ночи.'
      : 'Рассвет! Откройте [ЖУРНАЛ] и поставьте печать «СМЕНА СДАНА»';
  }

  const starterTasks = getStarterTasksForNight(state.night);
  const starterMissing = starterTasks.filter(t => !t.done).map(t => t.short);

  if (state.directorStage === 0) {
    if (starterMissing.length === 0) {
      return 'Отлично! Ожидайте сигнал из тайги...';
    }
    return `Подсказка: ${starterMissing.join(', ')}`;
  }

  if (state.directorStage === 1) {
    if (state.rescuePending) {
      return 'Спасатели выехали по координатам! Ждите доклад на 91.4 MHz...';
    }
    if (!state.touristRescued) {
      return state.discoveredFreqs.has('tourist')
        ? 'Поймали SOS (91.4)! Найдите туриста и отметьте квадрат на [КАРТЕ]'
        : 'Поймайте SOS на 91.4 MHz и отметьте квадрат на карте';
    }
    return 'Турист спасён! Ожидайте сигнал в тайге...';
  }

  if (state.directorStage === 2) {
    if (state.flare.active) {
      return 'В небе ракета! Выйдите на [БАЛКОН], узнайте букву сектора (А–Г) и отметьте на карте';
    }
    if (state.smoke.active) {
      return 'Дым в тайге! Выйдите на [БАЛКОН], определите сектор и отметьте на карте';
    }
    return 'Доклад принят! Ожидайте следующий радиосигнал...';
  }

  if (state.directorStage === 3) {
    if (state.plane.active && !state.plane.served) {
      return 'Борт Ан-2 в небе! Настройте приёмник на 101.8 MHz и передайте погоду';
    }
    if (!state.anomalyFound) {
      return state.discoveredFreqs.has('numbers')
        ? 'Код с 99.3 MHz услышан (031). Найдите 031 в [ЖУРНАЛЕ] / на Доске и отметьте квадрат на [КАРТЕ]'
        : 'Настройте приёмник на 99.3 MHz, чтобы услышать 3-значный код маяка';
    }
    return 'Все события отработаны! Завершите оставшиеся дела смены.';
  }

  if (starterMissing.length > 0) {
    return `Осталось: ${starterMissing.join(', ')}`;
  }
  return 'Рассвет! Откройте [ЖУРНАЛ] и поставьте печать «СМЕНА СДАНА»';
}

function getHudTaskGuide() {
  const status = getShiftTaskStatus();
  let title = `ДЕЖУРСТВО · НОЧЬ ${state.night}`;
  let steps = [];

  if (status.canSignOff) {
    title = 'РАССВЕТ! СМЕНА ВЫПОЛНЕНА';
    steps = [
      '1. Кликните [ ЖУРНАЛ ] на столе слева',
      '2. Нажмите синюю печать «СДАТЬ СМЕНУ»'
    ];
  } else if (state.flare.active) {
    title = 'СОБЫТИЕ: СИГНАЛЬНАЯ РАКЕТА';
    steps = [
      '1. Нажмите [ БАЛКОН ] вверху экрана',
      '2. Найдите ракету и букву сектора (А–Г)',
      '3. Откройте [ КАРТУ ] и передайте квадрат'
    ];
  } else if (state.smoke.active) {
    title = 'СОБЫТИЕ: ДЫМ В ТАЙГЕ';
    steps = [
      '1. Выйдите на [ БАЛКОН ] и найдите дым',
      '2. Определите сектор по меткам (А–Г)',
      '3. Откройте [ КАРТУ ] и передайте квадрат'
    ];
  } else if (state.plane.active && !state.plane.served) {
    title = 'СОБЫТИЕ: БОРТ АН-2';
    steps = [
      '1. Откройте [ ПРИЁМНИК ] на столе',
      '2. Настройте частоту 101.8 MHz',
      '3. Нажмите красную кнопку [ ПЕРЕДАЧА ]'
    ];
  } else if (state.rescuePending) {
    title = 'ОПЕРАЦИЯ СПАСЕНИЯ';
    steps = [
      '• Координаты переданы спасателям',
      '• Снегоход уже в пути к пострадавшему',
      '• Ожидайте подтверждения по 91.4 MHz...'
    ];
  } else if (state.tasksRevealed?.sos && !state.touristRescued) {
    title = 'СОБЫТИЕ: СИГНАЛ SOS (91.4)';
    steps = state.discoveredFreqs.has('tourist')
      ? [
          '1. Ориентир услышан на 91.4 MHz',
          '2. Откройте [ КАРТУ ] и выберите квадрат',
          '3. Нажмите «ПЕРЕДАТЬ КООРДИНАТЫ»'
        ]
      : [
          '1. Откройте [ ПРИЁМНИК ] на столе',
          '2. Поймайте частоту 91.4 MHz',
          '3. Услышьте ориентир и отметьте на [ КАРТЕ ]'
        ];
  } else if (state.tasksRevealed?.anomaly && !state.anomalyFound) {
    const aCode = NIGHT_CONFIGS[Math.min(5, state.night)].anomalyCode || '031';
    title = 'ПЕЛЕНГ АНОМАЛИИ 99.3 MHz';
    steps = state.discoveredFreqs.has('numbers')
      ? [
          `1. Код «${aCode}» услышан — найдите его в [ ЖУРНАЛЕ ] / на Доске`,
          '2. Узнайте квадрат по таблице и откройте [ КАРТУ ]',
          '3. Отметьте квадрат и нажмите «ПЕРЕДАТЬ КООРДИНАТЫ»'
        ]
      : [
          `1. Поймайте 99.3 MHz и услышьте 3-значный код (${aCode})`,
          '2. Найдите этот код в таблице Журнала / на Доске',
          '3. Отметьте квадрат на Карте, чтобы запеленговать источник'
        ];
  } else {
    title = 'ДЕЖУРНЫЕ ЗАДАЧИ';
    const nextSteps = getStarterTasksForNight(state.night)
      .filter(t => !t.done)
      .map(t => t.guideStep);
    steps = nextSteps.length > 0 ? nextSteps : ['Ожидайте новый сигнал в тайге...'];
  }

  return {
    title,
    steps,
    tasks: status.tasks,
    doneCount: status.doneCount,
    totalCount: status.totalCount,
    canSignOff: status.canSignOff
  };
}
