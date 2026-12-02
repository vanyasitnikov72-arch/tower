/* === ADMIN PANEL LOGIC (удалить перед публикацией) === */
let adminPanelOpen = false;
function setWeatherAdmin(key) {
  const cfg = applyWeather(key);
  if (!cfg) return;
  showToast(`АДМИН: погода → ${cfg.name} (${cfg.tempBase}°C, ${cfg.windBase} м/с, ${cfg.pressBase} мм)`);
  updateAdminStatus();
}

function updateAdminStatus() {
  if (!ENABLE_ADMIN_PANEL || !adminPanelOpen) return;
  const el = document.getElementById('adminStatusLine');
  if (!el) return;
  const wName = WEATHER_TYPES[state.weather] ? WEATHER_TYPES[state.weather].name : state.weather;
  const flareTxt = state.flare.active ? `ДА (${state.flare.cell}, ${Math.ceil(state.flare.timer)}с)` : 'нет';
  const smokeTxt = state.smoke.active ? `ДА (${state.smoke.cell}, ${Math.ceil(state.smoke.timer)}с)` : 'нет';
  const planeTxt = state.plane.active ? (state.plane.served ? 'ДА (обслужен)' : 'ДА (101.8)') : 'нет';
  const iceTxt = state.sensorsIced ? 'ДА' : 'нет';
  el.textContent =
    `Погода: ${state.weather} (${wName}) | ${state.weatherTemp}°C · ${state.weatherWind} м/с · ${state.weatherPressure} мм\n` +
    `Ракета: ${flareTxt} | Дым: ${smokeTxt} | Борт: ${planeTxt} | Лёд: ${iceTxt}`;
}

function toggleAdminPanel(forceState) {
  if (!ENABLE_ADMIN_PANEL) return;
  const panel = document.getElementById('adminPanel');
  if (!panel) return;
  adminPanelOpen = typeof forceState === 'boolean' ? forceState : !adminPanelOpen;
  panel.style.display = adminPanelOpen ? 'block' : 'none';
  if (adminPanelOpen) updateAdminStatus();
}

if (ENABLE_ADMIN_PANEL) {
  const btnAdmin = document.getElementById('btnAdmin');
  const btnAdminClose = document.getElementById('btnAdminClose');
  if (btnAdmin) {
    btnAdmin.style.display = 'inline-block';
    btnAdmin.addEventListener('click', () => toggleAdminPanel());
  }
  if (btnAdminClose) {
    btnAdminClose.addEventListener('click', () => toggleAdminPanel(false));
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'F9') {
      e.preventDefault();
      toggleAdminPanel();
    }
  });

  document.querySelectorAll('[data-admin-weather]').forEach((btn) => {
    btn.addEventListener('click', () => setWeatherAdmin(btn.dataset.adminWeather));
  });

  document.querySelectorAll('[data-admin-night]').forEach((btn) => {
    btn.addEventListener('click', () => startNight(Number(btn.dataset.adminNight)));
  });

  const adminActions = {
    flare: () => triggerFlare(),
    smoke: () => triggerSmoke(),
    plane: () => triggerPlane(),
    icing: () => triggerIcing(),
    wolf: () => { audio.playWolfHowl(); showToast('АДМИН: далёкий волчий вой в тайге.'); },
    resetEvents: () => {
      state.flare.active = false;
      state.smoke.active = false;
      state.plane.active = false;
      state.sensorsIced = false;
  state.candleOut = false;
  state.radioTubeLoose = false;
  state.stoveDraft = 'open';
      showToast('АДМИН: все активные события сброшены.');
    },
    heat100: () => { state.heat = 100; showToast('АДМИН: тепло 100%.'); },
    heat20: () => { state.heat = 20; showToast('АДМИН: тепло 20%.'); },
    cozy100: () => { state.cozy = 100; showToast('АДМИН: сытость 100%.'); },
    plusHour: () => { state.shiftElapsedSec += 120; showToast('АДМИН: +1 игровой час.'); },
    allFreqs: () => {
      STATIONS.forEach((st) => state.discoveredFreqs.add(st.id));
      showToast(`АДМИН: открыты все частоты (${state.discoveredFreqs.size}/${STATIONS.length}).`);
    },
    rescueTourist: () => {
      state.touristRescued = true;
      state.discoveredFreqs.add('tourist');
      addJournalEntry('91.4', 'Спасение туриста', 'Турист в секторе Б-2 найден, жёлтый фонарь 031 получен.');
      showToast('АДМИН: турист спасён (фонарь 031 выдан).');
    },
    anomalyG4: () => {
      state.anomalyFound = true;
      state.discoveredFreqs.add('anomaly');
      addJournalEntry('99.3', 'Аномалия (Г-4)', 'В ночной тайге за окном вспыхнул таинственный бирюзовый огонёк.');
      showToast('АДМИН: аномалия Г-4 зафиксирована.');
    },
    servePelmeni: () => {
      state.microRunning = false;
      state.microHasBowl = false;
      state.microTimer = 0;
      state.plateReady = true;
      showToast('АДМИН: горячие пельмени поданы на стол.');
    },
    openReport: () => {
      if (typeof openReportModal === 'function') openReportModal();
      else openCloseup('report');
      showToast('АДМИН: открыт рапорт смены.');
    },
    openCassette: () => {
      openCloseup('cassette');
      showToast('АДМИН: открыт кассетный магнитофон.');
    },
    breakdown: () => {
      state.candleOut = true;
      state.radioTubeLoose = true;
      showToast('АДМИН: поломка (свеча погасла, лампа 6Е5С отошла).');
    },
    testAd: () => {
      AdManager.showRewarded('Тест SDK', () => {
        audio.sfxSuccess();
        showToast('АДМИН: тест рекламы завершён, награда получена!');
      });
    },
    toggleView: () => {
      if (state.closeup) closeCloseup();
      switchView(state.view === 'cabin' ? 'balcony' : 'cabin');
    },
    toggleLamp: () => toggleLamp(),
    openChoiceN4: () => {
      toggleAdminPanel(false);
      if (state.closeup) closeCloseup();
      openNight4ChoiceModal();
    },
    trigger972: () => {
      if (state.night < 5) startNight(5);
      state.radioPower = true;
      setFrequency(97.2);
      openCloseup('radio');
      toggleAdminPanel(false);
      showToast('АДМИН: включена частота 97.2 MHz (перехват).');
    },
    endingA: () => {
      toggleAdminPanel(false);
      campaignSave.anomalyChoice = 'reported';
      state.n5AlertSent = false;
      openEndingModal();
    },
    endingB1: () => {
      toggleAdminPanel(false);
      campaignSave.anomalyChoice = 'kept';
      state.n5AlertSent = true;
      openEndingModal();
    },
    endingB2: () => {
      toggleAdminPanel(false);
      campaignSave.anomalyChoice = 'kept';
      state.n5AlertSent = false;
      openEndingModal();
    }
  };

  document.querySelectorAll('[data-admin-act]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fn = adminActions[btn.dataset.adminAct];
      if (fn) {
        fn();
        updateAdminStatus();
      }
    });
  });
}
/* === /ADMIN PANEL LOGIC === */

// ---------- 11. ГЛАВНЫЙ ЦИКЛ (60 FPS) ----------
const heatBar = document.getElementById('heatBar');
const heatVal = document.getElementById('heatVal');
const cozyBar = document.getElementById('cozyBar');
const cozyVal = document.getElementById('cozyVal');
const clockVal = document.getElementById('clockVal');

let lastTime = performance.now();
