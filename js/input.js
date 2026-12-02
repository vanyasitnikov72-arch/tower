let toastTimer = null;
function showToast(msg) {
  toastBox.textContent = msg;
  toastBox.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastBox.classList.remove('show'), 3300);
}

let eventAlertTimer = null;
function showEventAlert(title, body, badge = 'НОВОЕ СОБЫТИЕ · ДОБАВЛЕНО В ЖУРНАЛ') {
  const el = document.getElementById('eventAlert');
  if (!el) {
    showToast(`${title}: ${body}`);
    return;
  }
  const bEl = document.getElementById('eventAlertBadge');
  const tEl = document.getElementById('eventAlertTitle');
  const bodyEl = document.getElementById('eventAlertBody');
  if (bEl) bEl.textContent = badge;
  if (tEl) tEl.textContent = title;
  if (bodyEl) bodyEl.textContent = body;
  el.classList.add('show');
  if (typeof audio !== 'undefined' && audio.sfxClick) audio.sfxClick();
  clearTimeout(eventAlertTimer);
  eventAlertTimer = setTimeout(() => el.classList.remove('show'), 5600);
}


function openCloseup(type) {
  state.closeup = type;
  state.cuHover = null;
  state.draggingKnob = null;
  const dim = CLOSEUP_DIMS[type];
  cuCanvas.width = dim.w;
  cuCanvas.height = dim.h;
  cctx.imageSmoothingEnabled = false;

  stageWrap.classList.add('in-closeup');
  closeupOverlay.classList.add('open');
  hoverHint.classList.remove('visible');
  closeupHint.textContent = '';

  closeupSubtitles.classList.toggle('visible', type === 'radio');
  reportActions.classList.toggle('visible', type === 'report');
  if (type === 'report') PlatformAPI.gameplayStop();

  if (type === 'fridge') { state.fridgeOpen = true; audio.sfxFridge(); }
  else if (type === 'map' || type === 'journal' || type === 'meteo' || type === 'board') audio.sfxPaper();
  else audio.sfxClick();
}

function closeCloseup() {
  if (!state.closeup) return;
  if (state.closeup === 'fridge') state.fridgeOpen = false;
  state.closeup = null;
  state.cuHover = null;
  state.draggingKnob = null;
  stageWrap.classList.remove('in-closeup');
  closeupOverlay.classList.remove('open');
}

document.getElementById('btnStepBack').addEventListener('click', () => { audio.sfxClick(); closeCloseup(); });
document.getElementById('btnCloseReport').addEventListener('click', () => { audio.sfxClick(); closeCloseup(); });
closeupOverlay.addEventListener('click', (e) => { if (e.target === closeupOverlay) closeCloseup(); });

function getCanvasPos(el, evt, w, h) {
  const rect = el.getBoundingClientRect();
  const aspect = w / h;
  const rAspect = rect.width / rect.height;
  let dw = rect.width, dh = rect.height, ox = 0, oy = 0;
  if (rAspect > aspect) { dw = rect.height * aspect; ox = (rect.width - dw) / 2; }
  else { dh = rect.width / aspect; oy = (rect.height - dh) / 2; }
  return { x: ((evt.clientX - rect.left - ox) / dw) * w, y: ((evt.clientY - rect.top - oy) / dh) * h };
}

function setFrequency(val) {
  const clamped = Math.max(88.0, Math.min(108.0, Math.round(val * 20) / 20));
  if (clamped !== state.freq) {
    state.freq = clamped;
    audio.sfxVernier();
  }
}

// Взаимодействие с Close-Up Canvas
cuCanvas.addEventListener('mousemove', (e) => {
  if (!state.closeup) return;
  const dim = CLOSEUP_DIMS[state.closeup];
  const pos = getCanvasPos(cuCanvas, e, dim.w, dim.h);

  if (state.draggingKnob === 'dial') {
    const freq = 88 + ((pos.x - 56) / 364) * 20;
    setFrequency(freq);
    return;
  }
  if (state.draggingKnob === 'tune') {
    const delta = (e.clientX - state.dragStartX) - (e.clientY - (state.dragStartY || e.clientY));
    const step = state.radioFine ? 0.05 : 0.2;
    setFrequency(state.dragStartVal + Math.round(delta / 5) * step);
    return;
  }
  if (state.draggingKnob === 'vol') {
    const delta = (e.clientX - state.dragStartX) - (e.clientY - (state.dragStartY || e.clientY));
    state.radioVolume = Math.max(0, Math.min(1, state.dragStartVal + delta / 100));
    return;
  }

  let found = null;
  for (const ctrl of getCloseupControls()) {
    if (pos.x >= ctrl.x && pos.x <= ctrl.x + ctrl.w && pos.y >= ctrl.y && pos.y <= ctrl.y + ctrl.h) {
      found = ctrl; break;
    }
  }
  state.cuHover = found;
  cuCanvas.style.cursor = found ? (found.id === 'tune' || found.id === 'vol' || found.id === 'dial' ? 'ew-resize' : 'pointer') : 'default';
  closeupHint.textContent = found ? found.hint : '';
});

cuCanvas.addEventListener('mousedown', (e) => {
  if (!state.closeup || !state.cuHover) return;
  if (state.closeup === 'radio' && (state.cuHover.id === 'tune' || state.cuHover.id === 'vol' || state.cuHover.id === 'dial')) {
    state.draggingKnob = state.cuHover.id;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.dragStartVal = state.cuHover.id === 'tune' ? state.freq : state.radioVolume;
    if (state.cuHover.id === 'dial') {
      const dim = CLOSEUP_DIMS[state.closeup];
      const pos = getCanvasPos(cuCanvas, e, dim.w, dim.h);
      setFrequency(88 + ((pos.x - 56) / 364) * 20);
    }
  }
});

window.addEventListener('mouseup', () => { state.draggingKnob = null; });

function handleCloseupClick() {
  if (!state.closeup || !state.cuHover) return;
  const id = state.cuHover.id;

  if (state.closeup === 'radio') {
    if (id === 'pwr') { state.radioPower = !state.radioPower; audio.sfxToggle(); }
    else if (id === 'fine') { state.radioFine = !state.radioFine; audio.sfxToggle(); showToast(state.radioFine ? 'Точная настройка: шаг 0.05 MHz' : 'Обычная настройка: шаг 0.2 MHz'); }
    else if (id === 'squelch') { state.radioSquelch = !state.radioSquelch; audio.sfxToggle(); showToast(state.radioSquelch ? 'Шумодав включён' : 'Шумодав выключен'); }
    else if (id === 'freq_down') {
      const step = state.radioFine ? 0.05 : 0.2;
      setFrequency(state.freq - step);
    } else if (id === 'freq_up') {
      const step = state.radioFine ? 0.05 : 0.2;
      setFrequency(state.freq + step);
    }
    else if (id === 'tube') {
      if (state.radioTubeLoose) {
        state.radioTubeLoose = false;
        audio.sfxToggle();
        showToast('Лампа 6Е5С поправлена — сигнал стабилизировался!');
      } else {
        audio.sfxClick();
        showToast('Лампа 6Е5С установлена плотно.');
      }
    }
    else if (id === 'ptt') {
      audio.sfxToggle();
      state.pttPressed = true;
      setTimeout(() => { state.pttPressed = false; }, 180);
      const sig = getSignalInfo(state.freq);
      if (state.radioPower && sig.station && sig.station.id === 'mikhalych' && sig.quality > 0.6) {
        if (!state.repliedMikhalych) {
          audio.sfxSuccess();
          state.repliedMikhalych = true;
          state.activeLineIndex = 0;
          state.revealChars = 0;
          showToast('Вы вышли на связь с Михалычем на Вышке № 7!');
        }
      } else if (state.radioPower && ((sig.station && sig.station.id === 'plane' && sig.quality > 0.6) || (!state.plane.active && Math.abs(state.freq - 101.8) <= 0.35))) {
        if (!state.plane.active) {
          showToast('Борт Ан-2 сейчас вне зоны видимости.');
        } else if (state.plane.served) {
          showToast('Метеосводка уже передана борту Ан-2.');
        } else if (!state.weatherLoggedCurrent) {
          audio.sfxToggle();
          showToast('Сначала снимите показания на балконе и запишите метеосводку!');
        } else {
          state.plane.served = true;
          state.planesServed++;
          state.cozy = Math.min(100, state.cozy + 15);
          addJournalEntry('ЭФИР', 'Борт Ан-2 «Тайга-04»', 'Передана актуальная метеосводка с балкона.');
          audio.sfxSuccess();
          showToast('Борт Ан-2 принял метеосводку! +15% к уюту.');
        }
      } else if (state.radioPower && sig.station && sig.station.id === 'weather' && sig.quality > 0.6 && state.night === 5 && state.n5CovertHeard) {
        if (!state.n5AlertSent) {
          audio.sfxSuccess();
          state.n5AlertSent = true;
          state.activeLineIndex = 0;
          state.revealChars = 0;
          state.lastVoiceLineKey = null;
          addJournalEntry('95.8', 'ТРЕВОГА ПЕРЕДАНА В ЛЕСХОЗ', 'Опергруппа и вертолёт вылетели к Посту № 11.');
          showEventAlert('ТРЕВОГА ПЕРЕДАНА В ЛЕСХОЗ', 'Лесхоз принял сигнал бедствия! Опергруппа и борт вылетели к Посту № 11 — держитесь до рассвета (05:00)!', '95.8 MHz · ЭКСТРЕННАЯ СВЯЗЬ');
          showToast('Сигнал тревоги передан на 95.8 MHz!');
        } else {
          showToast('Опергруппа лесхоза уже в пути к вышке!');
        }
      } else {
        showToast('Кнопка ПЕРЕДАЧА работает на 88.6 (Михалыч), 95.8 (тревога) и 101.8 (Борт Ан-2).');
      }
    }
  } else if (state.closeup === 'map') {
    if (id.startsWith('cell:')) {
      const coord = id.split(':')[1];
      audio.sfxPin();
      state.pinnedCell = (state.pinnedCell === coord) ? null : coord;
    } else if (id === 'ad_bearing') {
      audio.sfxClick();
      AdManager.showRewarded('Пеленг Вышки № 7', () => {
        const nCfg = NIGHT_CONFIGS[Math.min(5, state.night)];
        const sos = nCfg.sosCell;
        const anom = nCfg.anomalyCell || 'Г-4';
        const msg = state.flare.active
          ? `Ракета в секторе ${state.flare.cell[0]}`
          : state.smoke.active
            ? `Дым в секторе ${state.smoke.cell[0]}`
            : !state.touristRescued
              ? `SOS в кв. ${sos} (91.4 MHz)`
              : `Аномалия в кв. ${anom} (99.3 MHz)`;
        audio.sfxSuccess();
        showToast('ПЕЛЕНГ ВЫШКИ № 7: ' + msg);
      });
    } else if (id === 'transmit') {
      transmitMapCoord();
    }
  } else if (state.closeup === 'journal' && id === 'stamp') {
    const taskStatus = getShiftTaskStatus();
    if (!state.shiftSigned && !taskStatus.canSignOff) {
      audio.sfxClick();
      if (taskStatus.remainingCount > 0) {
        const missing = taskStatus.remaining.slice(0, 2).map(t => t.short).join(' и ');
        showToast(`Смену нельзя сдать: осталось ${missing}.`);
      } else {
        showToast('Смену нельзя сдать: дождитесь лесного события на смене.');
      }
      return;
    }
    audio.sfxStamp();
    state.shiftSigned = true;
    setTimeout(() => openReportModal(), 260);
  } else if (state.closeup === 'stove') {
    if (id === 'door') {
      audio.sfxToggle();
      state.stoveDoorOpen = !state.stoveDoorOpen;
    } else if (id === 'draft') {
      audio.sfxToggle();
      state.stoveDraft = state.stoveDraft === 'open' ? 'slow' : 'open';
      showToast(state.stoveDraft === 'slow' ? 'Заслонка в режиме ТЛЕНИЕ: тепло расходуется на 45% медленнее.' : 'Заслонка ОТКРЫТА: тяга усилена.');
    } else if (id === 'ad_supply') {
      audio.sfxClick();
      AdManager.showRewarded('Снабжение Ми-2', () => {
        state.heat = Math.min(100, state.heat + 45);
        state.plateReady = true;
        state.hasSweetTea = true;
        audio.sfxSuccess();
        showToast('СБРОС ГРУЗА МИ-2: +45% тепла, пельмени и сгущёнка доставлены!');
      });
    } else if (id === 'log') {
      audio.sfxWood();
      state.stoveDoorOpen = true;
      state.heat = Math.min(100, state.heat + 25);
      state.logsThrown++;
      for (let i = 0; i < 18; i++) {
        state.cuSparks.push({ x: 110 + Math.random() * 80, y: 140 + Math.random() * 20, vx: (Math.random() - 0.5) * 90, vy: -50 - Math.random() * 90, life: 0.4 + Math.random() * 0.4 });
      }
      showToast('Берёзовое полено затрещало в топке! +25% к теплу.');
    }
  } else if (state.closeup === 'microwave') {
    if (id === 'openBtn') {
      if (state.microRunning) { showToast('Сначала дождитесь окончания разогрева!'); return; }
      audio.sfxToggle();
      state.microOpen = !state.microOpen;
      if (state.microOpen && state.microCooked) {
        showToast('Дверца открыта! Кликните по горячим пельменям, чтобы поставить их на стол.');
      }
    } else if (id === 'chamber') {
      if (state.microCooked) {
        if (!state.microOpen) {
          audio.sfxClick();
          showToast('Сначала нажмите «ОТКРЫТЬ», чтобы открыть дверцу микроволновки!');
          return;
        }
        audio.sfxClick();
        state.microCooked = false;
        state.microHasBowl = false;
        state.microOpen = false;
        state.plateReady = true;
        closeCloseup();
        showToast('Горячие пельмени поставлены на стол! Кликните по тарелке, чтобы поужинать.');
      } else if (state.holdingFood) {
        audio.sfxMicroBeep();
        state.holdingFood = false;
        state.microHasBowl = true;
        state.microCooked = false;
        state.microOpen = false;
        showToast('Миска с пельменями внутри! Нажмите «СТАРТ».');
      }
    } else if (id === 'startBtn') {
      if (state.microRunning) return;
      if (state.microCooked) {
        showToast('Пельмени уже разогреты! Откройте дверцу и заберите их на стол.');
        return;
      }
      if (!state.microHasBowl) {
        audio.sfxMicroBeep();
        showToast('Внутри пусто! Возьмите пельмени из мини-холодильника.');
        return;
      }
      audio.sfxMicroBeep();
      state.microOpen = false;
      state.microRunning = true;
      state.microTimer = 6.0;
      showToast('Разогрев запущен (6 сек)...');
    }
  } else if (state.closeup === 'fridge') {
    if (id === 'milk') {
      state.hasSweetTea = true;
      audio.sfxClick();
      showToast('Сгущёнка добавлена в чай! Следующий глоток согреет сильнее.');
    } else if (id === 'pelmeni') {
      audio.sfxClick();
      state.holdingFood = true;
      closeCloseup();
      showToast('Вы взяли пельмени! Кликните по микроволновке сверху.');
    } else if (id === 'sandwich') {
      audio.sfxEat();
      state.cozy = Math.min(100, state.cozy + 14);
      state.mealsEaten++;
      state.hasCrumbs = true;
      closeCloseup();
      showToast('Вкусный бутерброд с сыром! +14% к уюту. Взяты хлебные крошки для птиц на балконе.');
    }
  } else if (state.closeup === 'meteo') {
    if (id.startsWith('weather:')) {
      state.meteoForm.weather = id.split(':')[1];
      audio.sfxClick();
    } else if (id === 'temp-') {
      state.meteoForm.temp = Math.max(-35, Math.min(0, state.meteoForm.temp - 1));
      audio.sfxClick();
    } else if (id === 'temp+') {
      state.meteoForm.temp = Math.max(-35, Math.min(0, state.meteoForm.temp + 1));
      audio.sfxClick();
    } else if (id === 'wind-') {
      state.meteoForm.wind = Math.max(0, Math.min(35, state.meteoForm.wind - 1));
      audio.sfxClick();
    } else if (id === 'wind+') {
      state.meteoForm.wind = Math.max(0, Math.min(35, state.meteoForm.wind + 1));
      audio.sfxClick();
    } else if (id === 'press-') {
      state.meteoForm.pressure = Math.max(710, Math.min(780, state.meteoForm.pressure - 1));
      audio.sfxClick();
    } else if (id === 'press+') {
      state.meteoForm.pressure = Math.max(710, Math.min(780, state.meteoForm.pressure + 1));
      audio.sfxClick();
    } else if (id === 'submit') {
      const f = state.meteoForm;
      const valid = (
        f.weather === state.weather &&
        Math.abs(f.temp - state.weatherTemp) <= 2 &&
        Math.abs(f.wind - state.weatherWind) <= 2 &&
        Math.abs(f.pressure - state.weatherPressure) <= 4
      );
      if (valid) {
        state.weatherLoggedCurrent = true;
        state.meteoReports++;
        state.cozy = Math.min(100, state.cozy + 8);
        addJournalEntry('МЕТЕО', WEATHER_TYPES[state.weather].name, `T: ${f.temp}°C, ветер ${f.wind} м/с, ${f.pressure} мм`);
        audio.sfxStamp();
        audio.sfxSuccess();
        showToast('МЕТЕОСВОДКА ПРИНЯТА: данные записаны в журнал. +8% к уюту.');
      } else {
        audio.sfxToggle();
        showToast('Данные не совпадают! Проверьте приборы на балконе (ТЕРМОМЕТР, АНЕМОМЕТР, БАРОМЕТР) и небо.');
      }
    }
  } else if (state.closeup === 'cassette') {
    if (id === 'play') {
      state.cassettePlaying = !state.cassettePlaying;
      audio.sfxToggle();
    } else if (id.startsWith('track:')) {
      const idx = Number(id.split(':')[1]);
      const unlocked = state.night >= 4 || campaignSave.trophies.includes('cassette') || state.bonusCassetteUnlocked;
      if (idx === 3 && !unlocked) {
        audio.sfxClick();
        AdManager.showRewarded('Бонусная кассета Архив-74', () => {
          state.bonusCassetteUnlocked = true;
          state.cassetteTrack = 3;
          state.cassettePlaying = true;
          audio.sfxSuccess();
          showToast('Бонусная кассета «Архив-74» разблокирована на смену!');
        });
      } else {
        state.cassetteTrack = idx;
        state.cassettePlaying = true;
        audio.sfxToggle();
        showToast(`Кассета: ${CASSETTE_TRACKS[idx].title}`);
      }
    }
  }
}

cuCanvas.addEventListener('click', handleCloseupClick);

let cuTouchMoved = false;
let cuTouchStartX = 0;
let cuTouchStartY = 0;

cuCanvas.addEventListener('touchstart', (e) => {
  if (!state.closeup || !e.touches || !e.touches[0]) return;
  e.preventDefault();
  const touch = e.touches[0];
  cuTouchMoved = false;
  cuTouchStartX = touch.clientX;
  cuTouchStartY = touch.clientY;
  const dim = CLOSEUP_DIMS[state.closeup];
  const pos = getCanvasPos(cuCanvas, touch, dim.w, dim.h);
  let found = null;
  for (const ctrl of getCloseupControls()) {
    if (pos.x >= ctrl.x && pos.x <= ctrl.x + ctrl.w && pos.y >= ctrl.y && pos.y <= ctrl.y + ctrl.h) {
      found = ctrl; break;
    }
  }
  state.cuHover = found;
  closeupHint.textContent = found ? found.hint : '';
  if (state.closeup === 'radio' && found && (found.id === 'tune' || found.id === 'vol' || found.id === 'dial')) {
    state.draggingKnob = found.id;
    state.dragStartX = touch.clientX;
    state.dragStartY = touch.clientY;
    state.dragStartVal = found.id === 'tune' ? state.freq : state.radioVolume;
    if (found.id === 'dial') {
      setFrequency(88 + ((pos.x - 56) / 364) * 20);
    }
  }
}, { passive: false });

cuCanvas.addEventListener('touchmove', (e) => {
  if (!state.closeup || !e.touches || !e.touches[0]) return;
  e.preventDefault();
  const touch = e.touches[0];
  if (Math.hypot(touch.clientX - cuTouchStartX, touch.clientY - cuTouchStartY) > 6) {
    cuTouchMoved = true;
  }
  if (state.draggingKnob === 'dial') {
    const dim = CLOSEUP_DIMS[state.closeup];
    const pos = getCanvasPos(cuCanvas, touch, dim.w, dim.h);
    setFrequency(88 + ((pos.x - 56) / 364) * 20);
    return;
  }
  if (state.draggingKnob === 'tune') {
    const delta = (touch.clientX - state.dragStartX) - (touch.clientY - (state.dragStartY || touch.clientY));
    const step = state.radioFine ? 0.05 : 0.2;
    setFrequency(state.dragStartVal + Math.round(delta / 5) * step);
    return;
  }
  if (state.draggingKnob === 'vol') {
    const delta = (touch.clientX - state.dragStartX) - (touch.clientY - (state.dragStartY || touch.clientY));
    state.radioVolume = Math.max(0, Math.min(1, state.dragStartVal + delta / 100));
  }
}, { passive: false });

cuCanvas.addEventListener('touchend', (e) => {
  if (!state.closeup) return;
  e.preventDefault();
  const wasDragging = Boolean(state.draggingKnob);
  state.draggingKnob = null;
  if (!wasDragging && !cuTouchMoved && state.cuHover) {
    handleCloseupClick();
  }
}, { passive: false });

cuCanvas.addEventListener('dblclick', () => {
  if (state.closeup === 'map' && state.cuHover && state.cuHover.id.startsWith('cell:')) {
    state.pinnedCell = state.cuHover.id.split(':')[1];
    transmitMapCoord();
  }
});

cuCanvas.addEventListener('wheel', (e) => {
  if (state.closeup !== 'radio') return;
  e.preventDefault();
  if (state.cuHover && state.cuHover.id === 'vol') {
    state.radioVolume = Math.max(0, Math.min(1, state.radioVolume + (e.deltaY > 0 ? -0.06 : 0.06)));
  } else {
    const step = state.radioFine ? 0.05 : 0.2;
    setFrequency(state.freq + (e.deltaY > 0 ? -step : step));
  }
}, { passive: false });

function transmitMapCoord() {
  if (!state.pinnedCell) { showToast('Сначала воткните красную кнопку в нужный квадрат.'); return; }
  const nCfg = NIGHT_CONFIGS[Math.min(5, state.night)];
  const targetSos = nCfg.sosCell;
  const targetAnomaly = nCfg.anomalyCell || 'Г-4';
  const aCode = nCfg.anomalyCode || '031';
  const aNote = nCfg.anomalyNote || 'В ночной тайге вспыхнул таинственный бирюзовый огонёк.';

  if (state.flare.active && state.pinnedCell[0] === state.flare.cell[0]) {
    state.flare.active = false;
    state.flaresReported++;
    state.cozy = Math.min(100, state.cozy + 12);
    addJournalEntry('НАБЛЮДЕНИЕ', 'Сигнальная ракета (' + state.pinnedCell + ')', 'Координаты вспышки переданы в лесхоз.');
    audio.sfxSuccess();
    showToast('ДОКЛАД ПРИНЯТ (Лесхоз): группа выехала в сектор ' + state.pinnedCell[0] + '. Ожидайте сводку по эфиру!');
  } else if (state.smoke.active && state.pinnedCell[0] === state.smoke.cell[0]) {
    state.smoke.active = false;
    state.smokesReported++;
    state.cozy = Math.min(100, state.cozy + 12);
    addJournalEntry('НАБЛЮДЕНИЕ', 'Дым в тайге (' + state.pinnedCell + ')', 'Очаг костра передан в лесхоз.');
    audio.sfxSuccess();
    showToast('ДОКЛАД ПРИНЯТ (Лесхоз): очаг дыма в секторе ' + state.pinnedCell[0] + ' взят на контроль!');
  } else if (state.tasksRevealed?.sos && !state.touristRescued && state.discoveredFreqs.has('tourist') && state.pinnedCell === targetSos) {
    if (state.rescuePending) { showToast(`Спасатели уже едут в квадрат ${targetSos}.`); return; }
    audio.sfxSuccess();
    state.rescuePending = true;
    state.rescueTimer = 6.0;
    showToast(`Координаты ${targetSos} переданы! Снегоход спасателей выехал на перехват...`);
    closeCloseup();
  } else if (state.tasksRevealed?.anomaly && state.discoveredFreqs.has('numbers') && state.pinnedCell === targetAnomaly) {
    if (state.anomalyFound) { showToast(`Сектор ${targetAnomaly} уже отмечен.`); return; }
    audio.sfxSuccess();
    state.anomalyFound = true;
    const clue = NIGHT_CLUES[Math.min(5, state.night)];
    if (clue) {
      if (!Array.isArray(campaignSave.clues)) campaignSave.clues = [];
      if (!campaignSave.clues.includes(state.night)) {
        campaignSave.clues.push(state.night);
        saveCampaign();
      }
      addJournalEntry('99.3', clue.title, clue.text);
    } else {
      addJournalEntry('99.3', `Пеленг ${aCode} (${targetAnomaly})`, aNote);
    }
    closeCloseup();
    if (state.night === 4) {
      openNight4ChoiceModal();
    } else if (clue) {
      showEventAlert(clue.title, clue.text, '99.3 MHz · АРХИВ ПОСТА № 11');
      showToast(`Пеленг ${targetAnomaly} принят! Улика добавлена в журнал.`);
    } else {
      showToast(`Пеленг ${targetAnomaly} принят! ${aNote}`);
    }
  } else {
    audio.sfxClick();
    const activeTarget = state.flare.active ? state.flare.cell
      : state.smoke.active ? state.smoke.cell
      : (state.tasksRevealed?.sos && !state.touristRescued) ? targetSos
      : (state.tasksRevealed?.anomaly && !state.anomalyFound) ? targetAnomaly
      : null;
    if (activeTarget) {
      const [pCol, pRow] = state.pinnedCell.split('-');
      const [tCol, tRow] = activeTarget.split('-');
      const dc = MAP_COLS.indexOf(tCol) - MAP_COLS.indexOf(pCol);
      const dr = Number(tRow) - Number(pRow);
      const dirs = [];
      if (dc < 0) dirs.push('левее');
      if (dc > 0) dirs.push('правее');
      if (dr < 0) dirs.push('выше');
      if (dr > 0) dirs.push('ниже');
      const dirText = dirs.length ? dirs.join(' и ') : 'рядом';
      showToast(`В ${state.pinnedCell} чисто. Ищите ${dirText} (проверьте сектор с балкона или эфир).`);
    } else {
      showToast(`В квадрате ${state.pinnedCell} сейчас тихо. Проверьте балкон или переслушайте радио.`);
    }
  }
}

// Скачивание открытки PNG
document.getElementById('btnDownloadPng').addEventListener('click', () => {
  audio.sfxSuccess();
  const link = document.createElement('a');
  link.download = 'vyshka_11_raport.png';
  link.href = cuCanvas.toDataURL('image/png');
  link.click();
  showToast('Открытка «vyshka_11_raport.png» скачана!');
});

// Переход к следующей смене из рапорта
document.getElementById('btnNextNight').addEventListener('click', () => {
  audio.sfxSuccess();
  const nightIdx = Math.min(5, state.night);
  if (nightIdx === 4) {
    if (state.anomalyFound) {
      campaignSave.anomalyChoice = 'reported';
    } else if (!campaignSave.anomalyChoice) {
      campaignSave.anomalyChoice = 'kept';
    }
  }
  if (!campaignSave.completedNights.includes(nightIdx)) {
    campaignSave.completedNights.push(nightIdx);
  }
  const reward = NIGHT_CONFIGS[nightIdx]?.rewardTrophy;
  if (reward && !campaignSave.trophies.includes(reward)) {
    campaignSave.trophies.push(reward);
  }
  const nextNight = Math.min(5, state.night + 1);
  campaignSave.currentNight = nextNight;
  saveCampaign();
  closeCloseup();
  AdManager.showInterstitial(() => {
    startNight(state.night + 1);
  });
});

function switchView(targetView) {
  audio.sfxDoor();
  state.view = targetView;
  state.viewFade = 1;
  state.hoveredHotspot = null;
  hoverHint.textContent = '';
  hoverHint.classList.remove('visible');
  canvas.style.cursor = 'default';

  const btnViewToggle = document.getElementById('btnViewToggle');
  const ambientHint = document.getElementById('ambientHint');
  if (btnViewToggle) {
    btnViewToggle.textContent = targetView === 'balcony' ? '[ В КАБИНУ ]' : '[ БАЛКОН ]';
    btnViewToggle.classList.toggle('accent', targetView === 'balcony');
  }
  if (ambientHint) {
    ambientHint.textContent = targetView === 'balcony'
      ? 'Нажмите на дверь или [ESC], чтобы вернуться в кабину'
      : 'Клик по предмету — приблизить';
  }
}

// ---------- 9. ВЗАИМОДЕЙСТВИЕ С КАБИНОЙ ----------
canvas.addEventListener('mousemove', (e) => {
  if (state.closeup) return;
  const pos = getCanvasPos(canvas, e, W, H);

  if (state.view === 'balcony') {
    const calmWeather = state.weather === 'clear' || state.weather === 'overcast' || state.weather === 'fog';
    let foundBalcony = null;
    for (const hs of BALCONY_HOTSPOTS) {
      if (hs.id === 'balcony_bird' && !calmWeather) continue;
      if (pos.x >= hs.x && pos.x <= hs.x + hs.w && pos.y >= hs.y && pos.y <= hs.y + hs.h) {
        foundBalcony = hs; break;
      }
    }
    state.hoveredHotspot = foundBalcony;
    if (foundBalcony) {
      canvas.style.cursor = 'pointer';
      hoverHint.textContent = getBalconyHint(foundBalcony.id);
      hoverHint.classList.add('visible');
    } else {
      canvas.style.cursor = 'default';
      hoverHint.classList.remove('visible');
    }
    return;
  }

  if (state.view !== 'cabin') return;
  let found = null;
  for (const hs of HOTSPOTS) {
    if (pos.x >= hs.x && pos.x <= hs.x + hs.w && pos.y >= hs.y && pos.y <= hs.y + hs.h) {
      found = hs; break;
    }
  }
  state.hoveredHotspot = found;
  if (found) {
    canvas.style.cursor = 'pointer';
    hoverHint.textContent = getHotspotHint(found.id);
    hoverHint.classList.add('visible');
  } else {
    canvas.style.cursor = 'default';
    hoverHint.classList.remove('visible');
  }
});

canvas.addEventListener('mouseleave', () => {
  state.hoveredHotspot = null;
  hoverHint.classList.remove('visible');
});

canvas.addEventListener('click', () => {
  if (state.closeup) return;

  if (state.view === 'balcony') {
    if (!state.hoveredHotspot) return;
    const bid = state.hoveredHotspot.id;
    if (bid === 'balcony_door') {
      switchView('cabin');
    } else if (bid === 'balcony_thermo') {
      audio.sfxClick();
      if (state.sensorsIced) {
        state.sensorsIced = false;
        showToast('Лёд сбит с уличных приборов. Показания снова точны.');
      } else {
        showToast(`ТЕРМОМЕТР: ${state.weatherTemp} °C`);
      }
    } else if (bid === 'balcony_anemometer') {
      audio.sfxClick();
      if (state.sensorsIced) {
        state.sensorsIced = false;
        showToast('Лёд сбит с уличных приборов. Показания снова точны.');
      } else {
        showToast(`АНЕМОМЕТР: ветер ${state.weatherWind} м/с (С-З)`);
      }
    } else if (bid === 'balcony_barometer') {
      audio.sfxClick();
      showToast(`БАРОМЕТР: ${state.weatherPressure} мм рт. ст.`);
    } else if (bid === 'balcony_bird') {
      if (state.hasCrumbs && !state.birdFed) {
        state.hasCrumbs = false;
        state.birdFed = true;
        state.cozy = Math.min(100, state.cozy + 10);
        audio.sfxSuccess();
        addJournalEntry('БАЛКОН', 'Гость на перилах', 'Покормил птицу хлебными крошками.');
        showToast('Птица склевала крошки с перил! +10% к уюту.');
      } else {
        audio.sfxClick();
        showToast('Птица греется на перилах, пока на улице тихо.');
      }
    } else if (bid === 'balcony_meteolog') {
      openCloseup('meteo');
    }
    return;
  }

  if (state.view !== 'cabin' || !state.hoveredHotspot) return;
  const id = state.hoveredHotspot.id;
  if (['radio', 'map', 'journal', 'stove', 'microwave', 'fridge', 'cassette', 'board'].includes(id)) {
    openCloseup(id);
  } else if (id === 'door') {
    switchView('balcony');
  } else if (id === 'lamp') {
    toggleLamp();
  } else if (id === 'oven') {
    audio.sfxSwitch();
    state.ovenOn = !state.ovenOn;
    if (state.ovenOn) { state.teaLevel = 100; showToast('Плита включена! Чайник закипает, стакан на столе пополнен.'); }
    else showToast('Плита выключена.');
  } else if (id === 'tea') {
    if (state.plateReady) {
      audio.sfxEat();
      state.plateReady = false;
      state.cozy = Math.min(100, state.cozy + 28);
      state.heat = Math.min(100, state.heat + 8);
      state.mealsEaten++;
      addJournalEntry('КУХНЯ', 'Горячий ужин', 'Пельмени и хвойный чай отлично согрели.');
      showToast('Горячие пельмени съедены! +28% к уюту и +8% к теплу.');
    } else if (state.teaLevel > 10) {
      audio.sfxSip();
      const hasThermos = campaignSave.trophies.includes('thermos');
      state.teaLevel = Math.max(0, state.teaLevel - (hasThermos ? 28 : 34));
      const baseBoost = state.hasSweetTea ? 20 : 12;
      const boost = hasThermos ? Math.round(baseBoost * 1.15) : baseBoost;
      const msg = state.hasSweetTea
        ? `Сладкий хвойный чай со сгущёнкой! +${boost}% к уюту.`
        : (hasThermos ? `Горячий чай из термоса согревает (+${boost}% к уюту).` : 'Горячий хвойный чай согревает.');
      state.hasSweetTea = false;
      state.cozy = Math.min(100, state.cozy + boost);
      state.teaDrunk++;
      showToast(msg);
    } else {
      audio.sfxClick();
      showToast('Стакан пуст — включите плиту с чайником справа.');
    }
  } else if (id === 'candle') {
    if (state.candleOut) {
      if (!state.touristRescued && !state.holdingMatch) {
        audio.sfxClick();
        showToast('Сначала возьмите спички в правом нижнем углу стола!');
        return;
      }
      state.candleOut = false;
      state.holdingMatch = false;
      audio.sfxMatch();
      showToast('Свеча на подоконнике снова зажжена.');
    } else {
      audio.sfxClick();
      showToast('Свеча ровно горит на подоконнике.');
    }
  } else if (id === 'flashlight') {
    if (state.touristRescued) {
      audio.sfxSwitch();
      state.flashlightOn = !state.flashlightOn;
      showToast(state.flashlightOn ? 'Жёлтый фонарь «031» включён.' : 'Фонарь «031» выключен.');
    } else if (state.candleOut) {
      audio.sfxMatch();
      state.holdingMatch = true;
      showToast('Вы чиркнули спичкой! Теперь кликните по погасшей свече на подоконнике.');
    } else {
      audio.sfxClick();
      showToast('Коробок спичек «Балабаново». Пригодится, если ветер задует свечу.');
    }
  }
});

window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') {
    return;
  }
  if (e.key === 'Escape') {
    if (document.getElementById('settingsOverlay').style.display === 'flex') {
      closeSettings();
    } else if (document.getElementById('reportOverlay')?.style.display === 'flex') {
      closeReportModal();
      PlatformAPI.gameplayStart();
    } else if (document.getElementById('pauseOverlay').style.display === 'flex') {
      closePauseMenu();
    } else if (state.closeup) {
      closeCloseup();
    } else if (state.view === 'balcony') {
      switchView('cabin');
    } else if (state.started) {
      openPauseMenu();
    }
  }
  if (state.closeup === 'radio') {
    const step = state.radioFine ? 0.05 : 0.2;
    if (e.key === 'ArrowRight') { e.preventDefault(); setFrequency(state.freq + step); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); setFrequency(state.freq - step); }
  }
});

function toggleLamp() {
  audio.sfxSwitch();
  state.lampPullTimer = 0.28;
  state.lampMode = (state.lampMode + 2) % 3;
  document.getElementById('btnLamp').textContent = ['СВЕТ: ВЫКЛ', 'СВЕТ: ПРИГЛУШ.', 'СВЕТ: ЯРКО'][state.lampMode];
}

document.getElementById('btnViewToggle').addEventListener('click', () => {
  if (state.closeup) closeCloseup();
  switchView(state.view === 'cabin' ? 'balcony' : 'cabin');
});
document.getElementById('btnLamp').addEventListener('click', toggleLamp);
document.getElementById('btnSound').addEventListener('click', () => {
  state.soundOn = !state.soundOn;
  userSettings.soundOn = state.soundOn;
  saveSettings();
  audio.updateMute();
  if (state.soundOn && !state.paused) audio.resume();
  syncSettingsUI();
});

document.getElementById('btnStartShift').addEventListener('click', () => {
  state.started = true;
  state.paused = false;
  audio.init();
  audio.resume();
  audio.sfxWood();
  document.getElementById('startOverlay').style.display = 'none';
  PlatformAPI.gameplayStart();
  startNight(state.night);
});

let settingsReturnTarget = 'menu';
let resetConfirmPending = false;

function refreshMainMenuUI() {
  const unlockedMax = Math.max(1, Math.min(5, Math.max(campaignSave.currentNight, ...campaignSave.completedNights, 1)));
  if (state.night > unlockedMax) state.night = unlockedMax;
  if (state.night < 1) state.night = 1;

  const statusLine = document.getElementById('menuStatusLine');
  if (statusLine) {
    statusLine.textContent = `ВАХТА: НОЧЬ ${state.night} · ТРОФЕЕВ: ${campaignSave.trophies.length} / 4`;
  }

  const pillsWrap = document.getElementById('menuNightPills');
  if (pillsWrap) {
    pillsWrap.innerHTML = '';
    for (let n = 1; n <= 5; n++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const unlocked = n <= unlockedMax;
      btn.className = 'night-pill' + (n === state.night ? ' active' : '') + (unlocked ? '' : ' locked');
      btn.textContent = `Н${n}`;
      btn.disabled = !unlocked;
      if (unlocked) {
        btn.addEventListener('click', () => {
          audio.sfxClick();
          state.night = n;
          refreshMainMenuUI();
        });
      }
      pillsWrap.appendChild(btn);
    }
  }
}

function syncSettingsUI() {
  const volPct = Math.round(userSettings.volume * 100);
  const volRange = document.getElementById('setVolumeRange');
  const volVal = document.getElementById('setVolumeVal');
  if (volRange) volRange.value = String(volPct);
  if (volVal) volVal.textContent = `${volPct}%`;

  const btnSetSound = document.getElementById('btnSetSound');
  if (btnSetSound) {
    btnSetSound.textContent = userSettings.soundOn ? 'ВКЛ' : 'ВЫКЛ';
    btnSetSound.classList.toggle('green', userSettings.soundOn);
  }
  const btnSound = document.getElementById('btnSound');
  if (btnSound) {
    btnSound.textContent = state.soundOn ? 'ЗВУК: ВКЛ' : 'ЗВУК: ВЫКЛ';
    btnSound.classList.toggle('green', state.soundOn);
  }

  const btnSetLamp = document.getElementById('btnSetLamp');
  if (btnSetLamp) {
    btnSetLamp.textContent = userSettings.defaultLamp === 2 ? 'ЯРКО' : 'ПРИГЛУШ.';
  }
  const btnLamp = document.getElementById('btnLamp');
  if (btnLamp && !state.started) {
    btnLamp.textContent = ['СВЕТ: ВЫКЛ', 'СВЕТ: ПРИГЛУШ.', 'СВЕТ: ЯРКО'][state.lampMode];
  }

  const btnSetSubs = document.getElementById('btnSetSubs');
  if (btnSetSubs) {
    btnSetSubs.textContent = userSettings.subtitles ? 'ВКЛ' : 'ВЫКЛ';
    btnSetSubs.classList.toggle('green', userSettings.subtitles);
  }
  const ambientBar = document.getElementById('ambientBar');
  if (ambientBar) {
    ambientBar.style.display = userSettings.subtitles ? '' : 'none';
  }
}

function openPauseMenu() {
  if (!state.started || state.paused) return;
  state.paused = true;
  audio.suspend();
  PlatformAPI.gameplayStop();

  const totalMin = 23 * 60 + Math.floor(state.shiftElapsedSec / 2);
  const clockStr = `${String(Math.floor(totalMin / 60) % 24).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}`;
  const weatherName = (WEATHER_TYPES[state.weather] && WEATHER_TYPES[state.weather].name) || state.weather;
  const pauseStatusLine = document.getElementById('pauseStatusLine');
  if (pauseStatusLine) {
    pauseStatusLine.textContent = `НОЧЬ ${state.night} · ${clockStr} · ${weatherName}`;
  }
  document.getElementById('pauseOverlay').style.display = 'flex';
}

function closePauseMenu() {
  if (!state.paused) return;
  state.paused = false;
  document.getElementById('pauseOverlay').style.display = 'none';
  audio.resume();
  PlatformAPI.gameplayStart();
}

function openSettings(from) {
  settingsReturnTarget = from === 'pause' ? 'pause' : 'menu';
  resetConfirmPending = false;
  const btnReset = document.getElementById('btnResetSave');
  if (btnReset) btnReset.textContent = 'СБРОСИТЬ ПРОГРЕСС';
  syncSettingsUI();
  if (settingsReturnTarget === 'pause') {
    document.getElementById('pauseOverlay').style.display = 'none';
  }
  document.getElementById('settingsOverlay').style.display = 'flex';
}

function closeSettings() {
  document.getElementById('settingsOverlay').style.display = 'none';
  resetConfirmPending = false;
  const btnReset = document.getElementById('btnResetSave');
  if (btnReset) btnReset.textContent = 'СБРОСИТЬ ПРОГРЕСС';
  if (settingsReturnTarget === 'pause' && state.paused) {
    document.getElementById('pauseOverlay').style.display = 'flex';
  }
}

document.getElementById('btnOpenSettings').addEventListener('click', () => {
  audio.sfxClick();
  openSettings('menu');
});

document.getElementById('btnPause').addEventListener('click', () => {
  if (!state.started || state.paused) return;
  audio.sfxClick();
  openPauseMenu();
});

document.getElementById('btnResumeShift').addEventListener('click', () => {
  audio.sfxClick();
  closePauseMenu();
});

document.getElementById('btnPauseSettings').addEventListener('click', () => {
  audio.sfxClick();
  openSettings('pause');
});

function completeCurrentShiftProgress() {
  const nightIdx = Math.min(5, state.night);
  if (nightIdx === 4) {
    if (state.anomalyFound) {
      campaignSave.anomalyChoice = 'reported';
    } else if (!campaignSave.anomalyChoice) {
      campaignSave.anomalyChoice = 'kept';
    }
  }
  if (!campaignSave.completedNights.includes(nightIdx)) {
    campaignSave.completedNights.push(nightIdx);
  }
  const reward = NIGHT_CONFIGS[nightIdx]?.rewardTrophy;
  if (reward && !campaignSave.trophies.includes(reward)) {
    campaignSave.trophies.push(reward);
  }
  const nextNight = Math.min(5, state.night + 1);
  campaignSave.currentNight = nextNight;
  saveCampaign();
}

function openReportModal() {
  closeCloseup();
  completeCurrentShiftProgress();
  PlatformAPI.gameplayStop();

  const overlay = document.getElementById('reportOverlay');
  if (!overlay) {
    openCloseup('report');
    return;
  }

  const nightIdx = Math.min(5, state.night);
  const cfg = NIGHT_CONFIGS[nightIdx] || NIGHT_CONFIGS[1];
  const totalEvents = state.flaresReported + state.smokesReported + state.planesServed;
  const freqCount = state.discoveredFreqs.size;
  const heatPct = Math.round(state.heat);
  const cozyPct = Math.round(state.cozy);

  document.getElementById('reportPlate').textContent = `ПОСТ № 11 · ${cfg.title.toUpperCase()} · РАССВЕТ`;
  document.getElementById('reportTitle').textContent = `РАПОРТ О СМЕНЕ · НОЧЬ ${state.night}`;

  const snapEl = document.getElementById('reportSnapshotImg');
  if (snapEl && typeof canvas !== 'undefined') {
    snapEl.src = canvas.toDataURL('image/png');
  }

  // Оценка смены
  let rankTitle = 'НАДЁЖНЫЙ СМОТРИТЕЛЬ';
  let rankSub = 'Все дежурные задачи выполнены, смена передана без происшествий.';
  if (freqCount >= STATIONS.length && state.touristRescued && state.anomalyFound && heatPct >= 50 && cozyPct >= 50) {
    rankTitle = 'ОБРАЗЦОВАЯ ВАХТА';
    rankSub = 'Пойманы все частоты эфира, сохранены тепло и уют до самого рассвета.';
  } else if (totalEvents >= 2 || state.touristRescued || state.anomalyFound) {
    rankTitle = 'УВЕРЕННОЕ ДЕЖУРСТВО';
    rankSub = 'Оперативная работа на балконе и с приёмником «Тайга-М».';
  }
  document.getElementById('reportRankVal').textContent = rankTitle;
  document.getElementById('reportRankSub').textContent = rankSub;

  const trophyNames = {
    flashlight: 'Мощный фонарик',
    thermos: 'Термос лесничего (+уют)',
    bear: 'Резной медвежонок',
    cassette: 'Редкая кассета «Тайга-84»',
    medal: 'Значок «Почётный смотритель»'
  };
  const rewardId = cfg.rewardTrophy;
  const trophyEl = document.getElementById('reportTrophyLine');
  if (trophyEl) {
    trophyEl.textContent = rewardId
      ? `Трофей вахты: ${trophyNames[rewardId] || rewardId} (${campaignSave.trophies.length}/5)`
      : `Собрано трофеев: ${campaignSave.trophies.length} / 5`;
  }

  const targetSos = cfg.sosCell;
  const statsGrid = document.getElementById('reportStatsGrid');
  if (statsGrid) {
    statsGrid.innerHTML = `
      <div class="report-stat-card">
        <div class="report-stat-title">ЭФИР И СВЯЗЬ</div>
        <div class="report-stat-val">Частот поймано: <strong>${freqCount} / ${STATIONS.length}</strong><br>Аномалия 99.3: <strong>${state.anomalyFound ? 'Найдена' : 'В эфире'}</strong></div>
      </div>
      <div class="report-stat-card">
        <div class="report-stat-title">ПОИСК И АНОМАЛИЯ</div>
        <div class="report-stat-val">SOS (${targetSos}): <strong>${state.touristRescued ? 'Спасён' : 'Не найден'}</strong><br>Маяк 99.3 (Г-4): <strong>${state.anomalyFound ? 'Зафиксирован' : 'Не отмечен'}</strong></div>
      </div>
      <div class="report-stat-card">
        <div class="report-stat-title">СОБЫТИЯ И МЕТЕО</div>
        <div class="report-stat-val">Доложено сигналов: <strong>${totalEvents}</strong><br>Метеосводок: <strong>${state.meteoReports}</strong></div>
      </div>
      <div class="report-stat-card">
        <div class="report-stat-title">БЫТ И СОСТОЯНИЕ</div>
        <div class="report-stat-val">Тепло: <strong>${heatPct}%</strong> · Уют: <strong>${cozyPct}%</strong><br>Дров: <strong>${state.logsThrown}</strong> · Ужин: <strong>${state.mealsEaten}</strong> · Чай: <strong>${state.teaDrunk}</strong></div>
      </div>
    `;
  }

  const storyBox = document.getElementById('reportStoryBox');
  if (storyBox) {
    if (state.night >= 5) {
      const finalChoice = campaignSave.anomalyChoice || (state.anomalyFound ? 'reported' : 'kept');
      storyBox.textContent = finalChoice === 'reported'
        ? 'Итог кампании: данные о ретрансляторе «031» в квадрате Г-4 переданы в лесхоз. На рассвете к сопке вылетела экспедиция.'
        : 'Итог кампании: тайна старого смотрителя сохранена. Ретранслятор «031» остался лишь тихим шёпотом на 99.3 MHz.';
    } else if (state.night === 4) {
      const n4Choice = campaignSave.anomalyChoice || 'kept';
      storyBox.textContent = n4Choice === 'reported'
        ? 'Выбор (Г-4): координаты ретранслятора «031» доложены в лесхоз. Впереди финальная 5-я ночь — комиссия уже готовит вылет.'
        : 'Выбор (Г-4): координаты ретранслятора «031» оставлены в тайне. Впереди финальная 5-я ночь — узнаем, чем всё закончится.';
    } else if (state.night === 1) {
      storyBox.textContent = 'Зацепка: на 99.3 MHz прозвучал позывной маяка «031» из архива 1978 года. Впереди Ночь 2 — туман скроет тайгу, а частота снова оживёт.';
    } else if (state.night === 2) {
      storyBox.textContent = 'Конфликт в эфире: Лесхоз требует сдать пеленг 99.3 MHz, но Михалыч просит не трогать наследие К. Воронова. Впереди Ночь 3.';
    } else {
      storyBox.textContent = 'Тайна сгущается: кто-то менял питание маяка «031» уже после ухода Воронова. Впереди Ночь 4 — вам предстоит решить судьбу ретранслятора.';
    }
  }

  const btnNext = document.getElementById('btnReportNextNight');
  if (btnNext) {
    btnNext.style.display = state.night < 5 ? '' : 'none';
  }
  const btnEnding = document.getElementById('btnReportEnding');
  if (btnEnding) {
    btnEnding.style.display = state.night >= 5 ? '' : 'none';
  }

  overlay.style.display = 'flex';
}

function closeReportModal() {
  const overlay = document.getElementById('reportOverlay');
  if (overlay) overlay.style.display = 'none';
}

function openNight4ChoiceModal() {
  const overlay = document.getElementById('choiceOverlay');
  if (!overlay) return;
  state.paused = true;
  overlay.style.display = 'flex';
}

function resolveNight4Choice(choice) {
  audio.sfxSuccess();
  campaignSave.anomalyChoice = choice;
  saveCampaign();
  const overlay = document.getElementById('choiceOverlay');
  if (overlay) overlay.style.display = 'none';
  state.paused = false;
  if (choice === 'reported') {
    addJournalEntry('99.3', 'Выбор: доклад в лесхоз (Г-4)', 'Координаты ретранслятора «031» переданы комиссии.');
    showEventAlert('РЕШЕНИЕ ПРИНЯТО · ДОКЛАД В ЛЕСХОЗ', 'Вы передали координаты квадрата Г-4. На рассвете к Чёрному болоту вылетит комиссия для демонтажа маяка «031».', 'ВЫБОР 4-Й НОЧИ · ПОСТ № 11');
  } else {
    addJournalEntry('99.3', 'Выбор: тайна сохранена (Г-4)', 'Пеленг скрыт. Маяк «031» переведён в тихий резервный режим.');
    showEventAlert('РЕШЕНИЕ ПРИНЯТО · ТАЙНА СОХРАНЕНА', 'Вы убрали квадрат Г-4 из сводки и перевели маяк «031» в тихий режим. Наследие К. Воронова осталось в тайге.', 'ВЫБОР 4-Й НОЧИ · ПОСТ № 11');
  }
}

function openEndingModal() {
  const overlay = document.getElementById('endingOverlay');
  if (!overlay) return;
  const finalChoice = campaignSave.anomalyChoice || 'kept';
  const isReported = finalChoice === 'reported';
  const isSavedByAlert = !isReported && state.n5AlertSent;

  const plateEl = document.getElementById('endingPlate');
  const titleEl = document.getElementById('endingTitle');
  const badgeEl = document.getElementById('endingBadge');
  const narEl = document.getElementById('endingNarrative');
  const statsEl = document.getElementById('endingStatsGrid');

  if (isReported) {
    if (plateEl) plateEl.textContent = 'КОНЦОВКА А · ПЕРЕХВАТ НА РАССВЕТЕ';
    if (titleEl) titleEl.textContent = 'ОПЕРАЦИЯ В ЧЁРНОМ БОЛОТЕ';
    if (badgeEl) badgeEl.innerHTML = '<span>КОНЦОВКА А</span><small>СПАСЁН</small>';
    if (narEl) {
      narEl.innerHTML = `<p>В пять утра вместо сменщика над сопкой прогремел вертолёт лесхоза с опергруппой. Ваш доклад по квадрату Г-4 сорвал все планы Вышки № 7: группу перехватили на зимнике ещё до подхода к вашей башне.</p>
         <p>В болотах подняли нелегальный узел связи, прикрывавшийся старым маяком «031», а Михалыча сняли с поста под конвоем. Вы спустились с вышки живым — и вовремя поняли, кому на самом деле стоило доверять в тайге.</p>`;
    }
  } else if (isSavedByAlert) {
    if (plateEl) plateEl.textContent = 'КОНЦОВКА Б1 · РАДИОПЕРЕХВАТ 97.2 MHz';
    if (titleEl) titleEl.textContent = 'НОЧНОЙ ПОБЕГ ПО ЗИМНИКУ';
    if (badgeEl) badgeEl.innerHTML = '<span>КОНЦОВКА Б1</span><small>ВЫЖИЛ</small>';
    if (narEl) {
      narEl.innerHTML = `<p>Вы поверили Михалычу в четвёртую ночь — но случайный перехват на закрытой частоте 97.2 MHz спас вам жизнь. Услышав приказ о ликвидации, вы успели поднять тревогу на 95.8 MHz и погасили свет на вышке.</p>
         <p>Когда снегоходы с Вышки № 7 подъехали к пустой башне, в небе уже ревел борт лесхоза. Михалыч ушёл в глухую тайгу, а Пост № 11 опечатали до особого распоряжения.</p>`;
    }
  } else {
    if (plateEl) plateEl.textContent = 'КОНЦОВКА Б2 · ТЁМНЫЙ ФИНАЛ';
    if (titleEl) titleEl.textContent = 'ПОСТ ПРИНЯТ';
    if (badgeEl) badgeEl.innerHTML = '<span>КОНЦОВКА Б2</span><small>ПРОПАЛ</small>';
    if (narEl) {
      narEl.innerHTML = `<p>Вы сохранили тайну квадрата Г-4 и так и не раскрыли двойную игру Вышки № 7. На 88.6 MHz Михалыч до самого утра желал вам спокойной смены, пока по зимнику к вышке бесшумно подбирались чужие снегоходы.</p>
         <p>Ровно в 05:00 скрипнула дверь балкона. Рация на столе сухо щёлкнула: «Одиннадцатый смену сдал. Вопросов нет». Через неделю на Пост № 11 поднялся новый смотритель — и на столе его ждал пустой журнал.</p>`;
    }
  }
  if (statsEl) {
    const cluesCount = Array.isArray(campaignSave.clues) ? campaignSave.clues.filter(n => n >= 1 && n <= 4).length : 0;
    const completedCount = Array.isArray(campaignSave.completedNights) ? campaignSave.completedNights.length : 5;
    const fateLabel = isReported
      ? 'Вышка № 7 арестована'
      : isSavedByAlert
        ? 'Спасён по тревоге 95.8'
        : 'Ликвидация в 05:00';
    statsEl.innerHTML = `
      <div class="report-stat-card">
        <div class="report-stat-label">ПРОЙДЕНО СМЕН</div>
        <div class="report-stat-val"><b>${Math.max(5, completedCount)} / 5</b> ночей вахты</div>
      </div>
      <div class="report-stat-card">
        <div class="report-stat-label">АРХИВ 99.3 MHz</div>
        <div class="report-stat-val">Улик собрано: <b>${cluesCount} / 4</b></div>
      </div>
      <div class="report-stat-card">
        <div class="report-stat-label">ТРОФЕИ ВЫШКИ</div>
        <div class="report-stat-val">Коллекция: <b>${campaignSave.trophies.length} / 5</b></div>
      </div>
      <div class="report-stat-card">
        <div class="report-stat-label">ИТОГ ПОСТА № 11</div>
        <div class="report-stat-val"><b>${fateLabel}</b></div>
      </div>
    `;
  }

  overlay.style.display = 'flex';
}

document.getElementById('btnChoiceReport')?.addEventListener('click', () => resolveNight4Choice('reported'));
document.getElementById('btnChoiceKeep')?.addEventListener('click', () => resolveNight4Choice('kept'));

document.getElementById('btnReportEnding')?.addEventListener('click', () => {
  audio.sfxSuccess();
  closeReportModal();
  openEndingModal();
});

document.getElementById('btnEndingNewCampaign')?.addEventListener('click', () => {
  audio.sfxSuccess();
  const overlay = document.getElementById('endingOverlay');
  if (overlay) overlay.style.display = 'none';
  campaignSave.currentNight = 1;
  saveCampaign();
  AdManager.showInterstitial(() => {
    PlatformAPI.gameplayStart();
    startNight(1);
  });
});

document.getElementById('btnEndingToMenu')?.addEventListener('click', () => {
  audio.sfxClick();
  const overlay = document.getElementById('endingOverlay');
  if (overlay) overlay.style.display = 'none';
  state.started = false;
  state.paused = false;
  if (state.view === 'balcony') switchView('cabin');
  audio.stopShiftAudio();
  refreshMainMenuUI();
  document.getElementById('startOverlay').style.display = 'flex';
});

document.getElementById('btnEndingStay')?.addEventListener('click', () => {
  audio.sfxClick();
  const overlay = document.getElementById('endingOverlay');
  if (overlay) overlay.style.display = 'none';
  PlatformAPI.gameplayStart();
});

document.getElementById('btnReportDownloadPng')?.addEventListener('click', () => {
  audio.sfxSuccess();
  const prevW = cuCanvas.width;
  const prevH = cuCanvas.height;
  cuCanvas.width = 560;
  cuCanvas.height = 310;
  renderCloseupReport();
  const link = document.createElement('a');
  link.download = `vyshka_11_night${state.night}_raport.png`;
  link.href = cuCanvas.toDataURL('image/png');
  link.click();
  cuCanvas.width = prevW;
  cuCanvas.height = prevH;
  showToast('Открытка-рапорт скачана в PNG!');
});

document.getElementById('btnReportNextNight')?.addEventListener('click', () => {
  audio.sfxSuccess();
  closeReportModal();
  const nextNight = Math.min(5, state.night + 1);
  AdManager.showInterstitial(() => {
    PlatformAPI.gameplayStart();
    startNight(nextNight);
  });
});

document.getElementById('btnReportStay')?.addEventListener('click', () => {
  audio.sfxClick();
  closeReportModal();
  PlatformAPI.gameplayStart();
});

document.getElementById('btnReportToMenu')?.addEventListener('click', () => {
  audio.sfxClick();
  closeReportModal();
  state.started = false;
  state.paused = false;
  if (state.view === 'balcony') switchView('cabin');
  audio.stopShiftAudio();
  refreshMainMenuUI();
  document.getElementById('startOverlay').style.display = 'flex';
});

document.getElementById('btnExitToMenu').addEventListener('click', () => {
  audio.sfxClick();
  closeCloseup();
  state.started = false;
  state.paused = false;
  if (state.view === 'balcony') switchView('cabin');
  document.getElementById('pauseOverlay').style.display = 'none';
  document.getElementById('settingsOverlay').style.display = 'none';
  PlatformAPI.gameplayStop();
  audio.resume();
  audio.stopShiftAudio();
  refreshMainMenuUI();
  document.getElementById('startOverlay').style.display = 'flex';
});

document.getElementById('btnSettingsBack').addEventListener('click', () => {
  audio.sfxClick();
  closeSettings();
});

document.getElementById('setVolumeRange').addEventListener('input', (e) => {
  const v = Number(e.target.value) / 100;
  audio.setVolume(v);
  document.getElementById('setVolumeVal').textContent = `${Math.round(userSettings.volume * 100)}%`;
});

document.getElementById('btnSetSound').addEventListener('click', () => {
  userSettings.soundOn = !userSettings.soundOn;
  state.soundOn = userSettings.soundOn;
  saveSettings();
  audio.updateMute();
  if (state.soundOn && !state.paused) audio.resume();
  syncSettingsUI();
  audio.sfxClick();
});

document.getElementById('btnSetLamp').addEventListener('click', () => {
  userSettings.defaultLamp = userSettings.defaultLamp === 2 ? 1 : 2;
  saveSettings();
  if (!state.started) state.lampMode = userSettings.defaultLamp;
  syncSettingsUI();
  audio.sfxClick();
});

document.getElementById('btnSetSubs').addEventListener('click', () => {
  userSettings.subtitles = !userSettings.subtitles;
  saveSettings();
  syncSettingsUI();
  audio.sfxClick();
});

document.getElementById('btnResetSave').addEventListener('click', (e) => {
  audio.sfxClick();
  if (!resetConfirmPending) {
    resetConfirmPending = true;
    e.currentTarget.textContent = 'ПОДТВЕРДИТЬ СБРОС?';
    return;
  }
  resetConfirmPending = false;
  campaignSave.currentNight = 1;
  campaignSave.trophies = [];
  campaignSave.completedNights = [];
  campaignSave.anomalyChoice = null;
  campaignSave.clues = [];
  saveCampaign();
  state.night = 1;
  e.currentTarget.textContent = 'СБРОСИТЬ ПРОГРЕСС';
  refreshMainMenuUI();
  showToast('Прогресс кампании сброшен.');
});

refreshMainMenuUI();
syncSettingsUI();

// ---------- 10. ЛОГИКА РАДИО И СУБТИТРОВ ----------
function getSignalInfo(freq) {
  if (!state.radioPower) return { station: null, dist: 999, quality: 0, lockedHint: null };
  let best = null, minDist = 999;
  let lockedHint = null;
  for (const st of STATIONS) {
    const d = Math.abs(freq - st.freq);
    if (st.id === 'plane' && !state.plane.active) {
      if (d < 0.4) lockedHint = { title: 'КАНАЛ 101.8 ПОКА ТИХ', text: 'Борт Ан-2 «Тайга-04» ещё не вошёл в зону вышки.' };
      continue;
    }
    if (st.id === 'tourist' && !state.tasksRevealed?.sos && !state.touristRescued && !state.rescuePending) {
      if (d < 0.4) lockedHint = { title: 'КАНАЛ 91.4 ПОКА ТИХ', text: 'На аварийной частоте пока только помехи. Сначала выполните текущую задачу смены.' };
      continue;
    }
    if (st.id === 'numbers' && !state.tasksRevealed?.anomaly && !state.anomalyFound) {
      if (d < 0.4) lockedHint = { title: 'КАНАЛ 99.3 ПОКА МОЛЧИТ', text: 'Эфир на 99.3 MHz чист. Сигнал проявится позже по ходу смены.' };
      continue;
    }
    if (st.id === 'covert' && !(state.night >= 5 || (state.night === 4 && state.anomalyFound))) {
      continue;
    }
    if (d < minDist) { minDist = d; best = st; }
  }
  const coldPen = state.heat < 30 ? ((30 - state.heat) / 30) * 0.25 : 0;
  const tubePen = state.radioTubeLoose ? 0.35 : 0;
  const rawQ = Math.max(0, 1 - minDist / 0.55);
  const quality = Math.max(0, Math.min(1, rawQ - coldPen - tubePen));
  return { station: rawQ > 0.16 ? best : null, dist: minDist, quality, lockedHint: rawQ > 0.16 ? null : lockedHint };
}

const NOISE_CHARS = '░▒▓#*~/%$';
function garble(text, q) {
  if (q >= 0.84) return text;
  const chance = Math.max(0, (0.84 - q) * 0.9);
  let out = '';
  const tick = Math.floor(Date.now() / 110);
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ') out += ' ';
    else if (((i * 17 + tick * 13) % 100) / 100 < chance) out += NOISE_CHARS[(i + tick) % NOISE_CHARS.length];
    else out += ch;
  }
  return out;
}

function addJournalEntry(freq, title, text) {
  const key = `${freq}-${title}`;
  if (state.journalEntries.some(e => e.key === key)) return;
  state.journalEntries.unshift({ key, freq, title, text });
}

const cuSpeaker = document.getElementById('cuSpeaker');
const cuText = document.getElementById('cuText');
const ambFreq = document.getElementById('ambFreq');
const ambText = document.getElementById('ambText');

