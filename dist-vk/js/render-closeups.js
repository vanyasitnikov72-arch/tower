const CLOSEUP_DIMS = {
  radio:     { w: 560, h: 296 },
  map:       { w: 566, h: 296 },
  journal:   { w: 556, h: 292 },
  stove:     { w: 548, h: 292 },
  microwave: { w: 548, h: 288 },
  fridge:    { w: 520, h: 292 },
  report:    { w: 560, h: 310 },
  meteo:     { w: 548, h: 296 },
  cassette:  { w: 548, h: 296 },
  board:     { w: 548, h: 296 }
};

// Интерактивные зоны внутри каждого Close-Up (крупные и удобные)
function getCloseupControls() {
  if (state.closeup === 'radio') {
    return [
      { id: 'dial',      x: 43,  y: 33,  w: 390, h: 52, hint: 'Шкала частот — кликните или тяните для быстрой настройки' },
      { id: 'pwr',       x: 34,  y: 204, w: 42,  h: 52, hint: 'Тумблер «СЕТЬ» — вкл/выкл приёмник' },
      { id: 'fine',    x: 92,  y: 204, w: 42, h: 52, hint: 'Тумблер «ТОЧНО» — шаг 0.05 / 0.2 MHz' },
      { id: 'squelch', x: 150, y: 204, w: 42, h: 52, hint: 'Тумблер «ШУМОДАВ» — подавление помех' },
      { id: 'ptt',     x: 214, y: 206, w: 48, h: 46, hint: 'Кнопка «ПЕРЕДАЧА» (PTT) — ответить на 88.6, 95.8 или 101.8' },
      { id: 'vol',       x: 296, y: 196, w: 62, h: 62, hint: 'Ручка «ГРОМКОСТЬ» — зажмите и тяните или крутите колёсико' },
      { id: 'tune',      x: 416, y: 174, w: 94, h: 94, hint: 'Ручка «НАСТРОЙКА» — зажмите и тяните или крутите колёсико' },
      { id: 'freq_down', x: 392, y: 248, w: 24, h: 20, hint: 'Шаг частоты назад (◀)' },
      { id: 'freq_up',   x: 510, y: 248, w: 24, h: 20, hint: 'Шаг частоты вперёд (▶)' },
      { id: 'tube',      x: 356, y: 24,  w: 40, h: 40, hint: state.radioTubeLoose ? 'Лампа 6Е5С отошла — кликните, чтобы поправить' : 'Лампа 6Е5С (сигнал в норме)' }
    ];
  }
  if (state.closeup === 'map') {
    const ctrls = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const coord = `${MAP_COLS[c]}-${r + 1}`;
        ctrls.push({
          id: `cell:${coord}`,
          x: 40 + c * 88, y: 42 + r * 58, w: 86, h: 56,
          hint: `Квадрат ${coord} (${MAP_CELLS[coord].label}) — клик: воткнуть булавку, 2×клик: передать`
        });
      }
    }
    ctrls.push({
      id: 'ad_bearing', x: 416, y: 20, w: 132, h: 28,
      hint: 'Запросить пеленг Вышки № 7 (за просмотр рекламы)'
    });
    ctrls.push({
      id: 'transmit', x: 416, y: 222, w: 132, h: 54,
      hint: state.pinnedCell ? `Передать координаты квадрата ${state.pinnedCell} по рации` : 'Сначала выберите квадрат на карте'
    });
    return ctrls;
  }
  if (state.closeup === 'journal') {
    return [
      { id: 'stamp', x: 318, y: 214, w: 196, h: 52, hint: 'Поставить печать «СМЕНА СДАНА» и получить открытку-рапорт' }
    ];
  }
  if (state.closeup === 'stove') {
    return [
      { id: 'door',      x: 94,  y: 52,  w: 228, h: 152, hint: state.stoveDoorOpen ? 'Закрыть дверцу топки' : 'Открыть дверцу топки (щеколда)' },
      { id: 'log',       x: 374, y: 120, w: 146, h: 148, hint: 'Взять берёзовое полено и закинуть в топку (+25% тепла)' },
      { id: 'draft',     x: 24,  y: 224, w: 86,  h: 36,  hint: state.stoveDraft === 'open' ? 'Заслонка тяги: ОТКРЫТА (быстрый жар) — переключить на ТЛЕНИЕ' : 'Заслонка тяги: ТЛЕНИЕ (-45% расхода тепла) — открыть тягу' },
      { id: 'ad_supply', x: 382, y: 26,  w: 148, h: 32,  hint: 'Вызвать сброс дров и припасов с Ми-2 (за просмотр рекламы)' }
    ];
  }
  if (state.closeup === 'cassette') {
    const ctrls = [0, 1, 2, 3].map((i) => ({
      id: `track:${i}`,
      x: 342, y: 98 + i * 32, w: 172, h: 26,
      hint: (i === 3 && !(state.night >= 4 || campaignSave.trophies.includes('cassette') || state.bonusCassetteUnlocked))
        ? 'Кассета «Архив-74» (откроется в Ночь 4 или за просмотр рекламы)'
        : `Выбрать кассету: ${CASSETTE_TRACKS[i].title}`
    }));
    ctrls.push({
      id: 'play', x: 34, y: 230, w: 286, h: 42,
      hint: state.cassettePlaying ? 'Остановить воспроизведение кассеты' : 'Запустить кассету («ПУСК»)'
    });
    return ctrls;
  }
  if (state.closeup === 'microwave') {
    let chHint = 'Окошко микроволновки';
    if (state.microCooked) {
      chHint = state.microOpen ? 'Забрать горячие пельмени на стол' : 'Сначала откройте дверцу (кнопка «ОТКРЫТЬ»)';
    } else if (state.holdingFood) {
      chHint = 'Поставить миску с пельменями внутрь';
    }
    return [
      { id: 'chamber', x: 32,  y: 38,  w: 332, h: 206, hint: chHint },
      { id: 'startBtn',x: 392, y: 134, w: 124, h: 48,  hint: 'Кнопка «СТАРТ» — запустить разогрев на 6 секунд' },
      { id: 'openBtn', x: 392, y: 194, w: 124, h: 48,  hint: state.microOpen ? 'Закрыть дверцу микроволновки' : 'Открыть дверцу микроволновки' }
    ];
  }
  if (state.closeup === 'fridge') {
    return [
      { id: 'milk',     x: 82,  y: 68,  w: 50,  h: 78, hint: 'Банка сгущёнки — добавить в чай' },
      { id: 'pelmeni',  x: 68,  y: 168, w: 186, h: 72, hint: 'Пачка пельменей — взять для разогрева в микроволновке' },
      { id: 'sandwich', x: 282, y: 176, w: 164, h: 64, hint: 'Бутерброд с сыром — перекусить (+14% уюта)' }
    ];
  }
  if (state.closeup === 'meteo') {
    const wKeys = ['clear', 'overcast', 'fog', 'snow', 'blizzard'];
    const ctrls = wKeys.map((k, i) => ({
      id: `weather:${k}`,
      x: 40 + i * 95, y: 84, w: 88, h: 26,
      hint: `Выбрать обстановку: ${WEATHER_TYPES[k].name}`
    }));
    ctrls.push(
      { id: 'temp-',  x: 300, y: 122, w: 32, h: 24, hint: 'Уменьшить температуру (-1 °C)' },
      { id: 'temp+',  x: 432, y: 122, w: 32, h: 24, hint: 'Увеличить температуру (+1 °C)' },
      { id: 'wind-',  x: 300, y: 156, w: 32, h: 24, hint: 'Уменьшить скорость ветра (-1 м/с)' },
      { id: 'wind+',  x: 432, y: 156, w: 32, h: 24, hint: 'Увеличить скорость ветра (+1 м/с)' },
      { id: 'press-', x: 300, y: 190, w: 32, h: 24, hint: 'Уменьшить давление (-2 мм рт. ст.)' },
      { id: 'press+', x: 432, y: 190, w: 32, h: 24, hint: 'Увеличить давление (+2 мм рт. ст.)' },
      { id: 'submit', x: 124, y: 228, w: 300, h: 34, hint: 'Записать метеосводку в журнал наблюдений' }
    );
    return ctrls;
  }
  return [];
}

// --- 7.1 CLOSE-UP: РАДИОПРИЁМНИК «ТАЙГА-М» (560x296) ---
function renderCloseupRadio(t, sig) {
  const cw = 560, ch = 296;
  cctx.clearRect(0, 0, cw, ch);

  // Деревянные боковые щёчки
  cctx.fillStyle = '#4a2e1b'; cctx.fillRect(0, 8, 22, ch - 16); cctx.fillRect(cw - 22, 8, 22, ch - 16);
  cctx.fillStyle = '#694329'; cctx.fillRect(3, 10, 6, ch - 20); cctx.fillRect(cw - 19, 10, 6, ch - 20);
  cctx.fillStyle = '#29180d'; cctx.fillRect(19, 8, 3, ch - 16); cctx.fillRect(cw - 22, 8, 3, ch - 16);

  // Основной стальной корпус
  cctx.fillStyle = '#1b1e21'; cctx.fillRect(22, 4, cw - 44, ch - 8);
  cctx.fillStyle = '#2b3036'; cctx.fillRect(26, 8, cw - 52, ch - 16);
  cctx.fillStyle = '#3d444d'; cctx.fillRect(26, 8, cw - 52, 2);

  // 4 винта по углам
  [[34, 14], [cw - 42, 14], [34, ch - 22], [cw - 42, ch - 22]].forEach(([sx, sy]) => {
    cctx.fillStyle = '#5c646e'; cctx.fillRect(sx, sy, 8, 8);
    cctx.fillStyle = '#1d2024'; cctx.fillRect(sx + 1, sy + 3, 6, 2);
  });

  cctx.fillStyle = '#d4c8aa';
  cctx.font = 'bold 11px monospace';
  cctx.fillText('ЛАМПОВЫЙ ПРИЁМНИК «ТАЙГА-М» · ПОСТ № 11', 50, 23);

  // ВЕРХНЯЯ СТЕКЛЯННАЯ ШКАЛА ЧАСТОТ (x: 42..434, y: 32..88)
  cctx.fillStyle = '#101214'; cctx.fillRect(40, 30, 396, 58);
  cctx.fillStyle = state.radioPower ? '#082416' : '#101314'; cctx.fillRect(43, 33, 390, 52);
  if (state.radioPower) {
    const g = cctx.createLinearGradient(43, 33, 43, 85);
    g.addColorStop(0, 'rgba(88, 242, 150, 0.18)');
    g.addColorStop(0.5, 'rgba(32, 160, 88, 0.08)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
    cctx.fillStyle = g; cctx.fillRect(43, 33, 390, 52);
  }
  // Диагональный блик на стекле
  cctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  cctx.fillRect(58, 35, 90, 8);

  cctx.fillStyle = state.radioPower ? '#62f59d' : '#3a4a40';
  cctx.font = 'bold 10px monospace';
  for (let f = 88; f <= 108; f += 2) {
    const x = 56 + Math.round(((f - 88) / 20) * 364);
    cctx.fillRect(x, 54, 2, 20);
    if (f % 4 === 0) cctx.fillText(String(f), x - 6, 48);
  }
  for (let f = 89; f <= 107; f += 2) {
    const x = 56 + Math.round(((f - 88) / 20) * 364);
    cctx.fillRect(x, 62, 1, 12);
  }

  // Лёгкая пульсирующая метка скрытого канала 97.2 MHz (появляется в 4-й ночи после Г-4 и в 5-й ночи)
  if (state.radioPower && (state.night >= 5 || (state.night === 4 && state.anomalyFound))) {
    const cx972 = 56 + Math.round(((97.2 - 88) / 20) * 364);
    const pulse972 = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 4.2));
    cctx.fillStyle = `rgba(255, 92, 64, ${(0.22 * pulse972).toFixed(2)})`;
    cctx.fillRect(cx972 - 4, 35, 9, 48);
    cctx.fillStyle = `rgba(255, 138, 76, ${pulse972.toFixed(2)})`;
    cctx.fillRect(cx972, 50, 2, 26);
    cctx.fillStyle = `rgba(255, 210, 140, ${pulse972.toFixed(2)})`;
    cctx.fillRect(cx972, 58, 2, 8);
  }

  const needleX = 56 + Math.round(((state.freq - 88) / 20) * 364);
  cctx.fillStyle = '#ff4b2b'; cctx.fillRect(needleX - 1, 34, 3, 50);
  cctx.fillStyle = '#ffb380'; cctx.fillRect(needleX - 1, 34, 1, 50);

  // ЗЕЛЁНЫЙ «МАГИЧЕСКИЙ ГЛАЗОК» 6Е5С (cx: 484, cy: 59, r: 26)
  cctx.fillStyle = '#111416'; cctx.beginPath(); cctx.arc(484, 59, 27, 0, Math.PI * 2); cctx.fill();
  cctx.fillStyle = state.radioPower ? '#154728' : '#1b1f21'; cctx.beginPath(); cctx.arc(484, 59, 23, 0, Math.PI * 2); cctx.fill();
  if (state.radioPower) {
    const tubeDim = state.radioTubeLoose ? (Math.sin(t * 23) > 0.15 ? 0.34 : 0.1) : 1;
    cctx.save();
    cctx.globalAlpha = tubeDim;
    const q = sig.quality;
    cctx.fillStyle = q > 0.75 ? '#75ffb0' : '#3de07e';
    cctx.beginPath(); cctx.arc(484, 59, 21, 0, Math.PI * 2); cctx.fill();
    const wedge = Math.max(0.06, (1 - q) * 1.15);
    cctx.fillStyle = '#0c2917';
    cctx.beginPath(); cctx.moveTo(484, 59);
    cctx.arc(484, 59, 21, Math.PI * 0.5 - wedge, Math.PI * 0.5 + wedge);
    cctx.closePath(); cctx.fill();
    cctx.restore();
    cctx.fillStyle = '#1e2420'; cctx.beginPath(); cctx.arc(484, 59, 6, 0, Math.PI * 2); cctx.fill();
  }
  if (state.radioTubeLoose) {
    const warnBlink = Math.sin(t * 10) > 0;
    cctx.fillStyle = warnBlink ? 'rgba(255, 138, 61, 0.25)' : 'rgba(255, 138, 61, 0.1)';
    cctx.fillRect(356, 24, 40, 40);
    cctx.strokeStyle = warnBlink ? '#ff8a3d' : '#8f4c24';
    cctx.lineWidth = 1.5;
    cctx.strokeRect(356, 24, 40, 40);
    cctx.fillStyle = '#ffd0a6';
    cctx.font = 'bold 8px monospace';
    cctx.fillText('6Е5С', 364, 42);
    cctx.fillText('СБОЙ', 364, 54);
  }

  // ПЕРФОРИРОВАННАЯ РЕШЁТКА ДИНАМИКА СЛЕВА (x: 40..194, y: 104..174)
  cctx.fillStyle = '#16191c'; cctx.fillRect(40, 104, 154, 70);
  const spkPulse = (state.radioPower && sig.quality > 0.5) ? Math.round(Math.sin(t * 28) * 1) : 0;
  cctx.fillStyle = '#252a30';
  for (let gy = 110; gy <= 164; gy += 7) cctx.fillRect(48, gy + (gy % 14 === 0 ? spkPulse : 0), 138, 3);

  // ДВА КРУПНЫХ АНАЛОГОВЫХ VU-МЕТРА (подписи вынесены на верхнюю рамку, без наложений!)
  const vuBase = state.radioPower ? (sig.quality * 0.82 * state.radioVolume + (Math.sin(t * 15) * 0.1 + Math.cos(t * 24) * 0.08) * (0.2 + sig.quality) * state.radioVolume) : 0;
  for (let i = 0; i < 2; i++) {
    const vx = 212 + i * 116;
    cctx.fillStyle = '#c4baa3';
    cctx.font = 'bold 9px monospace';
    cctx.fillText(i === 0 ? 'ИНДИКАТОР VU-L' : 'ИНДИКАТОР VU-R', vx + 12, 101);
    cctx.fillStyle = '#111315'; cctx.fillRect(vx, 106, 104, 62);
    cctx.fillStyle = state.radioPower ? '#f2df82' : '#3d3a2f'; cctx.fillRect(vx + 3, 109, 98, 56);
    if (state.radioPower) { cctx.fillStyle = '#d4bd59'; cctx.fillRect(vx + 3, 109, 98, 12); }
    cctx.fillStyle = '#2b2412'; cctx.fillRect(vx + 14, 126, 76, 2);
    cctx.fillStyle = '#b82e24'; cctx.fillRect(vx + 68, 126, 22, 2);
    const ang = -0.88 + Math.max(0, Math.min(1, vuBase + i * 0.06)) * 1.76;
    cctx.strokeStyle = '#1c170d'; cctx.lineWidth = 2;
    cctx.beginPath();
    cctx.moveTo(vx + 52, 161);
    cctx.lineTo(vx + 52 + Math.round(Math.sin(ang) * 40), 161 - Math.round(Math.cos(ang) * 40));
    cctx.stroke();
    cctx.fillStyle = '#1c170d'; cctx.beginPath(); cctx.arc(vx + 52, 161, 4, 0, Math.PI * 2); cctx.fill();
  }

  // КРАСНЫЙ LED ПИТАНИЯ СПРАВА
  cctx.fillStyle = '#c4baa3'; cctx.font = 'bold 9px monospace'; cctx.fillText('СЕТЬ', 472, 101);
  cctx.fillStyle = '#141618'; cctx.fillRect(472, 114, 24, 24);
  cctx.fillStyle = state.radioPower ? '#ff3326' : '#4a1815'; cctx.fillRect(476, 118, 16, 16);
  if (state.radioPower) {
    cctx.fillStyle = '#ffb3ad'; cctx.fillRect(479, 121, 5, 5);
    addRadialLight(cctx, 484, 126, 2, 34, [[0, 'rgba(255, 51, 38, 0.48)'], [1, 'rgba(0,0,0,0)']]);
  }

  // НИЖНИЙ РЯД: 3 МЕТАЛЛИЧЕСКИХ ТУМБЛЕРА
  const toggles = [
    { x: 55,  label: 'СЕТЬ',    on: state.radioPower },
    { x: 113, label: 'ТОЧНО',   on: state.radioFine },
    { x: 171, label: 'ШУМОДАВ', on: state.radioSquelch }
  ];
  cctx.font = 'bold 9px monospace';
  for (const tg of toggles) {
    cctx.fillStyle = '#c4baa3';
    cctx.fillText(tg.label, tg.x - Math.floor(tg.label.length * 2.8), 198);
    cctx.fillStyle = '#141618'; cctx.fillRect(tg.x - 10, 206, 20, 36);
    cctx.fillStyle = '#5c646e'; cctx.fillRect(tg.x - 6, 210, 12, 28);
    cctx.fillStyle = '#d4dce3'; cctx.fillRect(tg.x - 4, tg.on ? 204 : 228, 8, 16);
    cctx.fillStyle = tg.on ? '#58f296' : '#4a3530'; cctx.fillRect(tg.x - 3, 248, 6, 6);
  }

  // КРУПНАЯ КРАСНАЯ КНОПКА ПЕРЕДАЧА (PTT)
  cctx.fillStyle = '#c4baa3'; cctx.fillText('ПЕРЕДАЧА', 215, 198);
  cctx.fillStyle = '#121416'; cctx.fillRect(218, 208, 40, 40);
  const pttOff = state.pttPressed ? 3 : 0;
  cctx.fillStyle = '#b82820'; cctx.fillRect(222, 212 + pttOff, 32, 32 - pttOff);
  cctx.fillStyle = '#e8483c'; cctx.fillRect(225, 215 + pttOff, 26, 10);

  // КРУПНАЯ РУЧКА «ГРОМКОСТЬ» (cx: 327, cy: 227, r: 28)
  cctx.fillStyle = '#c4baa3'; cctx.fillText('ГРОМКОСТЬ', 300, 190);
  cctx.fillStyle = '#121416'; cctx.beginPath(); cctx.arc(327, 227, 29, 0, Math.PI * 2); cctx.fill();
  cctx.fillStyle = '#383e45'; cctx.beginPath(); cctx.arc(327, 227, 24, 0, Math.PI * 2); cctx.fill();
  cctx.fillStyle = '#535c66'; cctx.beginPath(); cctx.arc(327, 227, 15, 0, Math.PI * 2); cctx.fill();
  const volAng = -2.3 + state.radioVolume * 4.6;
  cctx.strokeStyle = '#ffd89b'; cctx.lineWidth = 3;
  cctx.beginPath(); cctx.moveTo(327, 227); cctx.lineTo(327 + Math.cos(volAng) * 20, 227 + Math.sin(volAng) * 20); cctx.stroke();

  // БОЛЬШАЯ РИФЛЁНАЯ РУЧКА «НАСТРОЙКА» (cx: 463, cy: 221, r: 44) — подпись высоко и чисто!
  cctx.fillStyle = '#c4baa3'; cctx.fillText('НАСТРОЙКА', 436, 168);
  cctx.fillStyle = '#111315'; cctx.beginPath(); cctx.arc(463, 221, 45, 0, Math.PI * 2); cctx.fill();
  cctx.fillStyle = '#2d3238'; cctx.beginPath(); cctx.arc(463, 221, 40, 0, Math.PI * 2); cctx.fill();
  const tuneAng = ((state.freq - 88) / 20) * Math.PI * 10;
  cctx.fillStyle = '#4c545e';
  for (let i = 0; i < 20; i++) {
    const a = tuneAng + (i / 20) * Math.PI * 2;
    cctx.fillRect(Math.round(463 + Math.cos(a) * 36) - 1, Math.round(221 + Math.sin(a) * 36) - 1, 3, 3);
  }
  cctx.fillStyle = '#3f464f'; cctx.beginPath(); cctx.arc(463, 221, 28, 0, Math.PI * 2); cctx.fill();
  cctx.strokeStyle = '#ffffff'; cctx.lineWidth = 3;
  cctx.beginPath();
  cctx.moveTo(463 + Math.cos(tuneAng) * 8, 221 + Math.sin(tuneAng) * 8);
  cctx.lineTo(463 + Math.cos(tuneAng) * 33, 221 + Math.sin(tuneAng) * 33);
  cctx.stroke();

  // КОМПАКТНЫЕ КНОПКИ ПОШАГОВОЙ НАСТРОЙКИ ◀ / ▶
  const stepBtns = [
    { id: 'freq_down', x: 392, y: 248, w: 24, h: 20, label: '◀' },
    { id: 'freq_up',   x: 510, y: 248, w: 24, h: 20, label: '▶' }
  ];
  for (const sb of stepBtns) {
    const hovered = state.cuHover && state.cuHover.id === sb.id;
    cctx.fillStyle = '#111417';
    cctx.fillRect(sb.x, sb.y, sb.w, sb.h);
    cctx.fillStyle = hovered ? '#46505b' : '#2c333b';
    cctx.fillRect(sb.x + 2, sb.y + 2, sb.w - 4, sb.h - 4);
    cctx.fillStyle = hovered ? '#ffd89b' : '#c4baa3';
    cctx.font = 'bold 11px monospace';
    cctx.fillText(sb.label, sb.x + 7, sb.y + 14);
  }

  if (state.cuHover) {
    cctx.strokeStyle = 'rgba(255, 216, 155, 0.9)';
    cctx.lineWidth = 2;
    cctx.strokeRect(state.cuHover.x + 1, state.cuHover.y + 1, state.cuHover.w - 2, state.cuHover.h - 2);
  }
}

// --- 7.2 CLOSE-UP: СОВЕТСКАЯ ТОПОГРАФИЧЕСКАЯ КАРТА СЕКТОРА (566x296) ---
function drawMiniTree(x, y, col, scale = 1) {
  const s = scale;
  // Тень на грунте
  cctx.fillStyle = 'rgba(42, 33, 20, 0.22)';
  cctx.fillRect(Math.round(x + 1), Math.round(y + 1), Math.max(3, Math.round(5 * s)), 2);
  // Двухтоновая крона ели/кедра
  const darkCol = col === '#3d5730' ? '#2e4524' : (col === '#4d663e' ? '#364d2b' : '#24381c');
  cctx.fillStyle = col;
  cctx.fillRect(Math.round(x), Math.round(y - 6 * s), Math.max(2, Math.round(2 * s)), Math.max(2, Math.round(2 * s)));
  cctx.fillRect(Math.round(x - 2 * s), Math.round(y - 4 * s), Math.round(6 * s), Math.max(2, Math.round(2 * s)));
  cctx.fillRect(Math.round(x - 3 * s), Math.round(y - 2 * s), Math.round(8 * s), Math.max(2, Math.round(2 * s)));
  // Затенённая правая сторона кроны
  cctx.fillStyle = darkCol;
  cctx.fillRect(Math.round(x + 1), Math.round(y - 4 * s), Math.max(2, Math.round(3 * s)), Math.max(2, Math.round(2 * s)));
  cctx.fillRect(Math.round(x + 1), Math.round(y - 2 * s), Math.max(2, Math.round(4 * s)), Math.max(2, Math.round(2 * s)));
  // Ствол
  cctx.fillStyle = '#5c4b37';
  cctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(2 * s)), Math.max(2, Math.round(2 * s)));
}

function renderCloseupMap(t) {
  const cw = 566, ch = 296;
  cctx.clearRect(0, 0, cw, ch);

  // Деревянный планшет + металлический зажим сверху
  cctx.fillStyle = '#382417'; cctx.fillRect(0, 0, cw, ch);
  cctx.fillStyle = '#4f3320'; cctx.fillRect(4, 4, cw - 8, ch - 8);
  cctx.fillStyle = '#737a80'; cctx.fillRect(172, 0, 76, 12);
  cctx.fillStyle = '#a2abb3'; cctx.fillRect(176, 2, 68, 4);

  // Бумага карты (x: 12..404, y: 12..284)
  cctx.fillStyle = '#dfd1ad'; cctx.fillRect(12, 12, 392, 272);
  // Лёгкая винтажная фактура бумаги (зерно и потёртости)
  cctx.fillStyle = 'rgba(130, 102, 62, 0.06)';
  for (let gx = 24; gx < 394; gx += 19) {
    for (let gy = 24; gy < 274; gy += 17) {
      if ((gx * 7 + gy * 13) % 5 === 0) cctx.fillRect(gx, gy, 2, 1);
    }
  }

  // Классическая чёрно-кремовая градусная рамка по периметру
  cctx.strokeStyle = '#382a1a'; cctx.lineWidth = 1;
  cctx.strokeRect(16.5, 16.5, 383, 263);
  for (let bx = 18; bx < 394; bx += 24) {
    cctx.fillStyle = '#382a1a';
    cctx.fillRect(bx, 16, 12, 3);
    cctx.fillRect(bx, 277, 12, 3);
  }
  for (let by = 18; by < 276; by += 24) {
    cctx.fillStyle = '#382a1a';
    cctx.fillRect(16, by, 3, 12);
    cctx.fillRect(397, by, 3, 12);
  }

  // Заголовок топокарты
  cctx.fillStyle = '#2b2013';
  cctx.font = 'bold 10px monospace';
  cctx.fillText('ТОПОКАРТА СЕКТОРА № 11 · М 1:25 000', 84, 29);

  // Следы сгибов бумаги и лёгкий отпечаток от кружки
  cctx.fillStyle = 'rgba(110, 86, 52, 0.18)';
  cctx.fillRect(216, 36, 2, 240);
  cctx.fillRect(36, 158, 356, 2);
  cctx.fillStyle = 'rgba(255, 248, 232, 0.22)';
  cctx.fillRect(218, 36, 1, 240);
  cctx.fillRect(36, 160, 356, 1);
  cctx.strokeStyle = 'rgba(115, 74, 36, 0.16)'; cctx.lineWidth = 3;
  cctx.beginPath(); cctx.arc(344, 88, 26, 0, Math.PI * 2); cctx.stroke();

  // --- ЕДИНЫЙ НЕПРЕРЫВНЫЙ ЛАНДШАФТ (клип внутри области карты x:18..396, y:34..274) ---
  cctx.save();
  cctx.beginPath();
  cctx.rect(18, 34, 378, 240);
  cctx.clip();

  // 0. Фоновые топографические горизонтали рельефа по всей местности
  cctx.strokeStyle = 'rgba(158, 117, 75, 0.32)';
  cctx.lineWidth = 1;
  [
    [[26, 66], [120, 52], [220, 74], [308, 48], [392, 62]],
    [[28, 122], [116, 108], [210, 128], [312, 112], [392, 130]],
    [[28, 198], [122, 186], [218, 204], [310, 190], [392, 206]],
    [[30, 252], [126, 240], [224, 262], [320, 244], [390, 256]]
  ].forEach((pts, idx) => {
    cctx.strokeStyle = idx % 2 === 0 ? 'rgba(181, 154, 114, 0.48)' : 'rgba(158, 117, 75, 0.30)';
    cctx.beginPath();
    cctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
      cctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    cctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    cctx.stroke();
  });

  // 1. Лесные массивы (оливковые подложки + многотоновые ели и кедры) в Б-1, В-2, Г-3 + опушки
  cctx.fillStyle = 'rgba(116, 142, 92, 0.34)';
  cctx.fillRect(130, 44, 84, 52);  // Б-1 Кедрач
  cctx.fillRect(218, 102, 84, 52); // В-2 Ельник
  cctx.fillRect(306, 160, 84, 52); // Г-3 Чаща
  cctx.fillRect(130, 102, 84, 18); // край леса в Б-2 севернее просеки
  cctx.fillRect(130, 138, 84, 18); // край леса в Б-2 южнее просеки
  cctx.fillRect(220, 46, 56, 36);  // перелесок в В-1
  cctx.fillRect(42, 46, 22, 44);   // западная опушка в А-1
  [
    // Б-1 Кедрач
    [140, 56, '#3d5730', 1.05], [156, 52, '#4d663e', 0.9], [174, 60, '#2e4524', 1.1],
    [194, 55, '#4d663e', 0.95], [206, 66, '#3d5730', 0.85], [146, 78, '#2e4524', 1.0],
    [168, 76, '#4d663e', 1.15], [188, 82, '#3d5730', 0.95], [202, 86, '#2e4524', 0.85],
    // Б-2 опушки у просеки
    [138, 112, '#4d663e', 0.8], [188, 110, '#3d5730', 0.85], [204, 113, '#2e4524', 0.75],
    [142, 149, '#3d5730', 0.85], [198, 150, '#4d663e', 0.8],
    // В-1 перелесок
    [232, 58, '#4d663e', 0.85], [250, 54, '#3d5730', 0.95], [266, 64, '#2e4524', 0.8],
    // В-2 Ельник
    [228, 115, '#2e4524', 1.05], [244, 112, '#4d663e', 0.95], [264, 118, '#3d5730', 1.15],
    [286, 114, '#2e4524', 0.9], [234, 136, '#3d5730', 1.0], [254, 138, '#4d663e', 1.1],
    [276, 134, '#2e4524', 0.95], [292, 144, '#3d5730', 0.85],
    // Г-3 Чаща
    [316, 173, '#2e4524', 1.1], [334, 169, '#3d5730', 1.0], [354, 176, '#4d663e', 1.15],
    [376, 172, '#2e4524', 0.95], [322, 194, '#3d5730', 1.05], [344, 198, '#2e4524', 1.1],
    [366, 192, '#4d663e', 0.95], [382, 200, '#3d5730', 0.85],
    // Краевые сосны у реки и сопки
    [50, 62, '#3d5730', 0.85], [56, 82, '#4d663e', 0.8],
    [224, 224, '#4d663e', 0.85], [286, 222, '#3d5730', 0.8]
  ].forEach(([tx, ty, col, sc]) => drawMiniTree(tx, ty, col, sc));

  // 2. Непрерывная извилистая река «р. Быстрая» (А-1 -> А-4) + песчаные берега + приток
  cctx.lineCap = 'round'; cctx.lineJoin = 'round';
  const drawRiverPath = () => {
    cctx.beginPath();
    cctx.moveTo(76, 40);
    cctx.bezierCurveTo(98, 72, 60, 96, 86, 128);
    cctx.bezierCurveTo(104, 152, 64, 178, 78, 212);
    cctx.bezierCurveTo(88, 236, 74, 256, 82, 274);
  };
  // Песчаные берега
  cctx.strokeStyle = '#cbb88d'; cctx.lineWidth = 22;
  drawRiverPath(); cctx.stroke();
  // Мелководье
  cctx.strokeStyle = '#99bfd1'; cctx.lineWidth = 16;
  drawRiverPath(); cctx.stroke();
  // Глубокий фарватер
  cctx.strokeStyle = '#4e89ab'; cctx.lineWidth = 9;
  drawRiverPath(); cctx.stroke();
  // Стрежень течения
  cctx.strokeStyle = 'rgba(34, 82, 112, 0.55)'; cctx.lineWidth = 1.5; cctx.setLineDash([6, 5]);
  drawRiverPath(); cctx.stroke();
  cctx.setLineDash([]);

  // Ручей-приток из Б-1
  cctx.strokeStyle = '#cbb88d'; cctx.lineWidth = 7;
  cctx.beginPath(); cctx.moveTo(138, 72); cctx.quadraticCurveTo(108, 78, 84, 72); cctx.stroke();
  cctx.strokeStyle = '#99bfd1'; cctx.lineWidth = 5; cctx.stroke();
  cctx.strokeStyle = '#4e89ab'; cctx.lineWidth = 2.5; cctx.stroke();

  // Подпись реки
  cctx.fillStyle = '#1f4f6b'; cctx.font = 'italic bold 8px monospace';
  cctx.fillText('р. Быстрая', 42, 118);

  // Брод в А-3 (перекат, буруны, брёвна мостка и камешки)
  cctx.fillStyle = 'rgba(238, 246, 250, 0.72)';
  [[68, 179, 8, 2], [79, 182, 10, 2], [71, 187, 9, 2], [82, 190, 7, 2]].forEach(([rx, ry, rw, rh]) => {
    cctx.fillRect(rx, ry, rw, rh);
  });
  cctx.strokeStyle = '#5c4630'; cctx.lineWidth = 1; cctx.setLineDash([3, 3]);
  cctx.beginPath(); cctx.moveTo(54, 184); cctx.lineTo(108, 184); cctx.stroke();
  cctx.setLineDash([]);
  // Деревянный настил / камни брода
  cctx.fillStyle = '#8a6b48'; cctx.fillRect(72, 182, 14, 4);
  cctx.fillStyle = '#5c4228';
  cctx.fillRect(74, 181, 2, 6); cctx.fillRect(82, 181, 2, 6);
  cctx.fillStyle = '#736d65';
  cctx.fillRect(67, 183, 3, 3); cctx.fillRect(88, 185, 3, 2);

  // Кордон в А-4 (детализированная сторожка с крышей, окном, дверью и дымом из трубы)
  cctx.fillStyle = 'rgba(42, 30, 18, 0.25)'; cctx.fillRect(101, 244, 16, 3);
  cctx.fillStyle = '#6e4a2c'; cctx.fillRect(100, 235, 14, 10); // сруб
  cctx.fillStyle = '#4a311c'; cctx.fillRect(102, 239, 3, 6);  // дверь
  cctx.fillStyle = '#ffd980'; cctx.fillRect(108, 238, 4, 3);  // тёплое окошко
  cctx.fillStyle = '#524942'; cctx.fillRect(110, 228, 3, 5);  // печная труба
  cctx.fillStyle = 'rgba(245, 242, 235, 0.65)';
  cctx.fillRect(111, 225, 3, 2); cctx.fillRect(113, 222, 4, 2); // дымок
  cctx.fillStyle = '#8f3a2a'; // двускатная крыша
  cctx.beginPath(); cctx.moveTo(98, 236); cctx.lineTo(107, 229); cctx.lineTo(116, 236); cctx.closePath(); cctx.fill();

  // 3. Рельефные горизонтали, бергштрихи и вершины в Г-1 (▲412м) и В-4 (▲368м)
  const drawHillContours = (cx, cy, rx, ry, angle) => {
    cctx.strokeStyle = '#9e754b'; cctx.lineWidth = 1;
    [1, 0.68, 0.42].forEach((k) => {
      cctx.beginPath();
      cctx.ellipse(cx, cy, rx * k, ry * k, angle, 0, Math.PI * 2);
      cctx.stroke();
    });
    // Бергштрихи (короткие штрихи по скату вниз)
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const bx1 = cx + Math.cos(a) * rx * 0.68;
      const by1 = cy + Math.sin(a) * ry * 0.68;
      const bx2 = cx + Math.cos(a) * (rx * 0.68 + 4);
      const by2 = cy + Math.sin(a) * (ry * 0.68 + 4);
      cctx.beginPath(); cctx.moveTo(bx1, by1); cctx.lineTo(bx2, by2); cctx.stroke();
    }
  };
  drawHillContours(348, 69, 34, 21, -0.2);
  drawHillContours(258, 243, 32, 19, 0.15);
  // Треугольные знаки триангуляции и подписи высот
  cctx.fillStyle = '#5c3c1e';
  cctx.beginPath(); cctx.moveTo(338, 65); cctx.lineTo(334, 72); cctx.lineTo(342, 72); cctx.closePath(); cctx.fill();
  cctx.beginPath(); cctx.moveTo(248, 239); cctx.lineTo(244, 246); cctx.lineTo(252, 246); cctx.closePath(); cctx.fill();
  cctx.font = 'bold 8px monospace';
  cctx.fillText('412м', 344, 72);
  cctx.fillText('368м', 254, 246);

  // 4. Просека в Б-2 + ЛЭП/квартальные столбы + тропа в Б-3 + заснеженный зимник в Б-4
  cctx.fillStyle = '#e8dec2'; cctx.fillRect(130, 121, 84, 14);
  cctx.strokeStyle = '#9c835c'; cctx.lineWidth = 1;
  cctx.beginPath(); cctx.moveTo(130, 121); cctx.lineTo(214, 121); cctx.stroke();
  cctx.beginPath(); cctx.moveTo(130, 135); cctx.lineTo(214, 135); cctx.stroke();
  // Квартальные столбы / опоры на просеке
  cctx.fillStyle = '#5c4228';
  [140, 164, 188, 206].forEach((px) => {
    cctx.fillRect(px, 123, 2, 7);
    cctx.fillRect(px - 2, 124, 6, 1);
  });
  // Тропа на юг через Б-3
  cctx.strokeStyle = '#7d6342'; cctx.setLineDash([4, 3]);
  cctx.beginPath(); cctx.moveTo(130, 128); cctx.lineTo(214, 128); cctx.stroke();
  cctx.beginPath(); cctx.moveTo(172, 128); cctx.quadraticCurveTo(166, 172, 174, 214); cctx.stroke();
  cctx.setLineDash([]);
  // Ориентир: сломанная берёза в Б-2
  cctx.fillStyle = '#f5f2eb'; cctx.fillRect(166, 117, 3, 10); cctx.fillRect(169, 119, 7, 2);
  cctx.fillStyle = '#2b2013'; cctx.fillRect(166, 120, 2, 1); cctx.fillRect(167, 124, 2, 1);
  // Зимник в Б-4 (две заснеженные колеи)
  cctx.strokeStyle = 'rgba(247, 244, 234, 0.85)'; cctx.lineWidth = 6;
  cctx.beginPath(); cctx.moveTo(174, 214); cctx.bezierCurveTo(182, 232, 162, 248, 170, 268); cctx.stroke();
  cctx.strokeStyle = '#8f7553'; cctx.lineWidth = 1; cctx.setLineDash([5, 2]);
  cctx.beginPath(); cctx.moveTo(172, 214); cctx.bezierCurveTo(180, 232, 160, 248, 168, 268); cctx.stroke();
  cctx.beginPath(); cctx.moveTo(176, 214); cctx.bezierCurveTo(184, 232, 164, 248, 172, 268); cctx.stroke();
  cctx.setLineDash([]);

  // 5. Гарище в Г-2 (пепельно-угольный градиент, обгоревшие стволы и пни)
  cctx.fillStyle = 'rgba(72, 68, 64, 0.36)';
  cctx.beginPath(); cctx.ellipse(348, 130, 38, 22, -0.1, 0, Math.PI * 2); cctx.fill();
  cctx.fillStyle = 'rgba(42, 38, 36, 0.28)';
  cctx.beginPath(); cctx.ellipse(346, 132, 24, 13, 0.2, 0, Math.PI * 2); cctx.fill();
  cctx.fillStyle = '#24211f';
  [[322, 120], [342, 114], [364, 126], [336, 138], [368, 140], [352, 129]].forEach(([px, py], i) => {
    cctx.fillRect(px, py, 2, 6);
    cctx.fillRect(px - 1, py + 5, 4, 2);
    if (i % 2 === 0) {
      cctx.fillRect(px + 2, py + 2, 6, 1); // поваленный обугленный ствол
    }
  });

  // 6. Чёрное болото в Г-4 (кочки мха, тёмные окна воды, осока, топоштриховка)
  cctx.fillStyle = 'rgba(54, 145, 140, 0.24)'; cctx.fillRect(308, 218, 80, 52);
  // Окна тёмной болотной воды
  cctx.fillStyle = 'rgba(30, 89, 88, 0.55)';
  cctx.beginPath(); cctx.ellipse(332, 236, 12, 6, 0.1, 0, Math.PI * 2); cctx.fill();
  cctx.beginPath(); cctx.ellipse(364, 248, 14, 7, -0.15, 0, Math.PI * 2); cctx.fill();
  // Мшистые кочки и осока
  cctx.fillStyle = '#4e6b48';
  [[318, 232], [348, 228], [326, 252], [354, 258], [376, 234]].forEach(([hx, hy]) => {
    cctx.fillRect(hx, hy, 5, 3);
    cctx.fillStyle = '#2d4729';
    cctx.fillRect(hx + 1, hy - 2, 1, 2); cctx.fillRect(hx + 3, hy - 2, 1, 2);
    cctx.fillStyle = '#4e6b48';
  });
  // Топографическая штриховка топи
  cctx.fillStyle = '#2b7a78';
  for (let by = 224; by <= 262; by += 7) {
    cctx.fillRect(314 + (by % 14 === 0 ? 4 : 0), by, 26, 1);
    cctx.fillRect(348 + (by % 14 === 0 ? 0 : 4), by, 28, 1);
  }
  // Пульсирующий бирюзовый маячок аномалии в Г-4, если аномалия обнаружена
  if (state.anomalyFound) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
    cctx.fillStyle = `rgba(64, 224, 208, ${(0.22 + pulse * 0.28).toFixed(2)})`;
    cctx.beginPath(); cctx.arc(348, 242, 9 + pulse * 5, 0, Math.PI * 2); cctx.fill();
    cctx.fillStyle = '#40e0d0';
    cctx.beginPath(); cctx.arc(348, 242, 3.5, 0, Math.PI * 2); cctx.fill();
    cctx.fillStyle = '#e0ffff';
    cctx.fillRect(347, 241, 2, 2);
  }

  // 7. Сектор обзора с балкона Вышки 11 (В-3, x=259, y=186) на колонки А–Г
  cctx.fillStyle = 'rgba(184, 37, 30, 0.045)';
  cctx.beginPath();
  cctx.moveTo(259, 178);
  cctx.lineTo(44, 42);
  cctx.lineTo(386, 42);
  cctx.closePath();
  cctx.fill();
  cctx.strokeStyle = 'rgba(184, 37, 30, 0.34)';
  cctx.lineWidth = 1;
  cctx.setLineDash([4, 4]);
  [44, 130, 218, 306, 386].forEach((vx) => {
    cctx.beginPath();
    cctx.moveTo(259, 178);
    cctx.lineTo(vx, 42);
    cctx.stroke();
  });
  cctx.setLineDash([]);
  // Плашка связи с табличками А–Г на балконе
  cctx.fillStyle = 'rgba(223, 209, 173, 0.84)';
  cctx.fillRect(190, 43, 126, 11);
  cctx.fillStyle = '#8c221b';
  cctx.font = 'bold 8px monospace';
  cctx.fillText('ОБЗОР С БАЛКОНА (А–Г)', 194, 51);

  cctx.restore();

  // 8. Сетка 4x4 и подписи координат
  const targetSos = NIGHT_CONFIGS[Math.min(5, state.night)].sosCell;
  cctx.font = 'bold 10px monospace';
  for (let c = 0; c < 4; c++) {
    cctx.fillStyle = '#382a1a';
    cctx.fillText(MAP_COLS[c], 78 + c * 88, 39);
  }
  for (let r = 0; r < 4; r++) {
    cctx.fillStyle = '#382a1a';
    cctx.fillText(String(r + 1), 26, 74 + r * 58);
    for (let c = 0; c < 4; c++) {
      const coord = `${MAP_COLS[c]}-${r + 1}`;
      const cell = MAP_CELLS[coord];
      const x = 40 + c * 88, y = 42 + r * 58;
      const isHovered = state.cuHover && state.cuHover.id === `cell:${coord}`;
      const isPinned = state.pinnedCell === coord;

      if (isHovered) {
        cctx.fillStyle = 'rgba(255, 224, 150, 0.24)';
        cctx.fillRect(x + 1, y + 1, 84, 54);
      }

      cctx.strokeStyle = 'rgba(64, 48, 30, 0.42)'; cctx.lineWidth = 1;
      cctx.strokeRect(x + 0.5, y + 0.5, 86, 56);

      if (isPinned) {
        cctx.strokeStyle = '#d92920';
        cctx.lineWidth = 2;
        cctx.strokeRect(x + 1.5, y + 1.5, 83, 53);
      }

      // Треугольные топознаки вышек
      if (cell.tower7) {
        cctx.fillStyle = '#1f548c';
        cctx.beginPath(); cctx.moveTo(x + 43, y + 12); cctx.lineTo(x + 35, y + 26); cctx.lineTo(x + 51, y + 26); cctx.closePath(); cctx.fill();
      }
      if (cell.tower11) {
        cctx.fillStyle = '#b8251e';
        cctx.beginPath(); cctx.moveTo(x + 43, y + 12); cctx.lineTo(x + 35, y + 26); cctx.lineTo(x + 51, y + 26); cctx.closePath(); cctx.fill();
        cctx.fillStyle = '#b8251e'; cctx.font = 'bold 8px monospace'; cctx.fillText('МЫ', x + 54, y + 22);
      }

      if (coord === targetSos && state.touristRescued) {
        cctx.fillStyle = '#1e8542'; cctx.fillRect(x + 4, y + 4, 10, 10);
        cctx.fillStyle = '#fff'; cctx.font = 'bold 8px monospace'; cctx.fillText('✓', x + 6, y + 12);
      }
      const targetAnomaly = NIGHT_CONFIGS[Math.min(5, state.night)].anomalyCell || 'Г-4';
      if (coord === targetAnomaly && state.anomalyFound) {
        cctx.fillStyle = '#1ba39c'; cctx.fillRect(x + 4, y + 4, 10, 10);
        cctx.fillStyle = '#fff'; cctx.font = 'bold 8px monospace'; cctx.fillText('!', x + 7, y + 12);
      }

      cctx.fillStyle = '#2e2214'; cctx.font = 'bold 9px monospace';
      cctx.fillText(cell.label, x + 5, y + 51);

      // Объёмная красная канцелярская кнопка
      if (isPinned) {
        cctx.fillStyle = 'rgba(0,0,0,0.4)';
        cctx.beginPath(); cctx.arc(x + 47, y + 31, 8, 0, Math.PI * 2); cctx.fill();
        cctx.fillStyle = '#d92920';
        cctx.beginPath(); cctx.arc(x + 43, y + 27, 8, 0, Math.PI * 2); cctx.fill();
        cctx.fillStyle = '#ff9c96';
        cctx.fillRect(x + 39, y + 23, 4, 3);
      }
    }
  }

  // --- ПРАВАЯ ПАНЕЛЬ ПЛАНШЕТА (x: 416..548) ---
  // 1. Кнопка диегетической рекламы: [ ПЕЛЕНГ ВЫШКИ 7 · РЕКЛАМА ] (y: 20..48)
  cctx.fillStyle = '#1e2c3a'; cctx.fillRect(416, 20, 132, 28);
  cctx.strokeStyle = '#6da7d6'; cctx.lineWidth = 1.5;
  cctx.strokeRect(416.5, 20.5, 131, 27);
  cctx.fillStyle = '#d9ecff'; cctx.font = 'bold 9px monospace';
  cctx.fillText('ПЕЛЕНГ ВЫШКИ 7', 436, 32);
  cctx.fillStyle = '#ffd659'; cctx.font = 'bold 8px monospace';
  cctx.fillText('· РЕКЛАМА ·', 450, 43);

  // 2. Карточка «ТЕКУЩАЯ ЦЕЛЬ» (y: 54..118)
  cctx.fillStyle = '#1b140d'; cctx.fillRect(416, 54, 132, 64);
  cctx.strokeStyle = '#c79c44'; cctx.lineWidth = 1;
  cctx.strokeRect(416.5, 54.5, 131, 63);
  cctx.fillStyle = '#ffd89b'; cctx.font = 'bold 9px monospace';
  cctx.fillText('ТЕКУЩАЯ ЦЕЛЬ', 442, 66);

  let goalLines;
  let goalCol = '#e8dcc2';
  if (state.flare.active) {
    goalLines = ['Сигнальная ракета!', 'Найдите вспышку с', 'балкона и отметьте'];
    goalCol = '#ff9f6e';
  } else if (state.smoke.active) {
    goalLines = ['Очаг дыма в тайге!', 'Определите квадрат', 'с балкона и передайте'];
    goalCol = '#ffd659';
  } else if (!state.touristRescued && state.tasksRevealed?.sos) {
    goalLines = ['Потерянный турист', 'Слушайте 91.4 MHz и', 'отметьте ориентир'];
    goalCol = '#ffd659';
  } else if (!state.anomalyFound && state.tasksRevealed?.anomaly) {
    const aCode = NIGHT_CONFIGS[Math.min(5, state.night)].anomalyCode || '031';
    goalLines = [`Код ${aCode} с 99.3 MHz`, 'Сверьте с Журналом', 'и отметьте сектор'];
    goalCol = '#75f0e8';
  } else {
    goalLines = ['Смотрите ориентиры', 'в эфире и на балконе'];
  }
  cctx.fillStyle = goalCol;
  cctx.font = '9px monospace';
  goalLines.forEach((line, i) => {
    cctx.fillText(line, 423, 81 + i * 13);
  });

  // 3. Компактная ЛЕГЕНДА КАРТЫ (y: 124..186)
  cctx.fillStyle = '#2b1c12'; cctx.fillRect(416, 124, 132, 62);
  cctx.strokeStyle = '#73583c'; cctx.lineWidth = 1; cctx.strokeRect(416.5, 124.5, 131, 61);
  cctx.fillStyle = '#ffd89b'; cctx.font = 'bold 9px monospace'; cctx.fillText('ЛЕГЕНДА КАРТЫ', 442, 134);
  cctx.font = '9px monospace';
  const leg = [
    ['#4e89ab', 'Река Быстрая'],
    ['#d4c49c', 'Просека / тропа'],
    ['#2b7a78', 'Болото (топь)'],
    ['#9e754b', 'Высота (▲)'],
    ['#b8251e', 'Вышка (△)']
  ];
  leg.forEach(([col, txt], i) => {
    cctx.fillStyle = col; cctx.fillRect(423, 140 + i * 10, 10, 5);
    cctx.fillStyle = '#e0d6be'; cctx.fillText(txt, 439, 145 + i * 10);
  });

  // 4. Выбранный квадрат (y: 192..216)
  cctx.fillStyle = '#1f150d'; cctx.fillRect(416, 192, 132, 24);
  cctx.strokeStyle = state.pinnedCell ? '#58f296' : '#5c4630';
  cctx.lineWidth = 1;
  cctx.strokeRect(416.5, 192.5, 131, 23);
  cctx.fillStyle = state.pinnedCell ? '#58f296' : '#b8ad98';
  cctx.font = 'bold 9px monospace';
  const selTxt = state.pinnedCell
    ? `КВ. ${state.pinnedCell} · ${MAP_CELLS[state.pinnedCell].label.toUpperCase()}`
    : 'КЛИКНИТЕ КВАДРАТ';
  cctx.fillText(selTxt.slice(0, 20), 422, 207);

  // 5. Крупная кнопка «ПЕРЕДАТЬ КООРДИНАТЫ» (y: 222..276)
  if (state.pinnedCell) {
    cctx.fillStyle = '#1e7a3d'; cctx.fillRect(416, 222, 132, 54);
    cctx.fillStyle = '#29964e'; cctx.fillRect(419, 225, 126, 48);
    cctx.strokeStyle = '#70ff9e'; cctx.lineWidth = 1;
    cctx.strokeRect(416.5, 222.5, 131, 53);
    cctx.fillStyle = '#d4ffe1'; cctx.font = 'bold 9px monospace';
    cctx.fillText('2. ПЕРЕДАТЬ', 448, 238);
    cctx.fillStyle = '#ffffff'; cctx.font = 'bold 11px monospace';
    cctx.fillText('КООРДИНАТЫ', 444, 254);
    cctx.fillStyle = '#ffe999'; cctx.font = 'bold 9px monospace';
    cctx.fillText(`КВ. ${state.pinnedCell}`, 462, 268);
  } else {
    cctx.fillStyle = '#3a2e20'; cctx.fillRect(416, 222, 132, 54);
    cctx.fillStyle = '#4a3c2a'; cctx.fillRect(419, 225, 126, 48);
    cctx.fillStyle = '#c4b79f'; cctx.font = 'bold 9px monospace';
    cctx.fillText('1. ВЫБЕРИТЕ', 448, 241);
    cctx.fillStyle = '#9c907b'; cctx.font = 'bold 9px monospace';
    cctx.fillText('КВАДРАТ НА КАРТЕ', 430, 258);
  }

  if (state.cuHover) {
    cctx.strokeStyle = 'rgba(255, 216, 155, 0.95)';
    cctx.lineWidth = 2;
    cctx.strokeRect(state.cuHover.x + 1, state.cuHover.y + 1, state.cuHover.w - 2, state.cuHover.h - 2);
  }
}

// --- 7.3 CLOSE-UP: ЖУРНАЛ СМЕН (556x292) ---
function renderCloseupJournal() {
  const cw = 556, ch = 292;
  cctx.clearRect(0, 0, cw, ch);

  cctx.fillStyle = '#3d2218'; cctx.fillRect(8, 8, cw - 16, ch - 16);
  cctx.fillStyle = '#573324'; cctx.fillRect(13, 13, cw - 26, ch - 26);
  cctx.fillStyle = '#e8dec5'; cctx.fillRect(24, 20, 250, 252); cctx.fillRect(282, 20, 250, 252);
  cctx.fillStyle = '#b5a788'; cctx.fillRect(274, 20, 8, 252);
  cctx.fillStyle = '#a82c26'; cctx.fillRect(276, 20, 4, 266);

  // Красные поля и линовка
  cctx.fillStyle = 'rgba(184, 50, 42, 0.25)';
  cctx.fillRect(42, 20, 1, 252);
  cctx.fillRect(512, 20, 1, 252);
  cctx.fillStyle = 'rgba(110, 130, 150, 0.25)';
  for (let ly = 48; ly < 266; ly += 18) {
    cctx.fillRect(30, ly, 238, 1);
    cctx.fillRect(288, ly, 238, 1);
  }

  // Левая страница: Только выполненные отметки смены, счётчики и коды (актуальные задачи — на экране в HUD)
  cctx.fillStyle = '#241b12'; cctx.font = 'bold 13px monospace';
  cctx.fillText(`ОТМЕТКИ СМЕНЫ · НОЧЬ ${state.night}`, 48, 40);
  cctx.font = 'bold 10px monospace';
  const taskStatus = getShiftTaskStatus();
  const completedTasks = taskStatus.tasks.filter(t => t.done);
  if (completedTasks.length === 0) {
    cctx.fillStyle = '#7b6b58';
    cctx.font = 'italic 10px monospace';
    cctx.fillText('Выполненные дела и события', 48, 66);
    cctx.fillText('будут отмечаться здесь по ходу', 48, 84);
    cctx.fillText('ночного дежурства.', 48, 102);
  } else {
    completedTasks.forEach((task, i) => {
      const y = 64 + i * 21;
      cctx.fillStyle = '#1e6e3a';
      cctx.fillText(`[✓] ${task.label}`, 48, y);
    });
  }

  cctx.fillStyle = '#594836'; cctx.font = '10px monospace';
  cctx.fillText(`Частоты: ${state.discoveredFreqs.size}/${STATIONS.length} · Дров: ${state.logsThrown} · Чай: ${state.teaDrunk}`, 48, 206);
  cctx.fillText(`Событий: ${state.flaresReported + state.smokesReported + state.planesServed} · Метео: ${state.meteoReports}`, 48, 222);

  // Компактная таблица кодов 99.3 внизу левой страницы
  cctx.fillStyle = 'rgba(40, 74, 133, 0.08)';
  cctx.fillRect(46, 236, 220, 24);
  cctx.strokeStyle = 'rgba(40, 74, 133, 0.45)';
  cctx.lineWidth = 1;
  cctx.strokeRect(46, 236, 220, 24);
  cctx.fillStyle = '#284a85';
  cctx.font = 'bold 9px monospace';
  cctx.fillText('КОДЫ 99.3: 031=Г-4 · 104=А-1 · 218=В-4', 51, 252);

  // Правая страница: Только журнал записей эфира и сдача смены
  cctx.fillStyle = '#241b12'; cctx.font = 'bold 13px monospace';
  cctx.fillText('ЗАПИСИ ЭФИРА И СОБЫТИЙ', 300, 40);
  cctx.font = '10px monospace';
  if (state.journalEntries.length === 0) {
    cctx.fillStyle = '#736450';
    cctx.fillText('Пока тихо. Настройте приёмник', 294, 64);
    cctx.fillText('«Тайга-М» или осмотрите балкон.', 294, 80);
  } else {
    state.journalEntries.slice(0, 8).forEach((e, i) => {
      cctx.fillStyle = '#1f4d32';
      cctx.fillText(`${e.freq}: ${e.title.slice(0, 26)}`, 294, 62 + i * 18);
    });
  }

  // Крупная печать «ПОДПИСАТЬ И СДАТЬ СМЕНУ» (активна только когда все задачи выполнены)
  if (state.shiftSigned || taskStatus.canSignOff) {
    cctx.fillStyle = state.shiftSigned ? 'rgba(40, 74, 133, 0.10)' : 'rgba(40, 74, 133, 0.06)';
    cctx.fillRect(318, 214, 196, 52);
    cctx.strokeStyle = '#284a85'; cctx.lineWidth = 2;
    cctx.strokeRect(318, 214, 196, 52);
    cctx.fillStyle = state.shiftSigned ? '#284a85' : '#234075';
    cctx.font = 'bold 12px monospace';
    cctx.fillText(state.shiftSigned ? 'СМЕНА СДАНА' : 'ПОДПИСАТЬ И', 366, 236);
    cctx.fillText(state.shiftSigned ? 'ПОСТ № 11' : 'СДАТЬ СМЕНУ', 366, 254);
  } else {
    cctx.fillStyle = 'rgba(110, 96, 78, 0.08)';
    cctx.fillRect(318, 214, 196, 52);
    cctx.strokeStyle = '#8b7b66'; cctx.lineWidth = 1.5;
    cctx.strokeRect(318, 214, 196, 52);
    cctx.fillStyle = '#6f6150';
    cctx.font = 'bold 10px monospace';
    cctx.fillText('СНАЧАЛА ВЫПОЛНИТЕ', 350, 235);
    cctx.fillText(
      taskStatus.remainingCount > 0
        ? `ЗАДАЧИ (ОСТАЛОСЬ: ${taskStatus.remainingCount})`
        : 'ЖДИТЕ СОБЫТИЕ В ТАЙГЕ',
      340,
      252
    );
  }

  if (state.cuHover) {
    cctx.strokeStyle = 'rgba(232, 155, 72, 0.95)';
    cctx.strokeRect(state.cuHover.x - 2, state.cuHover.y - 2, state.cuHover.w + 4, state.cuHover.h + 4);
  }
}

// --- 7.4 CLOSE-UP: ЧУГУННАЯ БУРЖУЙКА (548x292) ---
function renderCloseupStove(t, dt) {
  const cw = 548, ch = 292;
  cctx.clearRect(0, 0, cw, ch);
  const heatK = state.heat / 100;

  // Чугунный корпус и верхняя плита
  cctx.fillStyle = '#1a1c22'; cctx.fillRect(62, 18, 290, 260);
  cctx.fillStyle = '#292c36'; cctx.fillRect(50, 10, 314, 16);
  cctx.fillStyle = '#474d5c'; cctx.fillRect(50, 10, 314, 3);
  // Боковые рёбра жёсткости
  cctx.fillStyle = '#252833';
  cctx.fillRect(70, 32, 10, 234); cctx.fillRect(334, 32, 10, 234);

  // Глубокая чугунная топка
  cctx.fillStyle = '#0d0e12'; cctx.fillRect(94, 52, 228, 152);
  if (heatK > 0.05) {
    // Тёплый отблеск огня на внутренних стенках топки
    addRadialLight(cctx, 208, 156, 12, 128, [
      [0, `rgba(255, 140, 36, ${(0.38 * heatK).toFixed(2)})`],
      [0.6, `rgba(180, 48, 12, ${(0.22 * heatK).toFixed(2)})`],
      [1, 'rgba(0,0,0,0)']
    ]);

    // Пульсирующий слой красных и оранжевых углей
    cctx.fillStyle = '#4f0d02'; cctx.fillRect(96, 186, 224, 18);
    for (let ex = 98; ex < 316; ex += 6) {
      const pulse = Math.sin(t * 5.5 + ex * 0.12);
      cctx.fillStyle = pulse > 0.35 ? '#f56816' : pulse > -0.2 ? '#b82508' : '#731404';
      cctx.fillRect(ex, 188 + (ex % 4), 5, 12 - (ex % 4));
    }

    // Объёмные обугленные поленья внутри топки с горящими трещинами
    cctx.fillStyle = '#261a14'; cctx.fillRect(114, 174, 96, 20);
    cctx.fillStyle = '#1c120d'; cctx.fillRect(192, 168, 108, 22);
    cctx.fillStyle = '#ff6a14';
    cctx.fillRect(126, 180, 28, 3); cctx.fillRect(166, 184, 24, 2);
    cctx.fillRect(210, 175, 36, 3); cctx.fillRect(256, 181, 26, 2);
    cctx.fillStyle = '#ffd659';
    cctx.fillRect(134, 181, 12, 1); cctx.fillRect(220, 176, 16, 1);

    // 22 динамических язычка пламени с заострёнными танцующими вершинами
    for (let i = 0; i < 22; i++) {
      const fx = 104 + i * 9.5;
      const p1 = t * (8.5 + (i % 4) * 2.4) + i * 0.9;
      const p2 = t * (14.0 + (i % 3) * 3.1) - i * 1.4;
      const wave = Math.sin(p1) * 0.55 + Math.cos(p2) * 0.45;
      const sway = Math.round(Math.sin(p1 * 0.8) * 4);
      const arch = 1 - Math.pow((i - 10.5) / 12.5, 2) * 0.55;
      const fh = Math.max(18, Math.round((34 + heatK * 92 + wave * 18) * arch));
      const baseY = 190;

      // Внешний глубокий красный слой (сужается к вершине)
      cctx.fillStyle = '#b82206';
      cctx.fillRect(Math.round(fx), baseY - Math.round(fh * 0.55), 10, Math.round(fh * 0.55));
      cctx.fillRect(Math.round(fx + 2 + sway * 0.5), baseY - Math.round(fh * 0.82), 6, Math.round(fh * 0.35));
      cctx.fillRect(Math.round(fx + 3 + sway), baseY - fh, 3, Math.round(fh * 0.25));

      // Оранжевый средний слой
      const oh = Math.round(fh * 0.76);
      cctx.fillStyle = '#f27816';
      cctx.fillRect(Math.round(fx + 1), baseY - Math.round(oh * 0.6), 8, Math.round(oh * 0.6));
      cctx.fillRect(Math.round(fx + 3 + sway * 0.5), baseY - oh, 4, Math.round(oh * 0.45));

      // Янтарно-жёлтый слой
      const yh = Math.round(fh * 0.52);
      cctx.fillStyle = '#ffcf48';
      cctx.fillRect(Math.round(fx + 2), baseY - Math.round(yh * 0.65), 6, Math.round(yh * 0.65));
      cctx.fillRect(Math.round(fx + 3 + sway * 0.3), baseY - yh, 3, Math.round(yh * 0.4));

      // Яркое бело-жёлтое ядро в центре
      if (i >= 5 && i <= 16 && heatK > 0.25) {
        const wh = Math.round(fh * 0.3);
        cctx.fillStyle = '#fff6cc';
        cctx.fillRect(Math.round(fx + 3), baseY - wh, 4, wh);
      }
    }

    // Постоянные живые искры в топке
    if (Math.random() < heatK * 0.45) {
      state.cuSparks.push({
        x: 112 + Math.random() * 190,
        y: 174 + Math.random() * 12,
        vx: (Math.random() - 0.5) * 44,
        vy: -45 - Math.random() * 75,
        life: 0.45 + Math.random() * 0.5
      });
    }
  }

  // Искры
  for (let i = state.cuSparks.length - 1; i >= 0; i--) {
    const sp = state.cuSparks[i];
    sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
    if (sp.life <= 0 || sp.y < 54) { state.cuSparks.splice(i, 1); continue; }
    cctx.fillStyle = sp.life > 0.35 ? '#fff2a6' : sp.life > 0.18 ? '#ff9429' : '#c4310c';
    cctx.fillRect(Math.round(sp.x), Math.round(sp.y), sp.life > 0.3 ? 4 : 3, sp.life > 0.3 ? 4 : 3);
  }

  // Решётчатая дверца на петлях (открытая влево или закрытая)
  if (!state.stoveDoorOpen) {
    cctx.fillStyle = '#1c1f26';
    for (let gx = 112; gx <= 304; gx += 22) {
      cctx.fillRect(gx, 52, 6, 152);
      if (heatK > 0.1) {
        cctx.fillStyle = `rgba(255, 130, 40, ${(0.22 * heatK).toFixed(2)})`;
        cctx.fillRect(gx, 90, 1, 108);
        cctx.fillStyle = '#1c1f26';
      }
    }
    cctx.strokeStyle = '#3d424f'; cctx.lineWidth = 5;
    cctx.strokeRect(94, 52, 228, 152);
    cctx.fillStyle = '#858d9e'; cctx.fillRect(306, 114, 18, 24);
  } else {
    cctx.fillStyle = '#23262e'; cctx.fillRect(18, 52, 72, 152);
    cctx.fillStyle = '#474d5c'; cctx.fillRect(88, 68, 6, 16); cctx.fillRect(88, 168, 6, 16); // петли
    cctx.fillStyle = '#16181d';
    for (let gx = 28; gx <= 78; gx += 12) cctx.fillRect(gx, 62, 5, 132);
  }

  // Зольник
  cctx.fillStyle = '#282c36'; cctx.fillRect(122, 222, 172, 34);
  cctx.fillStyle = '#5c6375'; cctx.fillRect(188, 236, 40, 8);

  // Чугунная заслонка тяги слева (x: 24, y: 224, w: 86, h: 36)
  const isSlow = state.stoveDraft === 'slow';
  cctx.fillStyle = '#14161c';
  cctx.fillRect(24, 224, 86, 36);
  cctx.strokeStyle = isSlow ? '#6b9eff' : '#e89b48';
  cctx.lineWidth = 1.5;
  cctx.strokeRect(24, 224, 86, 36);
  cctx.fillStyle = '#c4baa3';
  cctx.font = 'bold 8px monospace';
  cctx.fillText('ЗАСЛОНКА ТЯГИ', 30, 236);
  cctx.fillStyle = isSlow ? '#78b4ff' : '#ffad54';
  cctx.font = 'bold 10px monospace';
  cctx.fillText(isSlow ? 'ТЛЕНИЕ' : 'ОТКРЫТА', 30, 252);
  // Рычажок тяги
  cctx.fillStyle = '#5c6375';
  cctx.fillRect(92, 232, 10, 20);
  cctx.fillStyle = isSlow ? '#78b4ff' : '#e89b48';
  cctx.fillRect(90, isSlow ? 243 : 231, 14, 7);

  // Детализированная поленница берёзовых дров справа (область x: 382..512, y: 130..268)
  cctx.fillStyle = '#d4c8aa'; cctx.font = 'bold 11px monospace';
  cctx.fillText('БЕРЁЗОВЫЕ ДРОВА', 386, 110);
  const birchLogs = [
    { x: 382, y: 234, len: 128, h: 30, endW: 24, ox: 0, oy: 1, lent: [[28, 7, 15], [56, 15, 18], [88, 9, 13], [42, 22, 11], [96, 20, 14]], knot: [72, 12], peel: [62, 3, 18] },
    { x: 386, y: 202, len: 122, h: 29, endW: 23, ox: 1, oy: -1, lent: [[34, 5, 13], [68, 13, 19], [44, 20, 14], [92, 8, 12]], knot: [48, 14], peel: [80, 21, 16] },
    { x: 383, y: 170, len: 126, h: 28, endW: 22, ox: -1, oy: 0, lent: [[26, 8, 16], [60, 16, 14], [84, 6, 17], [46, 21, 11]], knot: [96, 15], peel: [38, 2, 15] },
    { x: 389, y: 138, len: 118, h: 27, endW: 21, ox: 0, oy: 1, lent: [[30, 6, 12], [58, 14, 16], [82, 8, 14], [42, 19, 13]], knot: [66, 9], peel: [52, 20, 14] }
  ];
  for (let i = 0; i < birchLogs.length; i++) {
    const lg = birchLogs[i];
    const bx = lg.x + Math.round(lg.endW * 0.55);
    const bw = lg.x + lg.len - bx;
    const cy = lg.y + lg.h * 0.5;
    const rx = lg.endW * 0.5;
    const ry = lg.h * 0.48;

    // Тёмная контактная тень под каждым поленом
    cctx.fillStyle = 'rgba(12, 8, 5, 0.55)';
    cctx.beginPath();
    cctx.ellipse(lg.x + lg.len * 0.52, lg.y + lg.h + 1, lg.len * 0.48, 4, 0, 0, Math.PI * 2);
    cctx.fill();

    // Цилиндрическая берёзовая кора со скруглёнными краями
    cctx.save();
    cctx.beginPath();
    cctx.moveTo(bx, lg.y + 1);
    cctx.lineTo(lg.x + lg.len - 5, lg.y + 1);
    cctx.quadraticCurveTo(lg.x + lg.len, lg.y + 1, lg.x + lg.len, cy);
    cctx.quadraticCurveTo(lg.x + lg.len, lg.y + lg.h - 1, lg.x + lg.len - 5, lg.y + lg.h - 1);
    cctx.lineTo(bx, lg.y + lg.h - 1);
    cctx.closePath();
    cctx.clip();

    // Основной градиент коры (#ede7da -> #dfd8c8 -> #c7bea8 -> #9e9480)
    cctx.fillStyle = '#dfd8c8';
    cctx.fillRect(bx, lg.y, bw, lg.h);
    cctx.fillStyle = '#ede7da';
    cctx.fillRect(bx, lg.y + 1, bw, 6);
    cctx.fillStyle = '#c7bea8';
    cctx.fillRect(bx, lg.y + lg.h - 9, bw, 6);
    cctx.fillStyle = '#9e9480';
    cctx.fillRect(bx, lg.y + lg.h - 3, bw, 3);

    // Тёмные чечевички (lenticels) и сучок на коре
    for (const [lxOff, lyOff, lw] of lg.lent) {
      cctx.fillStyle = '#2e2b26';
      cctx.fillRect(bx + lxOff, lg.y + lyOff, lw, 2);
      cctx.fillStyle = '#635c50';
      cctx.fillRect(bx + lxOff + 2, lg.y + lyOff + 1, Math.max(4, lw - 5), 1);
    }
    // Сучок
    const [kx, ky] = lg.knot;
    cctx.fillStyle = '#b0a690';
    cctx.beginPath(); cctx.ellipse(bx + kx, lg.y + ky, 6, 4, 0, 0, Math.PI * 2); cctx.fill();
    cctx.fillStyle = '#363028';
    cctx.beginPath(); cctx.ellipse(bx + kx, lg.y + ky, 3.5, 2.2, 0, 0, Math.PI * 2); cctx.fill();

    // Загнутый край отслаивающейся бересты
    const [px, py, pw] = lg.peel;
    cctx.fillStyle = '#8a7f6b';
    cctx.fillRect(bx + px, lg.y + py + 2, pw, 3);
    cctx.fillStyle = '#f2ede2';
    cctx.fillRect(bx + px - 1, lg.y + py, pw, 2);

    // Тёплый отсвет огня из печки на левой части коры
    const fireAlpha = 0.08 + 0.16 * heatK;
    const barkGlow = cctx.createLinearGradient(bx, 0, bx + 42, 0);
    barkGlow.addColorStop(0, `rgba(255, 132, 42, ${fireAlpha.toFixed(2)})`);
    barkGlow.addColorStop(1, 'rgba(255, 132, 42, 0)');
    cctx.fillStyle = barkGlow;
    cctx.fillRect(bx, lg.y, 44, lg.h);
    cctx.restore();

    // Овальный срез слева с годовыми кольцами, трещинками и тёплой тенью
    const cx = lg.x + rx;
    cctx.fillStyle = '#2e2b26';
    cctx.beginPath(); cctx.ellipse(cx, cy, rx + 1, ry + 1, 0, 0, Math.PI * 2); cctx.fill();
    cctx.fillStyle = '#c7bea8';
    cctx.beginPath(); cctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); cctx.fill();

    const woodGrad = cctx.createRadialGradient(cx - 2, cy - 3, 2, cx, cy, rx);
    woodGrad.addColorStop(0, '#e8cb99');
    woodGrad.addColorStop(0.65, '#d6af76');
    woodGrad.addColorStop(1, '#ab7e48');
    cctx.fillStyle = woodGrad;
    cctx.beginPath(); cctx.ellipse(cx, cy, rx - 2, ry - 2, 0, 0, Math.PI * 2); cctx.fill();

    // Концентрические годовые кольца
    cctx.strokeStyle = '#996d3b';
    cctx.lineWidth = 1;
    for (const scale of [0.72, 0.48, 0.25]) {
      cctx.beginPath();
      cctx.ellipse(cx + lg.ox * scale, cy + lg.oy * scale, (rx - 2) * scale, (ry - 2) * scale, 0, 0, Math.PI * 2);
      cctx.stroke();
    }
    // Сердцевина и радиальные трещинки
    cctx.fillStyle = '#5c3c1e';
    cctx.fillRect(Math.round(cx + lg.ox) - 1, Math.round(cy + lg.oy) - 1, 3, 3);
    cctx.strokeStyle = '#5c3c1e';
    cctx.beginPath();
    cctx.moveTo(cx + lg.ox, cy + lg.oy);
    cctx.lineTo(cx + rx - 3, cy + (i % 2 === 0 ? 2 : -3));
    cctx.moveTo(cx + lg.ox, cy + lg.oy);
    cctx.lineTo(cx - rx + 4, cy + (i % 2 === 0 ? -4 : 3));
    cctx.stroke();

    // Отблеск печного огня на левом торце полена
    cctx.fillStyle = `rgba(255, 138, 48, ${(0.10 + 0.18 * heatK).toFixed(2)})`;
    cctx.beginPath(); cctx.ellipse(cx - 1, cy, rx - 2, ry - 2, 0, 0, Math.PI * 2); cctx.fill();
  }

  // Кнопка диегетической рекламы: [ СНАБЖЕНИЕ МИ-2 · РЕКЛАМА ]
  cctx.fillStyle = '#1d2d22'; cctx.fillRect(382, 26, 148, 32);
  cctx.strokeStyle = '#6ec486'; cctx.lineWidth = 1.5;
  cctx.strokeRect(382.5, 26.5, 147, 31);
  cctx.fillStyle = '#dff7e6'; cctx.font = 'bold 9px monospace';
  cctx.fillText('СНАБЖЕНИЕ МИ-2', 410, 39);
  cctx.fillStyle = '#ffd659'; cctx.font = 'bold 8px monospace';
  cctx.fillText('· РЕКЛАМА ·', 426, 51);

  if (state.cuHover) {
    cctx.strokeStyle = 'rgba(255, 216, 155, 0.9)';
    cctx.lineWidth = 2;
    cctx.strokeRect(state.cuHover.x, state.cuHover.y, state.cuHover.w, state.cuHover.h);
  }
}

// --- 7.5 CLOSE-UP: МИКРОВОЛНОВКА (548x288) ---
function renderCloseupMicrowave(t) {
  const cw = 548, ch = 288;
  cctx.clearRect(0, 0, cw, ch);

  // Резиновые ножки снизу
  cctx.fillStyle = '#1f1d1a';
  cctx.fillRect(36, ch - 14, 38, 10);
  cctx.fillRect(cw - 74, ch - 14, 38, 10);
  cctx.fillStyle = '#3d3932';
  cctx.fillRect(38, ch - 14, 34, 2);
  cctx.fillRect(cw - 72, ch - 14, 34, 2);

  // Корпус из матовой бежевой стали со скошенными краями
  cctx.fillStyle = '#6e6858'; cctx.fillRect(8, 8, cw - 16, ch - 20);
  cctx.fillStyle = '#9e9682'; cctx.fillRect(10, 10, cw - 20, ch - 24);
  const bodyGrad = cctx.createLinearGradient(0, 14, 0, ch - 18);
  bodyGrad.addColorStop(0, '#ded7c5');
  bodyGrad.addColorStop(0.5, '#cfc7b2');
  bodyGrad.addColorStop(1, '#b8b09c');
  cctx.fillStyle = bodyGrad;
  cctx.fillRect(14, 14, cw - 28, ch - 32);

  // Фаска корпуса
  cctx.fillStyle = '#ede7d8'; cctx.fillRect(14, 14, cw - 28, 3);
  cctx.fillStyle = '#e0d9c8'; cctx.fillRect(14, 14, 3, ch - 32);
  cctx.fillStyle = '#8f8774'; cctx.fillRect(14, ch - 20, cw - 28, 2);

  // Текстура шлифованного металла
  for (let by = 18; by < ch - 22; by += 4) {
    cctx.fillStyle = by % 8 === 0 ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.035)';
    cctx.fillRect(18, by, cw - 36, 1);
  }

  // Вентиляционные прорези сверху и сбоку
  for (let vx = 34; vx < 190; vx += 8) {
    cctx.fillStyle = '#5c574b'; cctx.fillRect(vx, 20, 4, 8);
    cctx.fillStyle = '#e8e2d3'; cctx.fillRect(vx, 28, 4, 1);
  }
  for (let vy = 48; vy < 104; vy += 7) {
    cctx.fillStyle = '#5c574b'; cctx.fillRect(19, vy, 6, 3);
  }

  // Шильдик «ЭЛЕКТРОНИКА»
  cctx.fillStyle = '#262b33'; cctx.fillRect(380, 18, 148, 14);
  cctx.strokeStyle = '#858072'; cctx.lineWidth = 1;
  cctx.strokeRect(380.5, 18.5, 147, 13);
  cctx.fillStyle = '#d9d3c3'; cctx.font = 'bold 9px monospace';
  cctx.fillText('ЭЛЕКТРОНИКА · СВЧ', 402, 28);

  // Дверца и камера (координаты 32, 38, 332, 206 сохранены)
  cctx.fillStyle = '#2e2c26'; cctx.fillRect(32, 38, 332, 206);
  cctx.fillStyle = '#545047'; cctx.fillRect(34, 40, 328, 202);
  cctx.fillStyle = '#7a756a'; cctx.fillRect(34, 40, 328, 2);
  cctx.fillStyle = '#201e1a'; cctx.fillRect(40, 46, 316, 190);

  // Внутренняя камера
  const lit = state.microOpen || state.microRunning;
  cctx.fillStyle = lit ? '#453520' : '#141618';
  cctx.fillRect(42, 48, 312, 186);

  // Задняя стенка камеры с перспективой
  cctx.fillStyle = lit ? '#805c2b' : '#1c1f22';
  cctx.fillRect(66, 64, 264, 142);
  cctx.strokeStyle = lit ? '#59401f' : '#2a2e33';
  cctx.lineWidth = 1;
  cctx.beginPath();
  cctx.moveTo(42, 48); cctx.lineTo(66, 64);
  cctx.moveTo(354, 48); cctx.lineTo(330, 64);
  cctx.moveTo(42, 234); cctx.lineTo(66, 206);
  cctx.moveTo(354, 234); cctx.lineTo(330, 206);
  cctx.stroke();

  // Подсветка камеры и внутренняя лампа + вент. решётка
  if (lit) {
    const glow = cctx.createRadialGradient(292, 76, 8, 200, 145, 195);
    glow.addColorStop(0, 'rgba(255, 236, 168, 0.72)');
    glow.addColorStop(0.55, 'rgba(255, 186, 74, 0.42)');
    glow.addColorStop(1, 'rgba(255, 145, 36, 0.14)');
    cctx.fillStyle = glow;
    cctx.fillRect(42, 48, 312, 186);
  }
  // Лампа камеры (правый верхний угол задней стенки)
  cctx.fillStyle = lit ? '#fff5cc' : '#333029';
  cctx.fillRect(284, 70, 26, 10);
  // Вентиляционные отверстия внутри камеры
  cctx.fillStyle = lit ? '#3d2c16' : '#0f1113';
  for (let iy = 96; iy <= 156; iy += 8) {
    cctx.fillRect(292, iy, 22, 3);
  }

  // Стеклянный поворотный столик (кольцо и тарелка)
  cctx.strokeStyle = lit ? '#bfe3eb' : '#4a5d63';
  cctx.lineWidth = 2;
  cctx.beginPath(); cctx.ellipse(198, 212, 92, 13, 0, 0, Math.PI * 2); cctx.stroke();
  cctx.fillStyle = lit ? 'rgba(170, 220, 232, 0.25)' : 'rgba(90, 118, 128, 0.18)';
  cctx.beginPath(); cctx.ellipse(198, 212, 90, 12, 0, 0, Math.PI * 2); cctx.fill();
  cctx.strokeStyle = lit ? 'rgba(255,255,255,0.45)' : 'rgba(180,210,220,0.22)';
  cctx.lineWidth = 1;
  cctx.beginPath(); cctx.ellipse(198, 212, 58, 7, 0, 0, Math.PI * 2); cctx.stroke();

  // Миска с пельменями на столике (глубокая керамическая миска и горка лепных пельменей)
  if (state.microHasBowl || state.microRunning) {
    const wob = state.microRunning ? Math.round(Math.sin(t * 8) * 10) : 0;
    const bx = 197 + wob;
    // Тень от миски
    cctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    cctx.beginPath(); cctx.ellipse(bx, 211, 58, 8, 0, 0, Math.PI * 2); cctx.fill();

    // Горка пельменей (задний и передний ряд с защипленным краем и маслом)
    const dumplings = [
      [bx - 28, 180, 14, 9, -0.15],
      [bx + 26, 180, 14, 9, 0.15],
      [bx - 4,  176, 15, 10, 0],
      [bx - 36, 187, 15, 9, -0.1],
      [bx + 34, 187, 15, 9, 0.1],
      [bx - 14, 186, 16, 10, -0.05],
      [bx + 14, 186, 16, 10, 0.05],
      [bx,      183, 15, 9, 0]
    ];
    for (const [dx, dy, rx, ry, rot] of dumplings) {
      cctx.fillStyle = '#cfab63';
      cctx.beginPath(); cctx.ellipse(dx, dy + 2, rx, ry, rot, 0, Math.PI * 2); cctx.fill();
      cctx.fillStyle = '#f5dc98';
      cctx.beginPath(); cctx.ellipse(dx, dy, rx, ry - 1, rot, 0, Math.PI * 2); cctx.fill();
      // Защипленный гребешок теста и масляный блик
      cctx.fillStyle = '#fff0c2';
      cctx.beginPath(); cctx.ellipse(dx - 2, dy - 3, rx * 0.55, 2.5, rot, 0, Math.PI * 2); cctx.fill();
      cctx.fillStyle = '#a87d36';
      cctx.fillRect(Math.round(dx - 5), Math.round(dy - 4), 2, 1);
      cctx.fillRect(Math.round(dx), Math.round(dy - 5), 2, 1);
      cctx.fillRect(Math.round(dx + 4), Math.round(dy - 4), 2, 1);
    }
    // Веточка укропа и горошины перца
    cctx.fillStyle = '#4e7d34';
    cctx.fillRect(bx - 6, 174, 10, 2);
    cctx.fillRect(bx - 3, 172, 2, 5);
    cctx.fillRect(bx + 2, 173, 4, 2);
    cctx.fillStyle = '#33281d';
    cctx.fillRect(bx - 18, 182, 2, 2);
    cctx.fillRect(bx + 19, 184, 2, 2);
    cctx.fillRect(bx + 6, 179, 2, 2);

    // Глубокая керамическая миска
    cctx.fillStyle = '#cfc5b0';
    cctx.beginPath();
    cctx.moveTo(bx - 58, 189);
    cctx.lineTo(bx + 58, 189);
    cctx.quadraticCurveTo(bx + 52, 211, bx + 36, 212);
    cctx.lineTo(bx - 36, 212);
    cctx.quadraticCurveTo(bx - 52, 211, bx - 58, 189);
    cctx.closePath();
    cctx.fill();
    cctx.fillStyle = '#ede6d3';
    cctx.beginPath();
    cctx.moveTo(bx - 56, 189);
    cctx.lineTo(bx + 52, 189);
    cctx.quadraticCurveTo(bx + 44, 208, bx + 30, 209);
    cctx.lineTo(bx - 34, 209);
    cctx.quadraticCurveTo(bx - 49, 208, bx - 56, 189);
    cctx.closePath();
    cctx.fill();
    // Синяя каёмка советской миски
    cctx.fillStyle = '#356091';
    cctx.fillRect(bx - 56, 192, 112, 3);
    cctx.fillStyle = '#ffffff';
    cctx.fillRect(bx - 54, 189, 108, 2);
  }

  // Пар над готовыми разогретыми пельменями
  if (state.microCooked && (state.microHasBowl || state.microRunning)) {
    for (let s = 0; s < 4; s++) {
      const sy = 154 - ((Math.floor(t * 14) + s * 9) % 28);
      const sx = 178 + s * 13 + Math.round(Math.sin(t * 3 + s) * 3);
      cctx.fillStyle = 'rgba(255, 250, 235, 0.55)';
      cctx.fillRect(sx, sy, 3, 5);
    }
  }

  // Если дверца закрыта: объёмная рамка дверцы, тонированное стекло, RF-сетка и защёлка
  if (!state.microOpen) {
    cctx.fillStyle = 'rgba(15, 19, 24, 0.52)';
    cctx.fillRect(42, 48, 312, 186);
    cctx.fillStyle = 'rgba(10, 12, 15, 0.45)';
    for (let my = 50; my < 232; my += 4) {
      for (let mx = 44 + (my % 8 === 0 ? 0 : 2); mx < 352; mx += 4) {
        cctx.fillRect(mx, my, 2, 2);
      }
    }
    // Диагональное зеркальное отражение на стекле дверцы
    cctx.save();
    cctx.beginPath(); cctx.rect(42, 48, 312, 186); cctx.clip();
    cctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    cctx.beginPath();
    cctx.moveTo(64, 48); cctx.lineTo(104, 48);
    cctx.lineTo(42, 126); cctx.lineTo(42, 82);
    cctx.closePath(); cctx.fill();
    cctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    cctx.beginPath();
    cctx.moveTo(120, 48); cctx.lineTo(136, 48);
    cctx.lineTo(42, 166); cctx.lineTo(42, 148);
    cctx.closePath(); cctx.fill();
    cctx.restore();
    // Рамка закрытой дверцы и защёлка справа
    cctx.strokeStyle = '#33312c';
    cctx.lineWidth = 4;
    cctx.strokeRect(36, 42, 324, 198);
    cctx.fillStyle = '#252320';
    cctx.fillRect(356, 122, 6, 38);
  } else {
    // Дверца распахнута влево в перспективе (петли + торец стекла)
    cctx.fillStyle = '#2f2d29';
    cctx.fillRect(6, 34, 28, 214);
    cctx.fillStyle = '#5c584e';
    cctx.fillRect(10, 40, 20, 202);
    cctx.fillStyle = 'rgba(130, 175, 195, 0.28)';
    cctx.fillRect(13, 46, 14, 190);
    // Металлические петли
    cctx.fillStyle = '#9aa3ad';
    cctx.fillRect(30, 52, 8, 12);
    cctx.fillRect(30, 218, 8, 12);
  }

  // Панель управления справа (380, 38, 148, 206)
  cctx.fillStyle = '#8c8574'; cctx.fillRect(380, 38, 148, 206);
  cctx.fillStyle = '#bfb7a3'; cctx.fillRect(382, 40, 144, 202);
  cctx.fillStyle = '#d6cfbd'; cctx.fillRect(382, 40, 144, 2);

  // Дымчатое стекло 7-сегментного дисплея (392, 52, 124, 48)
  cctx.fillStyle = '#242926'; cctx.fillRect(390, 50, 128, 52);
  cctx.fillStyle = '#07170e'; cctx.fillRect(392, 52, 124, 48);
  // Призрачные неактивные сегменты
  cctx.fillStyle = '#123320'; cctx.font = 'bold 26px monospace';
  cctx.fillText('88:88', 412, 85);
  // Активное время
  cctx.fillStyle = '#58f296';
  const sec = state.microRunning ? Math.ceil(state.microTimer) : (state.microHasBowl ? 6 : 0);
  cctx.fillText(`00:0${sec}`, 412, 85);
  // Блик на дымчатом стекле дисплея
  cctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  cctx.fillRect(394, 54, 120, 10);

  // Статусные светодиоды под дисплеем
  const leds = [
    { x: 404, col: '#48d97c', lbl: 'СЕТЬ' },
    { x: 446, col: state.microRunning ? '#ff6a33' : '#4a261c', lbl: 'СВЧ' },
    { x: 488, col: state.microOpen ? '#f5c242' : '#3d341c', lbl: 'ДВЕРЬ' }
  ];
  for (const led of leds) {
    cctx.fillStyle = '#262420';
    cctx.fillRect(led.x - 1, 109, 8, 8);
    cctx.fillStyle = led.col;
    cctx.fillRect(led.x, 110, 6, 6);
    cctx.fillStyle = '#38342c'; cctx.font = 'bold 7px monospace';
    cctx.fillText(led.lbl, led.x - 6, 126);
  }

  // Кнопка СТАРТ (392, 134, 124, 48 — координаты сохранены)
  cctx.fillStyle = '#222624'; cctx.fillRect(392, 134, 124, 48);
  cctx.fillStyle = state.microRunning ? '#2b6e44' : '#3d423e';
  cctx.fillRect(394, 136, 120, 44);
  cctx.fillStyle = state.microRunning ? '#429662' : '#5e6660';
  cctx.fillRect(394, 136, 120, 3);
  cctx.fillStyle = '#242925';
  cctx.fillRect(394, 177, 120, 3);
  cctx.fillStyle = state.microRunning ? '#7effb0' : '#49805e';
  cctx.fillRect(402, 144, 6, 28);
  cctx.fillStyle = '#ebe3cf'; cctx.font = 'bold 16px monospace'; cctx.fillText('СТАРТ', 428, 164);

  // Кнопка ОТКРЫТЬ / ЗАКРЫТЬ (392, 194, 124, 48 — координаты сохранены)
  cctx.fillStyle = '#262420'; cctx.fillRect(392, 194, 124, 48);
  cctx.fillStyle = '#4f4a40'; cctx.fillRect(394, 196, 120, 44);
  cctx.fillStyle = '#736c5e'; cctx.fillRect(394, 196, 120, 3);
  cctx.fillStyle = '#332f28'; cctx.fillRect(394, 237, 120, 3);
  cctx.fillStyle = '#3b372f'; cctx.fillRect(402, 204, 5, 28);
  cctx.fillStyle = '#ebe3cf'; cctx.font = 'bold 14px monospace';
  cctx.fillText(state.microOpen ? 'ЗАКРЫТЬ' : 'ОТКРЫТЬ', 422, 223);

  if (state.cuHover) {
    cctx.strokeStyle = 'rgba(255, 216, 155, 0.9)';
    cctx.lineWidth = 2;
    cctx.strokeRect(state.cuHover.x, state.cuHover.y, state.cuHover.w, state.cuHover.h);
  }
}

// --- 7.6 CLOSE-UP: МИНИ-ХОЛОДИЛЬНИК (520x292) ---
function renderCloseupFridge() {
  const cw = 520, ch = 292;
  cctx.clearRect(0, 0, cw, ch);

  // Внешний корпус и уплотнитель дверцы
  cctx.fillStyle = '#8f8875'; cctx.fillRect(10, 4, cw - 20, ch - 8);
  cctx.fillStyle = '#b5ad98'; cctx.fillRect(14, 8, cw - 28, ch - 16);
  cctx.fillStyle = '#dcd5c2'; cctx.fillRect(26, 18, cw - 52, ch - 36);
  cctx.fillStyle = '#a39b86'; cctx.fillRect(30, 22, cw - 60, ch - 44);

  // Внутренний литой кремовый пластик с тенями по углам
  cctx.fillStyle = '#f5ebd1'; cctx.fillRect(34, 24, cw - 68, ch - 48);
  const sideL = cctx.createLinearGradient(34, 0, 56, 0);
  sideL.addColorStop(0, 'rgba(130, 115, 85, 0.24)');
  sideL.addColorStop(1, 'rgba(130, 115, 85, 0)');
  cctx.fillStyle = sideL; cctx.fillRect(34, 24, 22, ch - 48);
  const sideR = cctx.createLinearGradient(cw - 56, 0, cw - 34, 0);
  sideR.addColorStop(0, 'rgba(130, 115, 85, 0)');
  sideR.addColorStop(1, 'rgba(130, 115, 85, 0.24)');
  cctx.fillStyle = sideR; cctx.fillRect(cw - 56, 24, 22, ch - 48);
  cctx.fillStyle = 'rgba(130, 115, 85, 0.16)';
  cctx.fillRect(34, 24, cw - 68, 8);

  // Тёплый светящийся плафон сверху по центру
  const domeGlow = cctx.createRadialGradient(260, 28, 8, 260, 48, 175);
  domeGlow.addColorStop(0, 'rgba(255, 238, 165, 0.55)');
  domeGlow.addColorStop(0.6, 'rgba(255, 222, 130, 0.18)');
  domeGlow.addColorStop(1, 'rgba(255, 222, 130, 0)');
  cctx.fillStyle = domeGlow; cctx.fillRect(34, 24, cw - 68, 122);
  cctx.fillStyle = '#d4c394'; cctx.fillRect(224, 24, 72, 16);
  cctx.fillStyle = '#fff5cc'; cctx.fillRect(228, 25, 64, 12);
  cctx.fillStyle = '#ffffff'; cctx.fillRect(236, 27, 48, 5);

  // Обмерзший испаритель морозилки в левом верхнем углу с сосульками
  cctx.fillStyle = '#c4dae6'; cctx.fillRect(36, 26, 152, 26);
  cctx.fillStyle = '#e8f4fa'; cctx.fillRect(36, 26, 152, 10);
  cctx.fillStyle = '#9bb5c4'; cctx.fillRect(36, 48, 152, 4);
  // Текстура инея и маленькие сосульки
  cctx.fillStyle = '#f5fbff';
  for (let ix = 42; ix < 182; ix += 18) {
    cctx.fillRect(ix, 51, 5, 5 + ((ix * 3) % 5));
    cctx.fillRect(ix + 1, 55, 2, 4 + (ix % 4));
  }

  // Полки (стекло/металл с отбрасываемой тенью)
  for (const sy of [146, 242]) {
    cctx.fillStyle = 'rgba(70, 60, 42, 0.25)';
    cctx.fillRect(34, sy + 8, cw - 68, 6);
    cctx.fillStyle = '#8b9aa3'; cctx.fillRect(34, sy, cw - 68, 8);
    cctx.fillStyle = '#dce7ed'; cctx.fillRect(34, sy, cw - 68, 3);
    cctx.fillStyle = '#b0bec7'; cctx.fillRect(34, sy + 3, cw - 68, 3);
  }

  // --- ВЕРХНЯЯ ПОЛКА ---
  // 1. Сгущёнка (82, 68, 50, 78)
  const milkGrad = cctx.createLinearGradient(82, 0, 132, 0);
  milkGrad.addColorStop(0, '#c2cfd6');
  milkGrad.addColorStop(0.28, '#f5fafc');
  milkGrad.addColorStop(0.65, '#dce6ec');
  milkGrad.addColorStop(1, '#98a8b3');
  cctx.fillStyle = milkGrad; cctx.fillRect(82, 68, 50, 78);
  // Закатанные металлические ободки сверху и снизу
  cctx.fillStyle = '#8a98a1'; cctx.fillRect(81, 68, 52, 5);
  cctx.fillStyle = '#e8f0f5'; cctx.fillRect(82, 69, 50, 2);
  cctx.fillStyle = '#8a98a1'; cctx.fillRect(81, 141, 52, 5);
  cctx.fillStyle = '#ced9e0'; cctx.fillRect(82, 142, 50, 2);
  // Классическая сине-белая советская этикетка с ромбами
  cctx.fillStyle = '#2b5c94'; cctx.fillRect(82, 78, 50, 56);
  cctx.fillStyle = '#eef5fa'; cctx.fillRect(82, 87, 50, 38);
  cctx.fillStyle = '#568cc7'; cctx.fillRect(82, 87, 50, 3);
  cctx.fillRect(82, 122, 50, 3);
  // Ромбы на этикетке
  for (const rx of [93, 107, 121]) {
    cctx.fillStyle = '#2b5c94';
    cctx.fillRect(rx - 3, 104, 7, 3);
    cctx.fillRect(rx - 1, 101, 3, 9);
    cctx.fillStyle = '#7eb2e6';
    cctx.fillRect(rx, 104, 1, 3);
  }

  // 2. Банка солений (186, 68, 62, 78)
  // Ребристая золотистая винтовая крышка (192, 68, 50, 11)
  cctx.fillStyle = '#b5903b'; cctx.fillRect(192, 68, 50, 11);
  cctx.fillStyle = '#ebd07c'; cctx.fillRect(194, 69, 46, 3);
  cctx.fillStyle = '#826421';
  for (let kx = 195; kx < 240; kx += 5) cctx.fillRect(kx, 72, 2, 6);
  // Стеклянная банка с рассолом (186, 78, 62, 68)
  cctx.fillStyle = '#567d41'; cctx.fillRect(188, 79, 58, 67);
  cctx.fillStyle = '#6c9954'; cctx.fillRect(191, 82, 52, 61);
  // Огурцы и укроп внутри банки
  cctx.fillStyle = '#3d6329';
  cctx.fillRect(196, 94, 15, 42);
  cctx.fillRect(212, 88, 16, 48);
  cctx.fillRect(228, 98, 12, 36);
  cctx.fillStyle = '#7eb05b';
  cctx.fillRect(199, 98, 4, 32);
  cctx.fillRect(215, 92, 5, 38);
  cctx.fillStyle = '#2b471c'; // пупырышки и укроп
  cctx.fillRect(203, 106, 2, 2); cctx.fillRect(220, 114, 2, 2);
  cctx.fillRect(198, 86, 12, 3); cctx.fillRect(222, 89, 14, 2);
  // Блик на стекле банки
  cctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  cctx.fillRect(192, 83, 4, 58);
  cctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  cctx.fillRect(239, 86, 2, 52);

  // 3. Масло в керамической маслёнке (310, 110, 82, 36)
  // Керамическая подставка
  cctx.fillStyle = '#c4bcae'; cctx.fillRect(310, 134, 82, 12);
  cctx.fillStyle = '#f2ede2'; cctx.fillRect(312, 134, 78, 7);
  cctx.fillStyle = '#ffffff'; cctx.fillRect(314, 134, 74, 2);
  // Сложенный брусок масла в фольге
  cctx.fillStyle = '#d4ae3b'; cctx.fillRect(318, 112, 66, 23);
  cctx.fillStyle = '#f5d96c'; cctx.fillRect(318, 112, 54, 21);
  cctx.fillStyle = '#fff0a6'; cctx.fillRect(320, 113, 50, 4);
  // Сгиб фольги справа и синяя полоска
  cctx.fillStyle = '#bf992e';
  cctx.beginPath(); cctx.moveTo(372, 112); cctx.lineTo(384, 123); cctx.lineTo(372, 135); cctx.closePath(); cctx.fill();
  cctx.fillStyle = '#3b6ea5'; cctx.fillRect(326, 121, 38, 4);

  // --- НИЖНЯЯ ПОЛКА ---
  // 4. Пачка пельменей (68, 168, 186, 72 — координаты сохранены)
  if (!state.holdingFood && !state.microHasBowl && !state.microRunning) {
    cctx.fillStyle = '#cfc5b0'; cctx.fillRect(68, 168, 186, 72);
    cctx.fillStyle = '#efe7d4'; cctx.fillRect(70, 173, 182, 62);
    // Запаянные гофрированные швы сверху и снизу
    cctx.fillStyle = '#b8ae99';
    for (let cx = 72; cx < 250; cx += 6) {
      cctx.fillRect(cx, 168, 3, 5);
      cctx.fillRect(cx, 235, 3, 5);
    }
    // Бугорки замороженных пельменей под плёнкой
    cctx.fillStyle = '#faf5e8';
    [[86, 216], [118, 218], [154, 215], [192, 217], [224, 214]].forEach(([bx, by]) => {
      cctx.beginPath(); cctx.ellipse(bx, by, 14, 8, 0, 0, Math.PI * 2); cctx.fill();
    });
    cctx.fillStyle = '#d6ccb6';
    [[90, 222], [122, 224], [158, 221], [196, 223]].forEach(([bx, by]) => {
      cctx.fillRect(bx - 6, by, 12, 2);
    });
    // Синий баннер с текстом ПЕЛЬМЕНИ и снежинкой
    cctx.fillStyle = '#2d588a'; cctx.fillRect(80, 182, 162, 28);
    cctx.fillStyle = '#4074b0'; cctx.fillRect(82, 184, 158, 10);
    // Иконка снежинки слева на баннере
    cctx.fillStyle = '#d9f0ff';
    cctx.fillRect(92, 195, 11, 1); cctx.fillRect(97, 190, 1, 11);
    cctx.fillRect(94, 192, 7, 1); cctx.fillRect(94, 198, 7, 1);
    cctx.fillStyle = '#ffffff'; cctx.font = 'bold 16px monospace';
    cctx.fillText('ПЕЛЬМЕНИ', 118, 201);
    // Иней на пакете
    cctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
    cctx.fillRect(76, 177, 8, 2); cctx.fillRect(216, 226, 12, 2); cctx.fillRect(140, 176, 6, 1);
  }

  // 5. Детализированный бутерброд на керамической тарелке (282, 176, 164, 64 — координаты сохранены)
  // Тарелка с тенью и синей каёмкой
  cctx.fillStyle = '#a89f8e'; cctx.fillRect(282, 228, 164, 12);
  cctx.fillStyle = '#e8e2d5'; cctx.fillRect(284, 223, 160, 12);
  cctx.fillStyle = '#ffffff'; cctx.fillRect(288, 223, 152, 3);
  cctx.fillStyle = '#3b6ea5'; cctx.fillRect(290, 226, 148, 2);
  cctx.fillStyle = 'rgba(0, 0, 0, 0.14)'; cctx.fillRect(294, 223, 140, 2);

  // Ломоть ржаного/бородинского хлеба с неровной корочкой и пористым мякишем
  cctx.fillStyle = '#5c3618'; cctx.fillRect(292, 204, 144, 20);
  cctx.fillStyle = '#734521'; cctx.fillRect(294, 202, 140, 19);
  cctx.fillStyle = '#ba8e54'; cctx.fillRect(298, 206, 132, 13);
  cctx.fillStyle = '#cfa368'; cctx.fillRect(300, 207, 128, 9);
  // Поры мякиша
  cctx.fillStyle = '#8c6232';
  for (let px = 304; px < 424; px += 10) {
    cctx.fillRect(px, 209, 2, 2);
    cctx.fillRect(px + 4, 214, 2, 2);
    cctx.fillRect(px + 7, 211, 1, 2);
  }
  // Тонкий слой сливочного масла поверх хлеба
  cctx.fillStyle = '#f5de7a'; cctx.fillRect(299, 203, 130, 3);

  // Перекрывающиеся округлые ломтики докторской и копчёной колбасы
  const sausageSlices = [
    [324, 198, 24, 6, '#c9645d', '#e8938c'],
    [364, 197, 26, 6, '#bf5a54', '#e08982'],
    [402, 198, 24, 6, '#c9645d', '#e8938c']
  ];
  for (const [sx, sy, rx, ry, edgeCol, fillCol] of sausageSlices) {
    cctx.fillStyle = edgeCol;
    cctx.beginPath(); cctx.ellipse(sx, sy + 1, rx, ry, 0, 0, Math.PI * 2); cctx.fill();
    cctx.fillStyle = fillCol;
    cctx.beginPath(); cctx.ellipse(sx, sy, rx - 2, ry - 1, 0, 0, Math.PI * 2); cctx.fill();
    cctx.fillStyle = '#fae1dc';
    cctx.fillRect(sx - 8, sy - 1, 3, 2);
    cctx.fillRect(sx + 5, sy, 3, 2);
  }

  // Неровный ломтик сыра с дырочками и бликом
  cctx.fillStyle = '#d6a429';
  cctx.fillRect(300, 187, 128, 9);
  cctx.fillRect(306, 195, 18, 3);
  cctx.fillRect(354, 195, 22, 3);
  cctx.fillRect(400, 195, 16, 3);
  cctx.fillStyle = '#f5d25d';
  cctx.fillRect(302, 185, 124, 8);
  cctx.fillStyle = '#ffe994';
  cctx.fillRect(304, 185, 120, 2);
  cctx.fillStyle = '#b8881a';
  cctx.fillRect(322, 188, 5, 4);
  cctx.fillRect(366, 189, 6, 4);
  cctx.fillRect(402, 187, 4, 3);

  // Кружочки свежего огурца и веточки укропа сверху
  for (const cx of [328, 364, 400]) {
    cctx.fillStyle = '#386b28';
    cctx.beginPath(); cctx.ellipse(cx, 182, 16, 4, 0, 0, Math.PI * 2); cctx.fill();
    cctx.fillStyle = '#7ec25d';
    cctx.beginPath(); cctx.ellipse(cx, 181, 13, 3, 0, 0, Math.PI * 2); cctx.fill();
    cctx.fillStyle = '#c5edb0';
    cctx.fillRect(cx - 5, 180, 3, 1);
    cctx.fillRect(cx + 2, 180, 3, 1);
  }
  // Перистая зелень укропа
  cctx.fillStyle = '#3d702a';
  for (let dx = 314; dx < 414; dx += 18) {
    cctx.fillRect(dx, 177, 8, 2);
    cctx.fillRect(dx + 2, 175, 2, 4);
    cctx.fillRect(dx + 5, 176, 3, 2);
  }

  if (state.cuHover) {
    cctx.strokeStyle = 'rgba(232, 155, 72, 0.95)';
    cctx.lineWidth = 2;
    cctx.strokeRect(state.cuHover.x, state.cuHover.y, state.cuHover.w, state.cuHover.h);
  }
}

// --- 7.7 CLOSE-UP: ОТКРЫТКА-РАПОРТ (560x310) ---
function renderCloseupReport() {
  const cw = 560, ch = 310;
  cctx.fillStyle = '#17130f'; cctx.fillRect(0, 0, cw, ch);
  cctx.strokeStyle = '#5c4a38'; cctx.lineWidth = 4; cctx.strokeRect(6, 6, cw - 12, ch - 12);

  cctx.drawImage(canvas, 0, 0, W, H, 24, 16, 512, 142);
  cctx.strokeStyle = '#e89b48'; cctx.lineWidth = 2; cctx.strokeRect(24, 16, 512, 142);

  cctx.fillStyle = '#e8dec5'; cctx.fillRect(24, 166, 512, 128);
  cctx.fillStyle = '#1f1a14'; cctx.font = 'bold 15px monospace';
  cctx.fillText(`РАПОРТ О СМЕНЕ · НОЧЬ ${state.night} · ПОСТ № 11`, 82, 188);
  cctx.font = '12px monospace';
  const targetSos = NIGHT_CONFIGS[Math.min(5, state.night)].sosCell;
  const totalEvents = state.flaresReported + state.smokesReported + state.planesServed;
  cctx.fillText(`Частот: ${state.discoveredFreqs.size}/${STATIONS.length} · Событий: ${totalEvents} · Метео: ${state.meteoReports}`, 40, 212);
  cctx.fillText(`SOS (${targetSos}):     ${state.touristRescued ? 'СПАСЁН (+ жёлтый фонарь 031)' : 'В розыске'}`, 40, 232);
  cctx.fillText(`Аномалия (Г-4): ${state.anomalyFound ? 'ЗАФИКСИРОВАНА' : 'Не найдена'}`, 40, 252);
  cctx.fillText(`Чай: ${state.teaDrunk} · Ужинов: ${state.mealsEaten} · Дров: ${state.logsThrown}`, 40, 270);
  if (state.night >= 5) {
    const finalChoice = campaignSave.anomalyChoice || (state.anomalyFound ? 'reported' : 'kept');
    cctx.fillStyle = finalChoice === 'reported' ? '#284a85' : '#5e3c1b';
    cctx.font = 'bold 11px monospace';
    cctx.fillText(
      finalChoice === 'reported'
        ? 'ФИНАЛ: МАЯК ИССЛЕДОВАН ЛЕСХОЗОМ'
        : 'ФИНАЛ: ТАЙНА СТАРОГО СМОТРИТЕЛЯ СОХРАНЕНА',
      40,
      288
    );
  } else if (state.night === 4) {
    const n4Choice = state.anomalyFound ? 'reported' : (campaignSave.anomalyChoice || 'kept');
    cctx.fillStyle = n4Choice === 'reported' ? '#284a85' : '#5e3c1b';
    cctx.font = 'bold 11px monospace';
    cctx.fillText(
      n4Choice === 'reported'
        ? 'ВЫБОР (Г-4): ДОЛОЖЕНО В ЛЕСХОЗ'
        : 'ВЫБОР (Г-4): СОХРАНЕНО В ТАЙНЕ',
      40,
      288
    );
  } else {
    cctx.fillText(`Эфир 104.2:     Прослушивание`, 40, 288);
  }

  cctx.save();
  cctx.translate(454, 252);
  cctx.rotate(-0.08);
  cctx.strokeStyle = '#284a85'; cctx.lineWidth = 2; cctx.strokeRect(-64, -18, 128, 36);
  cctx.fillStyle = '#284a85'; cctx.font = 'bold 12px monospace';
  cctx.fillText('СМЕНА СДАНА', -44, -2);
  cctx.font = '10px monospace';
  cctx.fillText('ПОСТ № 11', -30, 12);
  cctx.restore();
}

// --- 7.8 CLOSE-UP: ЖУРНАЛ МЕТЕОНАБЛЮДЕНИЙ (548x296) ---
function renderCloseupMeteo() {
  const cw = 548, ch = 296;
  cctx.clearRect(0, 0, cw, ch);

  // Деревянный полевой планшет
  cctx.fillStyle = '#24170f'; cctx.fillRect(4, 4, cw - 8, ch - 8);
  cctx.fillStyle = '#4a2e1b'; cctx.fillRect(8, 8, cw - 16, ch - 16);
  cctx.fillStyle = '#634028'; cctx.fillRect(10, 10, cw - 20, 4);
  // Текстура дерева
  cctx.fillStyle = '#3b2415';
  for (let wy = 24; wy < ch - 16; wy += 18) {
    cctx.fillRect(12, wy, cw - 24, 1);
  }

  // Состаренный советский бланк метеосводки
  cctx.fillStyle = '#bfb49b'; cctx.fillRect(26, 26, cw - 48, ch - 46);
  cctx.fillStyle = '#e8dec5'; cctx.fillRect(24, 24, cw - 48, ch - 48);
  cctx.strokeStyle = '#9c8f76'; cctx.lineWidth = 1; cctx.strokeRect(28, 28, cw - 56, ch - 56);

  // Стальной пружинный зажим сверху
  cctx.fillStyle = '#2d3540'; cctx.fillRect(220, 6, 108, 22);
  cctx.fillStyle = '#5a687a'; cctx.fillRect(222, 8, 104, 16);
  cctx.fillStyle = '#8fa0b5'; cctx.fillRect(226, 10, 96, 4);
  cctx.fillStyle = '#1b2026'; cctx.fillRect(232, 16, 6, 6); cctx.fillRect(310, 16, 6, 6);

  // Заголовок и штамп статуса
  cctx.fillStyle = '#1f1a14';
  cctx.font = 'bold 14px monospace';
  cctx.fillText('МЕТЕОСВОДКА · ПОСТ № 11', 40, 48);

  if (state.weatherLoggedCurrent) {
    cctx.save();
    cctx.translate(450, 42);
    cctx.rotate(-0.05);
    cctx.strokeStyle = '#284a85'; cctx.lineWidth = 2; cctx.strokeRect(-54, -12, 108, 22);
    cctx.fillStyle = '#284a85'; cctx.font = 'bold 12px monospace';
    cctx.textAlign = 'center';
    cctx.fillText('ПРИНЯТО', 0, 3);
    cctx.restore();
  } else {
    cctx.strokeStyle = '#8a3b2e'; cctx.lineWidth = 1.5; cctx.strokeRect(386, 31, 122, 20);
    cctx.fillStyle = '#8a3b2e'; cctx.font = 'bold 10px monospace';
    cctx.textAlign = 'center';
    cctx.fillText('ОЖИДАЕТ ЗАПИСИ', 447, 45);
    cctx.textAlign = 'left';
  }

  cctx.fillStyle = '#8c7e65'; cctx.fillRect(40, 58, cw - 80, 1);

  // 1. Обстановка (5 кнопок)
  cctx.fillStyle = '#2a2219'; cctx.font = 'bold 11px monospace';
  cctx.fillText('1. ОБСТАНОВКА:', 40, 75);
  const wKeys = ['clear', 'overcast', 'fog', 'snow', 'blizzard'];
  wKeys.forEach((k, i) => {
    const bx = 40 + i * 95, by = 84, bw = 88, bh = 26;
    const sel = state.meteoForm.weather === k;
    cctx.fillStyle = sel ? '#284a85' : '#d6cab0';
    cctx.fillRect(bx, by, bw, bh);
    cctx.strokeStyle = sel ? '#162c54' : '#7a6e57';
    cctx.lineWidth = sel ? 2 : 1;
    cctx.strokeRect(bx, by, bw, bh);
    cctx.fillStyle = sel ? '#ffffff' : '#2a2219';
    cctx.font = 'bold 11px monospace';
    cctx.textAlign = 'center';
    cctx.fillText(WEATHER_TYPES[k].name, bx + bw / 2, by + 17);
  });
  cctx.textAlign = 'left';

  // 2, 3, 4. Температура, Ветер, Давление
  const rows = [
    { label: '2. ТЕМПЕРАТУРА (°C):',     val: `${state.meteoForm.temp} °C`,     y: 122 },
    { label: '3. ВЕТЕР (м/с):',          val: `${state.meteoForm.wind} м/с`,    y: 156 },
    { label: '4. ДАВЛЕНИЕ (мм рт.ст.):', val: `${state.meteoForm.pressure} мм`, y: 190 }
  ];
  for (const r of rows) {
    cctx.fillStyle = '#2a2219'; cctx.font = 'bold 11px monospace';
    cctx.fillText(r.label, 40, r.y + 16);

    // Кнопка [-]
    cctx.fillStyle = '#cfc2a6'; cctx.fillRect(300, r.y, 32, 24);
    cctx.strokeStyle = '#6e624d'; cctx.lineWidth = 1; cctx.strokeRect(300, r.y, 32, 24);
    cctx.fillStyle = '#1f1a14'; cctx.font = 'bold 14px monospace'; cctx.textAlign = 'center';
    cctx.fillText('-', 316, r.y + 17);

    // Поле значения
    cctx.fillStyle = '#f5eedc'; cctx.fillRect(338, r.y, 88, 24);
    cctx.strokeStyle = '#8c7e65'; cctx.strokeRect(338, r.y, 88, 24);
    cctx.fillStyle = '#162c54'; cctx.font = 'bold 12px monospace';
    cctx.fillText(r.val, 382, r.y + 16);

    // Кнопка [+]
    cctx.fillStyle = '#cfc2a6'; cctx.fillRect(432, r.y, 32, 24);
    cctx.strokeStyle = '#6e624d'; cctx.strokeRect(432, r.y, 32, 24);
    cctx.fillStyle = '#1f1a14'; cctx.font = 'bold 14px monospace';
    cctx.fillText('+', 448, r.y + 17);
    cctx.textAlign = 'left';
  }

  // Кнопка отправки
  cctx.fillStyle = state.weatherLoggedCurrent ? '#2e5942' : '#284a85';
  cctx.fillRect(124, 228, 300, 34);
  cctx.strokeStyle = '#142647'; cctx.lineWidth = 2;
  cctx.strokeRect(124, 228, 300, 34);
  cctx.fillStyle = '#f7f2e4'; cctx.font = 'bold 12px monospace'; cctx.textAlign = 'center';
  cctx.fillText('[ ЗАПИСАТЬ СВОДКУ В ЖУРНАЛ ]', 274, 249);
  cctx.textAlign = 'left';

  if (state.cuHover) {
    cctx.strokeStyle = 'rgba(232, 155, 72, 0.95)';
    cctx.lineWidth = 2;
    cctx.strokeRect(state.cuHover.x, state.cuHover.y, state.cuHover.w, state.cuHover.h);
  }
}

// ---------- 8. УПРАВЛЕНИЕ CLOSE-UP ----------
const stageWrap = document.getElementById('stageWrap');
const closeupOverlay = document.getElementById('closeupOverlay');
const closeupHint = document.getElementById('closeupHint');
const closeupSubtitles = document.getElementById('closeupSubtitles');
const reportActions = document.getElementById('reportActions');
const hoverHint = document.getElementById('hoverHint');
const toastBox = document.getElementById('toastBox');


const CASSETTE_TRACKS = [
  { id: 0, title: 'Тайга Lo-Fi',     color: '#c9643b', sub: 'Тёплые аккорды ночной смены' },
  { id: 1, title: 'Гитара у костра', color: '#4c8c5c', sub: 'Тихий перебор шестиструнки' },
  { id: 2, title: 'Летний дождь',    color: '#4674a8', sub: 'Шум листвы и тёплого ливня' },
  { id: 3, title: 'Архив-74',        color: '#8f4c82', sub: 'Плёночная запись Вышки № 11' }
];

// --- 7.9 CLOSE-UP: КАССЕТНЫЙ МАГНИТОФОН «ВЕСНА-202» (548x296) ---
function renderCloseupCassette(t) {
  const cw = 548, ch = 296;
  cctx.clearRect(0, 0, cw, ch);

  // Корпус магнитофона
  cctx.fillStyle = '#1b1d22'; cctx.fillRect(8, 8, cw - 16, ch - 16);
  cctx.fillStyle = '#2a2d34'; cctx.fillRect(12, 12, cw - 24, ch - 24);
  cctx.fillStyle = '#404550'; cctx.fillRect(12, 12, cw - 24, 3);
  cctx.fillStyle = '#d4c8aa'; cctx.font = 'bold 11px monospace';
  cctx.fillText('КАССЕТНЫЙ МАГНИТОФОН «ВЕСНА-202»', 34, 30);

  // Кассетный отсек слева (x: 34, y: 42, w: 286, h: 176)
  const tr = CASSETTE_TRACKS[state.cassetteTrack] || CASSETTE_TRACKS[0];
  cctx.fillStyle = '#111317'; cctx.fillRect(34, 42, 286, 176);
  cctx.strokeStyle = '#494f5c'; cctx.lineWidth = 2;
  cctx.strokeRect(34, 42, 286, 176);

  // Корпус кассеты внутри
  cctx.fillStyle = '#23262d'; cctx.fillRect(48, 56, 258, 148);
  cctx.fillStyle = tr.color; cctx.fillRect(56, 64, 242, 102);
  cctx.fillStyle = '#ebe2cc'; cctx.fillRect(64, 70, 226, 30);
  cctx.fillStyle = '#241b12'; cctx.font = 'bold 12px monospace';
  cctx.fillText(tr.title.toUpperCase(), 74, 88);
  cctx.fillStyle = '#5c4d3c'; cctx.font = '9px monospace';
  cctx.fillText(tr.sub, 74, 98);

  // Прозрачное окно с плёнкой и двумя бобинами
  cctx.fillStyle = '#14171c'; cctx.fillRect(82, 108, 190, 48);
  const angle = state.cassettePlaying ? t * 3.4 : 0.3;
  [122, 232].forEach((rx, idx) => {
    const ry = 132;
    cctx.fillStyle = '#332822';
    cctx.beginPath(); cctx.arc(rx, ry, idx === 0 ? 20 : 17, 0, Math.PI * 2); cctx.fill();
    cctx.fillStyle = '#d4dce3';
    cctx.beginPath(); cctx.arc(rx, ry, 10, 0, Math.PI * 2); cctx.fill();
    cctx.strokeStyle = '#1b1d22'; cctx.lineWidth = 2;
    for (let s = 0; s < 3; s++) {
      const a = angle + s * (Math.PI * 2 / 3);
      cctx.beginPath();
      cctx.moveTo(rx, ry);
      cctx.lineTo(rx + Math.cos(a) * 9, ry + Math.sin(a) * 9);
      cctx.stroke();
    }
    cctx.fillStyle = '#14171c';
    cctx.beginPath(); cctx.arc(rx, ry, 3, 0, Math.PI * 2); cctx.fill();
  });
  cctx.fillStyle = '#ebe2cc'; cctx.font = '9px monospace';
  cctx.fillText('МК-60', 164, 135);

  // Нижняя трапеция кассеты
  cctx.fillStyle = '#1b1e24'; cctx.fillRect(78, 174, 198, 22);
  cctx.fillStyle = '#8c94a0';
  cctx.fillRect(102, 182, 6, 6); cctx.fillRect(246, 182, 6, 6);

  // Индикатор уровня VU справа сверху (x: 342, y: 42, w: 172, h: 42)
  cctx.fillStyle = '#111317'; cctx.fillRect(342, 42, 172, 42);
  cctx.fillStyle = '#c4baa3'; cctx.font = 'bold 9px monospace';
  cctx.fillText('УРОВЕНЬ СИГНАЛА', 350, 56);
  const vuLevel = state.cassettePlaying
    ? Math.max(2, Math.min(12, Math.round(6 + Math.sin(t * 9) * 3 + Math.cos(t * 17) * 2.5)))
    : 0;
  for (let b = 0; b < 12; b++) {
    const bx = 350 + b * 13;
    const lit = b < vuLevel;
    cctx.fillStyle = lit ? (b >= 9 ? '#ff4a3d' : b >= 6 ? '#ffd659' : '#58f296') : '#23282e';
    cctx.fillRect(bx, 64, 10, 12);
  }

  // 4 кнопки выбора кассеты (x: 342, y: 98 + i * 32, w: 172, h: 26)
  const track3Unlocked = state.night >= 4 || campaignSave.trophies.includes('cassette') || state.bonusCassetteUnlocked;
  CASSETTE_TRACKS.forEach((item, i) => {
    const by = 98 + i * 32;
    const locked = i === 3 && !track3Unlocked;
    const active = state.cassetteTrack === i;
    cctx.fillStyle = active ? '#383d47' : '#202329';
    cctx.fillRect(342, by, 172, 26);
    cctx.strokeStyle = active ? '#e89b48' : '#404550';
    cctx.lineWidth = active ? 2 : 1;
    cctx.strokeRect(342, by, 172, 26);
    cctx.fillStyle = locked ? '#4a3530' : (active && state.cassettePlaying ? '#58f296' : item.color);
    cctx.fillRect(350, by + 7, 8, 12);
    cctx.fillStyle = locked ? '#7c828d' : '#ebe2cc';
    cctx.font = 'bold 10px monospace';
    cctx.fillText(locked ? 'Архив-74 [Ночь 4+]' : `${i + 1}. ${item.title}`, 366, by + 17);
  });

  // Кнопка [ ПУСК / СТОП ] (x: 34, y: 230, w: 286, h: 42)
  cctx.fillStyle = state.cassettePlaying ? '#244732' : '#2d323b';
  cctx.fillRect(34, 230, 286, 42);
  cctx.strokeStyle = state.cassettePlaying ? '#58f296' : '#6b7280';
  cctx.lineWidth = 2;
  cctx.strokeRect(34, 230, 286, 42);
  cctx.fillStyle = state.cassettePlaying ? '#58f296' : '#24382c';
  cctx.fillRect(50, 245, 10, 12);
  cctx.fillStyle = '#f2e8cf';
  cctx.font = 'bold 13px monospace';
  cctx.fillText(state.cassettePlaying ? '■  СТОП  (ПАУЗА)' : '▶  ПУСК  (ВОСПР.)', 96, 256);

  if (state.cuHover) {
    cctx.strokeStyle = 'rgba(232, 155, 72, 0.95)';
    cctx.lineWidth = 2;
    cctx.strokeRect(state.cuHover.x - 2, state.cuHover.y - 2, state.cuHover.w + 4, state.cuHover.h + 4);
  }
}

// --- 7.10 CLOSE-UP: ДОСКА «ПОСТ № 11» (548x296) ---
function renderCloseupBoard() {
  const cw = 548, ch = 296;
  cctx.clearRect(0, 0, cw, ch);

  // Деревянная рама доски
  cctx.fillStyle = '#3b2416';
  cctx.fillRect(4, 4, cw - 8, ch - 8);
  cctx.fillStyle = '#5c3924';
  cctx.fillRect(8, 8, cw - 16, ch - 16);
  cctx.fillStyle = '#29170d';
  cctx.fillRect(14, 14, cw - 28, ch - 28);

  // Пробковая поверхность с фактурой
  cctx.fillStyle = '#8b5e3c';
  cctx.fillRect(16, 16, cw - 32, ch - 32);
  cctx.fillStyle = '#7a5031';
  for (let py = 20; py < ch - 20; py += 8) {
    for (let px = 20 + ((py % 16) === 4 ? 4 : 0); px < cw - 20; px += 12) {
      cctx.fillRect(px, py, 2, 2);
    }
  }
  cctx.fillStyle = '#9e6d47';
  for (let py = 24; py < ch - 20; py += 14) {
    for (let px = 26; px < cw - 22; px += 18) {
      cctx.fillRect(px, py, 2, 1);
    }
  }

  // Вспомогательная рисовалка кнопки-гвоздика
  const drawPin = (x, y, color) => {
    cctx.fillStyle = 'rgba(0,0,0,0.35)';
    cctx.fillRect(x + 1, y + 2, 6, 6);
    cctx.fillStyle = color;
    cctx.fillRect(x, y, 6, 6);
    cctx.fillStyle = '#fff3d6';
    cctx.fillRect(x + 1, y + 1, 2, 2);
  };

  // === ЛИСТ 1 (слева): «ПАМЯТКА ДЕЖУРНОГО ПОСТА № 11» ===
  cctx.fillStyle = 'rgba(0,0,0,0.28)';
  cctx.fillRect(30, 30, 174, 240);
  cctx.fillStyle = '#efe4c8';
  cctx.fillRect(26, 26, 174, 240);
  cctx.fillStyle = '#b84234';
  cctx.fillRect(26, 26, 174, 24);
  cctx.fillStyle = '#fff5dc';
  cctx.font = 'bold 9px monospace';
  cctx.fillText('ПАМЯТКА ДЕЖУРНОГО', 36, 38);
  cctx.fillText('ПОСТА № 11', 36, 47);

  cctx.fillStyle = '#2d2219';
  cctx.font = 'bold 9px monospace';
  cctx.fillText('1. ПЕЧЬ-БУРЖУЙКА', 34, 66);
  cctx.font = '9px monospace';
  cctx.fillStyle = '#4a3a2c';
  cctx.fillText('Держите тепло > 25%.', 34, 79);
  cctx.fillText('Заслонка «ТЛЕНИЕ»', 34, 91);
  cctx.fillText('экономит дрова (-45%).', 34, 103);

  cctx.fillStyle = '#2d2219';
  cctx.font = 'bold 9px monospace';
  cctx.fillText('2. МЕТЕОПОСТ (БАЛКОН)', 34, 125);
  cctx.font = '9px monospace';
  cctx.fillStyle = '#4a3a2c';
  cctx.fillText('В буран приборы', 34, 138);
  cctx.fillText('обмерзают — сбивайте', 34, 150);
  cctx.fillText('лёд перед замером!', 34, 162);

  cctx.fillStyle = '#2d2219';
  cctx.font = 'bold 9px monospace';
  cctx.fillText('3. СВЯЗЬ С БОРТОМ', 34, 184);
  cctx.font = '9px monospace';
  cctx.fillStyle = '#4a3a2c';
  cctx.fillText('Борт Ан-2 «Тайга-04»', 34, 197);
  cctx.fillText('выходит на 101.8 MHz.', 34, 209);
  cctx.fillText('Сначала запишите сводку', 34, 221);
  cctx.fillText('в журнал на балконе.', 34, 233);

  cctx.fillStyle = '#8b7355';
  cctx.fillRect(34, 246, 158, 1);
  cctx.fillStyle = '#6b533b';
  cctx.font = '8px monospace';
  cctx.fillText('ЛЕСХОЗ · ИНСТРУКЦИЯ 1984', 38, 258);
  drawPin(110, 20, '#d9483b');

  // === ЛИСТ 2 (центр): «ВЫРЕЗКА ИЗ ГАЗЕТЫ · 1978 г.» ===
  cctx.fillStyle = 'rgba(0,0,0,0.28)';
  cctx.fillRect(218, 36, 164, 226);
  cctx.fillStyle = '#d6cfb8';
  cctx.fillRect(214, 32, 164, 226);
  // Рваный край снизу
  cctx.fillStyle = '#8b5e3c';
  for (let rx = 214; rx < 378; rx += 8) {
    if ((rx / 8) % 2 === 0) cctx.fillRect(rx, 255, 4, 3);
  }
  cctx.fillStyle = '#24201c';
  cctx.fillRect(222, 40, 148, 2);
  cctx.font = 'bold 9px monospace';
  cctx.fillText('ТАЁЖНАЯ ПРАВДА · 1978', 226, 52);
  cctx.fillRect(222, 56, 148, 1);

  cctx.font = 'bold 10px monospace';
  cctx.fillText('МАЯК «031» ВВЕДЁН', 224, 72);
  cctx.fillText('В СТРОЙ В Г-4', 224, 84);

  cctx.font = '9px monospace';
  cctx.fillStyle = '#38322c';
  const clipLines = [
    'Автономный метео-',
    'ретранслятор «031»',
    'установлен на болоте',
    'в секторе «Чёрное',
    'болото» (квадрат Г-4).',
    'Питание — изотопное.',
    'Радиосигнал шифруется',
    'для служебных целей.',
    'Посещение без допуска',
    'лесоохраны запрещено.'
  ];
  clipLines.forEach((line, i) => {
    cctx.fillText(line, 224, 104 + i * 13);
  });

  // Штамп / пометка карандашом
  cctx.strokeStyle = '#9c3228';
  cctx.lineWidth = 1;
  cctx.strokeRect(228, 232, 134, 18);
  cctx.fillStyle = '#9c3228';
  cctx.font = 'bold 8px monospace';
  cctx.fillText('СЕКТОР Г-4 · «031»', 244, 244);
  drawPin(292, 26, '#e0a938');

  // === СПРАВА СВЕРХУ: ПОЛАРОИД-СНИМОК ВЫШКИ № 11 ===
  cctx.fillStyle = 'rgba(0,0,0,0.32)';
  cctx.fillRect(396, 30, 132, 134);
  cctx.fillStyle = '#f2efe6';
  cctx.fillRect(392, 26, 132, 134);

  // Кадр снимка (зимняя тайга и светящаяся вышка)
  cctx.fillStyle = '#121d33';
  cctx.fillRect(400, 34, 116, 94);
  // Звёзды
  cctx.fillStyle = '#d9e7ff';
  cctx.fillRect(410, 42, 2, 2);
  cctx.fillRect(496, 46, 2, 2);
  cctx.fillRect(442, 38, 1, 1);
  // Силуэты ёлок
  cctx.fillStyle = '#09111c';
  for (let tx = 402; tx < 512; tx += 14) {
    cctx.fillRect(tx + 4, 98, 4, 20);
    cctx.fillRect(tx + 2, 104, 8, 14);
    cctx.fillRect(tx, 110, 12, 18);
  }
  // Заснеженный склон
  cctx.fillStyle = '#73859c';
  cctx.fillRect(400, 118, 116, 10);
  // Вышка № 11 в центре
  cctx.fillStyle = '#241c17';
  cctx.fillRect(448, 72, 20, 46);
  cctx.fillStyle = '#362920';
  cctx.fillRect(442, 54, 32, 20);
  cctx.fillStyle = '#221813';
  cctx.fillRect(440, 50, 36, 4);
  // Тёплое окно вышки
  cctx.fillStyle = '#ffb85c';
  cctx.fillRect(448, 58, 20, 10);
  cctx.fillStyle = '#ffe6a3';
  cctx.fillRect(452, 60, 12, 6);

  cctx.fillStyle = '#2b241d';
  cctx.font = 'bold 9px monospace';
  cctx.fillText('ПОСТ № 11 · ЗИМА', 406, 148);
  drawPin(455, 20, '#4e89c9');

  // === СПРАВА СНИЗУ: ЗАПИСКА ОРИЕНТИРОВ ===
  cctx.fillStyle = 'rgba(0,0,0,0.28)';
  cctx.fillRect(398, 178, 128, 92);
  cctx.fillStyle = '#f5dc78';
  cctx.fillRect(394, 174, 128, 92);
  cctx.fillStyle = '#d4b74c';
  cctx.fillRect(394, 174, 128, 16);
  cctx.fillStyle = '#332814';
  cctx.font = 'bold 9px monospace';
  cctx.fillText('ОРИЕНТИРЫ:', 404, 185);
  cctx.font = '9px monospace';
  cctx.fillText('• Река на западе', 402, 205);
  cctx.fillText('  (линия «А»)', 402, 217);
  cctx.fillText('• Вышка № 7 на', 402, 235);
  cctx.fillText('  северо-востоке', 402, 247);
  cctx.fillStyle = '#6b4c24';
  cctx.font = '8px monospace';
  cctx.fillText('— Михалыч', 462, 259);
  drawPin(455, 168, '#d9483b');
}

