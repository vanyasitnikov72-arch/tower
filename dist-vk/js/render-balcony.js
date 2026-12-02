const BALCONY_HOTSPOTS = [
  { id: 'balcony_door',       x: 14,  y: 88,  w: 54, h: 164 },
  { id: 'balcony_thermo',     x: 70,  y: 72,  w: 28, h: 68  },
  { id: 'balcony_anemometer', x: 168, y: 184, w: 46, h: 64  },
  { id: 'balcony_bird',       x: 268, y: 210, w: 34, h: 30  },
  { id: 'balcony_barometer',  x: 356, y: 202, w: 50, h: 46  },
  { id: 'balcony_meteolog',   x: 500, y: 204, w: 70, h: 48  }
];

function getBalconyHint(id) {
  if (id === 'balcony_door') return 'Вернуться в кабину [войти внутрь]';
  if (id === 'balcony_thermo') return state.sensorsIced ? 'ПРИБОР ОБЛЕДЕНЕЛ [кликните, чтобы сбить лёд]' : 'ТЕРМОМЕТР [проверить температуру]';
  if (id === 'balcony_anemometer') return state.sensorsIced ? 'ПРИБОР ОБЛЕДЕНЕЛ [кликните, чтобы сбить лёд]' : 'АНЕМОМЕТР [измерить ветер]';
  if (id === 'balcony_bird') {
    if (state.weather !== 'clear' && state.weather !== 'overcast' && state.weather !== 'fog') return '';
    return state.hasCrumbs && !state.birdFed ? 'ПОКОРМИТЬ ПТИЦУ [посыпать крошек]' : 'ТАЁЖНЫЙ ГОСТЬ [понаблюдать]';
  }
  if (id === 'balcony_barometer') return 'БАРОМЕТР-АНЕРОИД [измерить давление]';
  if (id === 'balcony_meteolog') return `МЕТЕОЖУРНАЛ [${state.weatherLoggedCurrent ? 'сводка записана' : 'заполнить данные о погоде'}]`;
  return '';
}


const balconyStaticLayer = document.createElement('canvas');
balconyStaticLayer.width = 640;
balconyStaticLayer.height = 250;
const bsctx = balconyStaticLayer.getContext('2d');

function bakeBalconyStaticLayer() {
  bsctx.clearRect(0, 0, 640, 250);

  // Заснеженный горный хребет на горизонте
  for (let x = 64; x < 640; x += 2) {
    const ry = 138 - Math.floor(
      Math.sin(x * 0.015) * 16 +
      Math.cos(x * 0.036) * 8 +
      Math.sin(x * 0.075) * 4
    );
    bsctx.fillStyle = '#0f1a33';
    bsctx.fillRect(x, ry, 2, 172 - ry);
    bsctx.fillStyle = '#1f335e';
    bsctx.fillRect(x, ry, 2, 3);
  }

  // Снежная долина и замёрзшая река
  bsctx.fillStyle = '#0a1326';
  bsctx.fillRect(64, 156, 576, 92);
  bsctx.fillStyle = '#101d38';
  bsctx.fillRect(64, 162, 576, 28);

  // Слой 1: Дальний лесной массив на хребте (y: 135..168, приглушённый сине-сланцевый)
  for (let x = 64; x < 640; x += 4) {
    const treeHash = ((x * 2654435761) >>> 0) % 100;
    const h = 14 + (treeHash % 17) + (x % 16 === 0 ? 4 : 0);
    const topY = 168 - h;
    bsctx.fillStyle = treeHash < 50 ? '#12203b' : '#162645';
    bsctx.fillRect(x, topY + 4, 4, Math.max(1, h - 4));
    bsctx.fillRect(x + (treeHash % 2), topY + 1, 2, 3);
    bsctx.fillRect(x + 1, topY, 1, 2);
    if (treeHash > 58) {
      bsctx.fillStyle = 'rgba(155, 188, 230, 0.30)';
      bsctx.fillRect(x + 1, topY, 1, 1);
    }
  }

  // Извилистая замёрзшая река (статичная основа)
  for (let x = 64; x < 640; x += 3) {
    const rvY = 172 + Math.round(Math.sin(x * 0.022 + 0.6) * 8 + Math.cos(x * 0.048) * 3);
    const rw = 5 + Math.round(Math.sin(x * 0.018) * 2);
    bsctx.fillStyle = '#1c355c';
    bsctx.fillRect(x, rvY, 3, rw);
    bsctx.fillStyle = '#3b6196';
    bsctx.fillRect(x, rvY + 1, 3, 2);
  }

  // Твёрдый заснеженный отрог холма под Вышкой № 7 (x: 446..494, y: 152..170)
  for (let hx = 446; hx <= 494; hx++) {
    const dx = Math.abs(hx - 470);
    const crestY = dx <= 11 ? 157 : Math.round(157 + Math.pow((dx - 11) / 13, 1.35) * 13);
    bsctx.fillStyle = '#0c1528';
    bsctx.fillRect(hx, crestY, 1, 174 - crestY);
    if (crestY < 168) {
      bsctx.fillStyle = '#162542';
      bsctx.fillRect(hx, crestY + 2, 1, Math.min(3, 170 - crestY));
      bsctx.fillStyle = '#355182';
      bsctx.fillRect(hx, crestY, 1, 2);
    }
  }
  // Деревянно-бетонные фундаментные опоры у ног вышки (y = 157)
  bsctx.fillStyle = '#1b263b';
  bsctx.fillRect(459, 157, 5, 2);
  bsctx.fillRect(476, 157, 5, 2);
  bsctx.fillStyle = '#324566';
  bsctx.fillRect(459, 157, 5, 1);
  bsctx.fillRect(476, 157, 5, 1);

  // Две небольшие тёмные ели по бокам у основания отрога
  drawPine(452, 165, 15, '#081121', 0, 0.22, 0, bsctx);
  drawPine(488, 166, 16, '#081121', 0, 0.22, 1, bsctx);

  // Вышка № 7 (x: 470, y: 122) — стальная ферменная наблюдательная вышка
  bsctx.fillStyle = '#090e1c';
  bsctx.fillRect(469, 121, 2, 7);
  bsctx.fillRect(467, 125, 6, 1);
  bsctx.fillRect(464, 128, 12, 2);
  bsctx.fillRect(465, 130, 10, 6);
  bsctx.fillStyle = '#15223b';
  bsctx.fillRect(467, 131, 6, 2);
  bsctx.fillStyle = '#090e1c';
  bsctx.fillRect(463, 136, 14, 2);
  for (let ly = 138; ly < 158; ly++) {
    const spread = Math.floor((ly - 138) * 0.22);
    const lx = 465 - spread;
    const rx = 474 + spread;
    bsctx.fillRect(lx, ly, 1, 1);
    bsctx.fillRect(rx, ly, 1, 1);
    if (ly === 144 || ly === 151 || ly === 157) {
      bsctx.fillRect(lx, ly, rx - lx + 1, 1);
    }
    const segY = (ly - 138) % 7;
    const segW = rx - lx;
    const diag1 = lx + Math.round((segY / 6) * segW);
    const diag2 = rx - Math.round((segY / 6) * segW);
    bsctx.fillRect(diag1, ly, 1, 1);
    bsctx.fillRect(diag2, ly, 1, 1);
  }

  // Слой 2: Густой среднедолинный ельник и сосняк (y: 168..208)
  for (let x = 66; x < 640; x += 11 + ((x * 3) % 5)) {
    const h = 22 + ((x * 17) % 13);
    const by = 196 + ((x * 7) % 13);
    const tone = (x % 2 === 0) ? '#0d1b30' : '#0f1f36';
    drawPine(x, by, h, tone, 0, 0.24, (x % 3 === 0) ? 1 : 0, bsctx);
  }
}

bakeBalconyStaticLayer();

function drawBalconyPanorama(t, sig, skipSnowUpdate) {
  const wCfg = WEATHER_TYPES[state.weather];
  const windScale = wCfg.windBase / 14;

  // 1. Ночное арктическое небо
  ctx.fillStyle = '#040814'; ctx.fillRect(64, 0, 576, 46);
  ctx.fillStyle = '#070e21'; ctx.fillRect(64, 46, 576, 44);
  ctx.fillStyle = '#0c1733'; ctx.fillRect(64, 90, 576, 42);
  ctx.fillStyle = '#132347'; ctx.fillRect(64, 132, 576, 44);

  // Пиксельная луна с ореолом
  if (wCfg.moon) {
    drawPixelMoon(412, 46, 7);
  }

  // Мерцающие звёзды и Млечный Путь в ясную погоду
  if (wCfg.stars) {
    if (wCfg.cloudCover < 0.2) {
      drawMilkyWay(110, 112, 580, 18);
    }
    for (const s of stars) {
      const sx = 68 + ((s.x - 66) % 564);
      const sy = 16 + ((s.y - 30) % 94);
      const tw = Math.sin(t * 2.1 + s.phase);
      ctx.fillStyle = tw > 0.25 ? (s.bright ? '#eaf2ff' : '#9cb4e8') : '#384870';
      ctx.fillRect(sx, sy, 1, 1);
    }
  }

  // Северное сияние (многослойные изумрудные и бирюзовые шторы)
  if (wCfg.aurora) {
    drawAurora(72, 636, 32, t, 1.0);
  }

  // Плывущие органичные облака или плотный облачный покров
  const cloudShift = (t * (2.0 + windScale * 1.5)) % 660;
  if (wCfg.cloudCover > 0.4) {
    const cAlpha = Math.min(0.88, 0.35 + (wCfg.cloudCover - 0.4) * 0.85);
    const skyVeil = ctx.createLinearGradient(0, 0, 0, 74);
    skyVeil.addColorStop(0, `rgba(14, 21, 38, ${(cAlpha * 0.78).toFixed(2)})`);
    skyVeil.addColorStop(1, 'rgba(14, 21, 38, 0)');
    ctx.fillStyle = skyVeil;
    ctx.fillRect(64, 0, 576, 74);
    drawCloud(64 + (cloudShift % 640) - 40, 32, 185, 24, cAlpha * 0.92, wCfg.moon);
    drawCloud(64 + ((cloudShift + 220) % 640) - 30, 52, 206, 26, cAlpha * 0.86, wCfg.moon);
    drawCloud(64 + ((cloudShift + 435) % 640) - 35, 72, 178, 22, cAlpha * 0.80, wCfg.moon);
  } else {
    drawCloud(64 + (cloudShift % 640) - 30, 42, 114, 15, 0.50, wCfg.moon);
    drawCloud(64 + ((cloudShift + 220) % 640) - 20, 60, 134, 17, 0.46, wCfg.moon);
    drawCloud(64 + ((cloudShift + 440) % 640) - 25, 78, 102, 13, 0.40, wCfg.moon);
  }

  drawDawnSkyOverlay(ctx, W, 178, state.dawnProgress);
  drawSkyEvents(t);

  // Статичные слои (горный хребет, долина, дальний лес, основа реки, холм и ферма Вышки № 7, среднедолинный лес)
  ctx.drawImage(balconyStaticLayer, 0, 0);

  // Анимированные блики на замёрзшей реке
  for (let x = 64; x < 640; x += 3) {
    if ((x + Math.floor(t * 4)) % 27 < 3 && (x < 446 || x > 494)) {
      const rvY = 172 + Math.round(Math.sin(x * 0.022 + 0.6) * 8 + Math.cos(x * 0.048) * 3);
      ctx.fillStyle = '#8fb8eb';
      ctx.fillRect(x, rvY + 1, 2, 1);
    }
  }

  // Далёкие фары грузовика на зимнике вдоль долины (или фары группы ликвидации в 5-й ночи)
  if (state.night === 5 && state.n5CovertHeard && !state.n5AlertSent) {
    const approach = Math.min(1, Math.max(0.1, state.dawnProgress));
    const sx = Math.round(455 - approach * 190);
    const blink = Math.sin(t * 6) > -0.4 ? 1 : 0.65;
    ctx.fillStyle = `rgba(255, 92, 64, ${(0.28 * blink).toFixed(2)})`;
    ctx.fillRect(sx - 4, 170, 16, 8);
    ctx.fillStyle = '#ffe699';
    ctx.fillRect(sx, 173, 2, 2);
    ctx.fillRect(sx + 5, 173, 2, 2);
  } else if (state.weather === 'clear' || state.weather === 'overcast' || state.weather === 'snow') {
    const hx = Math.round(((t * 5) % 580) + 64);
    ctx.fillStyle = 'rgba(255, 224, 128, 0.22)';
    ctx.fillRect(hx - 2, 171, 12, 7);
    ctx.fillStyle = '#09111f';
    ctx.fillRect(hx - 1, 173, 4, 2);
    ctx.fillStyle = '#fff0a8';
    ctx.fillRect(hx + 3, 174, 2, 1);
    ctx.fillRect(hx + 6, 174, 2, 1);
  }

  // Мигающий маячок на Вышке № 7
  if (Math.sin(t * 2.6) > 0.3) {
    ctx.fillStyle = '#ff3838';
    ctx.fillRect(469, 119, 3, 3);
    ctx.fillStyle = 'rgba(255, 56, 56, 0.28)';
    ctx.fillRect(466, 116, 9, 9);
  } else {
    ctx.fillStyle = '#5c1818';
    ctx.fillRect(469, 119, 2, 2);
  }

  // Таинственный бирюзовый маяк «031» (99.3 MHz) в дальнем лесу (синхронно с сектором на карте)
  const nCfgBal = NIGHT_CONFIGS[Math.min(5, state.night)];
  const anomalySignalNear = sig && sig.station && sig.station.id === 'numbers' && sig.quality > 0.35;
  const anomalyHorizonOn = (state.tasksRevealed?.anomaly || state.anomalyFound || anomalySignalNear)
    && !(state.night >= 4 && campaignSave.anomalyChoice === 'kept');
  if (anomalyHorizonOn && nCfgBal?.anomalyCell) {
    const sectorX = { 'А': 128, 'Б': 250, 'В': 382, 'Г': 520 }[nCfgBal.anomalyCell[0]] || 520;
    const pulseCycle = (t * 1.4) % 4.0;
    const isPulse = (pulseCycle < 0.25) || (pulseCycle > 0.55 && pulseCycle < 1.15) || (pulseCycle > 1.45 && pulseCycle < 1.75);
    const strength = state.anomalyFound ? 1 : 0.72;
    if (isPulse) {
      ctx.fillStyle = `rgba(45, 212, 191, ${(0.24 * strength).toFixed(2)})`;
      ctx.fillRect(sectorX - 5, 179, 11, 7);
      ctx.fillStyle = `rgba(94, 234, 212, ${strength.toFixed(2)})`;
      ctx.fillRect(sectorX - 1, 181, 3, 2);
      ctx.fillStyle = '#ccfbf1';
      ctx.fillRect(sectorX, 181, 1, 1);
    } else {
      ctx.fillStyle = 'rgba(20, 90, 84, 0.45)';
      ctx.fillRect(sectorX, 181, 2, 1);
    }
  }

  // Волнистый туман 1 между дальним хребтом и долиной реки
  drawWavyMist(152, 4, 18, 0.42 + wCfg.fogDensity * 0.25, t, 0.35, 64, 640, '22, 38, 70');

  // Густой волнистый туман поверх гор, дальнего леса и реки при высокой плотности тумана
  if (wCfg.fogDensity > 0.3) {
    drawWavyMist(122, 6, 44, wCfg.fogDensity * 0.58, t, 0.42, 64, 640, '42, 58, 88');
    drawWavyMist(156, 5, 32, wCfg.fogDensity * 0.52, t, -0.36, 64, 640, '48, 66, 98');
  }

  const sway = Math.sin(t * (1.0 + windScale * 0.4)) * (0.9 + windScale * 0.9);

  // Сектор Б-2: Лагерь спасения (x: 348, y: 182)
  if (state.touristRescued) {
    const fireFlicker = 0.65 + 0.35 * Math.sin(t * 14);
    ctx.fillStyle = '#182438';
    ctx.fillRect(338, 179, 8, 5);
    ctx.fillRect(340, 177, 4, 2);
    ctx.fillStyle = `rgba(255, 139, 43, ${(0.22 * fireFlicker).toFixed(2)})`;
    ctx.fillRect(342, 176, 13, 13);
    ctx.fillStyle = '#ff7b24';
    ctx.fillRect(347, 181, 3, 3);
    ctx.fillStyle = '#ffd269';
    ctx.fillRect(348, 180 + (Math.sin(t * 18) > 0 ? 0 : 1), 2, 2);
  }

  // Полоса волнистого тумана 2: низинная дымка (усиливается в туман/буран)
  drawWavyMist(188, 5, 24, 0.32 + wCfg.fogDensity * 0.45, t, 0.48, 64, 640, '32, 48, 78');

  // Слой 3: Плотный ближнедолинный лес (y: 196..232)
  for (let x = 68; x < 640; x += 13 + ((x * 5) % 5)) {
    const h = 30 + ((x * 23) % 22);
    const by = 220 + ((x * 11) % 13);
    const tone = (x % 2 === 0) ? '#081424' : '#0a1829';
    drawPine(x, by, h, tone, sway * 0.85, 0.22, (x % 4 === 0) ? 1 : 0);
  }

  // Дополнительный плотный слой тумана перед среднедолинными деревьями при state.weather === 'fog'
  if (state.weather === 'fog') {
    drawWavyMist(184, 6, 26, 0.46, t, -0.55, 64, 640, '46, 64, 96');
    drawWavyMist(212, 6, 28, 0.42, t, 0.62, 64, 640, '40, 58, 88');
  } else {
    // Лёгкая волнистая дымка перед передним планом
    drawWavyMist(216, 4, 20, 0.24 + wCfg.fogDensity * 0.32, t, -0.32, 64, 640, '24, 38, 66');
  }

  // Слой 4: Высокие таёжные ели и сосны переднего плана (y: 215..256)
  for (let x = 66; x < 640; x += 17 + ((x * 7) % 6)) {
    const h = 36 + ((x * 19) % 20);
    const by = 244 + ((x * 13) % 13);
    const tone = (x % 2 === 0) ? '#050d17' : '#06111e';
    drawPine(x, by, h, tone, sway * 1.1, 0.18, (x % 3 === 1) ? 1 : 0);
  }

  // Фоновые снежинки метели (в панораме)
  if (!skipSnowUpdate) return;
  const bSnowCount = Math.floor(balconySnow.length * wCfg.snowRate);
  for (let i = 0; i < bSnowCount; i++) {
    const f = balconySnow[i];
    if (f.size === 1) {
      ctx.fillStyle = `rgba(215, 232, 255, ${f.alpha})`;
      ctx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
    }
  }
}

function renderBalcony(time, dt, sig) {
  const t = time * 0.001;
  const heatK = state.heat / 100;
  const lampK = state.lampMode === 2 ? 1.0 : (state.lampMode === 1 ? 0.55 : 0.22);
  const wCfg = WEATHER_TYPES[state.weather];
  const windScale = wCfg.windBase / 14;
  const bSnowCount = Math.floor(balconySnow.length * wCfg.snowRate);

  // Обновляем многослойную метель
  for (let i = 0; i < bSnowCount; i++) {
    const f = balconySnow[i];
    f.y += f.speed * (0.65 + 0.35 * windScale) * dt;
    f.x += f.drift * windScale * dt;
    if (f.y > H) { f.y = -2; f.x = Math.random() * (W + 40); }
    if (f.x < -4) { f.x = W + 2; f.y = Math.random() * H; }
  }

  ctx.fillStyle = '#040814';
  ctx.fillRect(0, 0, W, H);

  // 1. Панорама ночной тайги
  drawBalconyPanorama(t, sig, false);

  // 2. Левая наружная стена кабины вышки (x: 0..68, y: 0..360)
  ctx.fillStyle = '#181210';
  ctx.fillRect(0, 0, 68, H);
  for (let ly = 0; ly < H; ly += 14) {
    ctx.fillStyle = ly % 28 === 0 ? '#201815' : '#1b1412';
    ctx.fillRect(0, ly, 68, 12);
    // Потёртая текстура древесины и стыки досок
    ctx.fillStyle = '#281e1a';
    ctx.fillRect(4 + ((ly * 7) % 18), ly + 3, 22, 1);
    ctx.fillStyle = '#140e0c';
    ctx.fillRect(12 + ((ly * 11) % 24), ly + 7, 18, 1);
    ctx.fillStyle = '#0d0908';
    ctx.fillRect(0, ly + 12, 68, 2);
    // Головки гвоздей у углового бруса
    ctx.fillStyle = '#485260';
    ctx.fillRect(58, ly + 3, 2, 2);
    ctx.fillRect(58, ly + 9, 2, 2);
  }
  // Угловой брус с фаской и болтами
  ctx.fillStyle = '#281e1a';
  ctx.fillRect(62, 18, 6, H - 18);
  ctx.fillStyle = '#332620';
  ctx.fillRect(62, 18, 2, H - 18);
  ctx.fillStyle = '#140e0c';
  ctx.fillRect(67, 18, 1, H - 18);
  for (let by = 32; by < H; by += 42) {
    ctx.fillStyle = '#536070';
    ctx.fillRect(64, by, 2, 2);
  }

  // Тёплое морозное окно кабины слева (x: 0..16, y: 42..155)
  ctx.fillStyle = '#100c0b';
  ctx.fillRect(0, 42, 16, 113);
  ctx.fillStyle = `rgba(245, 175, 92, ${(0.45 + 0.35 * lampK + 0.15 * heatK).toFixed(2)})`;
  ctx.fillRect(0, 46, 12, 105);
  ctx.fillStyle = '#2d211a';
  ctx.fillRect(0, 96, 14, 4);
  // Иней по краю окна
  ctx.fillStyle = 'rgba(186, 214, 248, 0.42)';
  ctx.fillRect(9, 46, 3, 105);
  ctx.fillRect(0, 145, 12, 6);

  // Дверь возврата в кабину (x: 18..66, y: 88..252)
  ctx.fillStyle = '#120d0b';
  ctx.fillRect(16, 86, 50, 168);
  ctx.fillStyle = '#2b1e17';
  ctx.fillRect(18, 88, 46, 164);
  ctx.fillStyle = '#36261d';
  ctx.fillRect(21, 91, 40, 158);
  // Доски и древесные волокна двери
  ctx.fillStyle = '#221712';
  ctx.fillRect(30, 91, 2, 158);
  ctx.fillRect(42, 91, 2, 158);
  ctx.fillRect(54, 91, 2, 158);
  ctx.fillStyle = '#2c1f17';
  ctx.fillRect(24, 96, 1, 40);
  ctx.fillRect(36, 160, 1, 56);
  ctx.fillRect(48, 154, 1, 64);
  // Утопленная нижняя филёнка двери
  ctx.fillStyle = '#1f1510';
  ctx.fillRect(24, 162, 34, 76);
  ctx.fillStyle = '#2e2019';
  ctx.fillRect(26, 164, 30, 72);
  ctx.fillStyle = '#402e23';
  ctx.fillRect(26, 235, 30, 1);
  ctx.fillRect(55, 164, 1, 72);
  // Тёплое окошко-иллюминатор в двери (x: 28..56, y: 108..146)
  ctx.fillStyle = '#140e0c';
  ctx.fillRect(27, 107, 30, 40);
  ctx.fillStyle = `rgba(248, 178, 92, ${(0.55 + 0.35 * lampK).toFixed(2)})`;
  ctx.fillRect(29, 109, 26, 36);
  // Морозный конденсат и иней в углах стекла двери
  ctx.fillStyle = 'rgba(195, 224, 255, 0.38)';
  ctx.fillRect(29, 109, 6, 4);
  ctx.fillRect(29, 109, 3, 9);
  ctx.fillRect(49, 109, 6, 4);
  ctx.fillRect(52, 109, 3, 8);
  ctx.fillRect(29, 140, 8, 5);
  ctx.fillRect(47, 141, 8, 4);
  ctx.fillStyle = '#241914';
  ctx.fillRect(41, 109, 2, 36);
  ctx.fillRect(29, 126, 26, 2);
  // Полоска тёплого света из-под порога
  ctx.fillStyle = `rgba(248, 182, 98, ${(0.5 + 0.35 * lampK).toFixed(2)})`;
  ctx.fillRect(18, 250, 46, 3);
  // Детализированная латунная накладка, скважина и ручка
  ctx.fillStyle = '#8c6626';
  ctx.fillRect(54, 167, 6, 16);
  ctx.fillStyle = '#d8a448';
  ctx.fillRect(55, 168, 4, 14);
  ctx.fillStyle = '#f2cc78';
  ctx.fillRect(55, 168, 1, 14);
  ctx.fillStyle = '#1b1410';
  ctx.fillRect(56, 177, 2, 3);
  ctx.fillStyle = '#d8a448';
  ctx.fillRect(49, 171, 8, 3);
  ctx.fillStyle = '#f5d484';
  ctx.fillRect(49, 171, 7, 1);
  // Кованые накладные петли с заклёпками
  for (const hy of [112, 216]) {
    ctx.fillStyle = '#333b45';
    ctx.fillRect(18, hy, 14, 7);
    ctx.fillStyle = '#4e5866';
    ctx.fillRect(18, hy, 13, 2);
    ctx.fillRect(18, hy, 3, 7);
    ctx.fillStyle = '#808d9e';
    ctx.fillRect(20, hy + 2, 1, 1);
    ctx.fillRect(25, hy + 3, 1, 1);
    ctx.fillRect(29, hy + 3, 1, 1);
  }

  // 3. Наружный спиртовой термометр на левой стене (x: 70..98, y: 72..140)
  // Металлические кронштейны с болтами
  ctx.fillStyle = '#3c4654';
  ctx.fillRect(68, 82, 11, 3);
  ctx.fillRect(68, 126, 11, 3);
  ctx.fillStyle = '#68788c';
  ctx.fillRect(70, 83, 2, 1);
  ctx.fillRect(70, 127, 2, 1);
  // Деревянная подложка термометра
  ctx.fillStyle = '#36271e';
  ctx.fillRect(76, 74, 16, 64);
  ctx.fillStyle = '#4c382c';
  ctx.fillRect(77, 75, 14, 62);
  // Светлая шкала и деления (-30..0°C)
  ctx.fillStyle = '#d8e2f0';
  ctx.fillRect(79, 77, 10, 50);
  ctx.fillStyle = '#2b3440';
  for (let ty = 79; ty <= 125; ty += 4) {
    ctx.fillRect(79, ty, ty % 8 === 3 ? 3 : 2, 1);
    ctx.fillRect(86, ty, ty % 8 === 3 ? 3 : 2, 1);
  }
  // Стеклянная трубка и динамический спиртовой столбик (-30..0°C)
  ctx.fillStyle = '#1b273a';
  ctx.fillRect(83, 79, 2, 48);
  const tempNorm = Math.max(0, Math.min(1, (state.weatherTemp + 30) / 30));
  const colH = Math.max(2, Math.round(tempNorm * 46));
  ctx.fillStyle = '#d93b3b';
  ctx.fillRect(83, 127 - colH, 2, colH);
  // Колба термометра снизу
  ctx.fillStyle = '#a82424';
  ctx.fillRect(81, 128, 6, 6);
  ctx.fillStyle = '#e85858';
  ctx.fillRect(82, 129, 4, 4);
  ctx.fillStyle = '#ffb3b3';
  ctx.fillRect(82, 129, 1, 2);
  if (state.sensorsIced) {
    ctx.fillStyle = 'rgba(195, 228, 255, 0.75)';
    ctx.fillRect(76, 74, 16, 8);
    ctx.fillRect(77, 82, 5, 16);
    ctx.fillRect(86, 92, 5, 20);
    ctx.fillRect(78, 114, 12, 14);
    ctx.fillRect(80, 128, 8, 7);
  }

  // 4. Свесы крыши сверху (y: 0..20) и сосульки разной толщины (4px -> 2px -> 1px)
  ctx.fillStyle = '#120e0d';
  ctx.fillRect(0, 0, W, 14);
  ctx.fillStyle = '#241b17';
  ctx.fillRect(0, 14, W, 5);
  ctx.fillStyle = '#9bb6de';
  ctx.fillRect(0, 0, W, 4);
  for (let ix = 12; ix < W; ix += 16) {
    const ilen = 7 + ((ix * 13) % 14);
    const warmSide = ix < 82;
    const baseH = Math.max(2, Math.floor(ilen * 0.35));
    const midH = Math.max(2, Math.floor(ilen * 0.35));
    ctx.fillStyle = warmSide ? '#c8a584' : '#6c92c4';
    ctx.fillRect(ix, 19, 4, baseH);
    ctx.fillStyle = warmSide ? '#e2c4a2' : '#9dc0ed';
    ctx.fillRect(ix + 1, 19 + baseH, 2, midH);
    ctx.fillStyle = warmSide ? '#f7e4ca' : '#d8ebff';
    ctx.fillRect(ix + 1, 19, 1, baseH);
    ctx.fillRect(ix + 1, 19 + baseH + midH, 1, Math.max(1, ilen - baseH - midH));
  }

  // 5. Деревянный настил балкона (y: 298..360) и тёплый отсвет из двери
  ctx.fillStyle = '#16110f';
  ctx.fillRect(0, 298, W, 62);
  for (let py = 298; py < H; py += 9) {
    ctx.fillStyle = py % 18 === 0 ? '#1d1613' : '#181210';
    ctx.fillRect(0, py, W, 7);
    ctx.fillStyle = '#0b0807';
    ctx.fillRect(0, py + 7, W, 2);
  }
  // Тёплый свет на настиле от окна и двери
  addEllipticalLight(ctx, 48, 296, 130, 54, [
    [0, `rgba(248, 174, 86, ${(0.28 * lampK).toFixed(2)})`],
    [0.6, `rgba(232, 148, 66, ${(0.1 * lampK).toFixed(2)})`],
    [1, 'rgba(232, 148, 66, 0)']
  ]);
  // Резиновый коврик у порога двери
  ctx.fillStyle = '#120e0d';
  ctx.fillRect(18, 303, 46, 12);
  ctx.fillStyle = '#241c18';
  for (let mx = 21; mx < 62; mx += 4) ctx.fillRect(mx, 305, 2, 8);

  // Органичные снежные перемёты у краёв настила
  const drawSnowDrift = (sx, sy, sw, sh, flip) => {
    ctx.fillStyle = '#5c7499';
    ctx.fillRect(sx, sy + 6, sw, sh - 6);
    ctx.fillStyle = '#7b95bd';
    ctx.fillRect(sx + (flip ? 10 : 0), sy + 3, sw - 10, sh - 6);
    ctx.fillStyle = '#a2bbe0';
    ctx.fillRect(sx + (flip ? 22 : 0), sy, sw - 28, 5);
    ctx.fillStyle = '#c4d8f5';
    ctx.fillRect(sx + (flip ? 28 : 4), sy, Math.max(12, sw - 42), 2);
  };
  drawSnowDrift(70, 342, 84, 18, false);
  drawSnowDrift(524, 338, 116, 22, true);

  // 6. Перила по пояс (y: 234..312) со снежной шапкой
  for (let bx = 68; bx < W; bx += 68) {
    // Стойка с текстурой дерева и фаской
    ctx.fillStyle = '#201815';
    ctx.fillRect(bx, 238, 8, 76);
    ctx.fillStyle = '#2c211c';
    ctx.fillRect(bx + 1, 238, 3, 76);
    ctx.fillStyle = '#15100d';
    ctx.fillRect(bx + 6, 238, 2, 76);
    ctx.fillRect(bx + 2, 255 + (bx % 7), 1, 24);
    // Железные уголки и болты
    ctx.fillStyle = '#3b4450';
    ctx.fillRect(bx - 1, 240, 10, 6);
    ctx.fillRect(bx - 1, 290, 10, 6);
    ctx.fillStyle = '#6c7a8c';
    ctx.fillRect(bx + 1, 242, 2, 2);
    ctx.fillRect(bx + 5, 242, 2, 2);
    ctx.fillRect(bx + 1, 292, 2, 2);
    ctx.fillRect(bx + 5, 292, 2, 2);
  }
  // Средняя перекладина с текстурой дерева
  ctx.fillStyle = '#1c1512';
  ctx.fillRect(66, 290, W - 66, 7);
  ctx.fillStyle = '#2a201b';
  ctx.fillRect(66, 290, W - 66, 2);
  ctx.fillStyle = '#140e0c';
  for (let gx = 80; gx < W; gx += 38) ctx.fillRect(gx, 293, 18, 1);
  // Верхний поручень с фаской и волокнами
  ctx.fillStyle = '#241b17';
  ctx.fillRect(66, 236, W - 66, 12);
  ctx.fillStyle = '#332721';
  ctx.fillRect(66, 236, W - 66, 3);
  ctx.fillStyle = '#18120f';
  ctx.fillRect(66, 246, W - 66, 2);
  for (let gx = 74; gx < W; gx += 29) ctx.fillRect(gx, 241, 15, 1);
  // Трафаретные таблички секторов (А, Б, В, Г) на верхнем поручне для сверки с картой 4x4
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const sectorMarkers = [
    ['А', 128],
    ['Б', 250],
    ['В', 382],
    ['Г', 520]
  ];
  for (const [label, mx] of sectorMarkers) {
    ctx.fillStyle = '#18120e';
    ctx.fillRect(mx - 8, 238, 16, 10);
    ctx.fillStyle = '#3b2e24';
    ctx.fillRect(mx - 7, 239, 14, 8);
    ctx.fillStyle = '#e8d7b7';
    ctx.fillText(label, mx, 243);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // Неровная органичная снежная шапка (толщина 3-6px) с тенью и лунным бликом
  for (let sx = 68; sx < W; sx += 2) {
    const capH = 3 + Math.round(1.5 + Math.sin(sx * 0.08) * 1.1 + Math.cos(sx * 0.21) * 0.4);
    const topY = 236 - capH;
    ctx.fillStyle = '#6e88b0';
    ctx.fillRect(sx, 234, 2, 3);
    ctx.fillStyle = '#a4bfe6';
    ctx.fillRect(sx, topY + 1, 2, Math.max(1, capH - 1));
    ctx.fillStyle = '#dceaff';
    ctx.fillRect(sx, topY, 2, 1);
  }

  // 6б. Таёжная птица на перилах в спокойную погоду (x: 274..294, y: 214..234)
  if (state.weather === 'clear' || state.weather === 'overcast' || state.weather === 'fog') {
    const bob = Math.sin(t * 2.5) > 0.35 ? 1 : 0;
    if (state.night % 2 === 0) {
      // Полярная сова
      ctx.fillStyle = '#2d3748';
      ctx.fillRect(280, 232, 2, 2); ctx.fillRect(286, 232, 2, 2); // лапки
      ctx.fillStyle = '#dfe9f7';
      ctx.fillRect(277, 222, 14, 10); // туловище
      ctx.fillRect(275, 224, 3, 6);   // левое крыло
      ctx.fillRect(290, 224, 3, 6);   // правое крыло
      ctx.fillStyle = '#9db2d1';
      ctx.fillRect(276, 225, 2, 2); ctx.fillRect(290, 225, 2, 2);
      ctx.fillRect(279, 227, 2, 1); ctx.fillRect(287, 227, 2, 1);
      // Голова с лёгким кивком
      ctx.fillStyle = '#eef5ff';
      ctx.fillRect(278, 215 + bob, 12, 8);
      ctx.fillRect(279, 214 + bob, 10, 1);
      ctx.fillStyle = '#141b26';
      ctx.fillRect(280, 218 + bob, 2, 2); // левый глаз
      ctx.fillRect(286, 218 + bob, 2, 2); // правый глаз
      ctx.fillStyle = '#3c4452';
      ctx.fillRect(283, 220 + bob, 2, 2); // клюв
    } else {
      // Снегирь (красная грудка #d94336, чёрная шапочка, серая спинка)
      ctx.fillStyle = '#2d3748';
      ctx.fillRect(281, 232, 1, 2); ctx.fillRect(285, 232, 1, 2); // лапки
      ctx.fillStyle = '#161a22';
      ctx.fillRect(274, 227, 5, 3); // хвост
      ctx.fillStyle = '#748094';
      ctx.fillRect(278, 222, 10, 7); // серая спинка и крыло
      ctx.fillStyle = '#e6edf7';
      ctx.fillRect(280, 225, 5, 1); // белая полоса на крыле
      ctx.fillStyle = '#d94336';
      ctx.fillRect(282, 223, 8, 9); // красная грудка
      ctx.fillStyle = '#f0685b';
      ctx.fillRect(285, 224, 4, 5);
      // Голова с чёрной шапочкой и кивком
      ctx.fillStyle = '#161a22';
      ctx.fillRect(282, 215 + bob, 8, 7);
      ctx.fillRect(283, 214 + bob, 6, 1);
      ctx.fillStyle = '#e6edf7';
      ctx.fillRect(286, 218 + bob, 1, 1); // блик глаза
      ctx.fillStyle = '#4a5568';
      ctx.fillRect(290, 218 + bob, 3, 2); // клюв
    }
  }

  // 7. Анемометр и флюгер на перилах (x: 168..214, y: 184..248)
  // Стальное крепление и мачта
  ctx.fillStyle = '#252d38';
  ctx.fillRect(184, 238, 14, 7);
  ctx.fillStyle = '#4e5d70';
  ctx.fillRect(186, 239, 10, 2);
  ctx.fillStyle = '#536278';
  ctx.fillRect(190, 194, 3, 45);
  ctx.fillStyle = '#8fa4bf';
  ctx.fillRect(190, 194, 1, 45);
  // Флюгер-стрелка наверху мачты (С-З)
  const vaneBob = Math.round(Math.sin(t * 5.2) * 1);
  ctx.fillStyle = '#c4523b';
  ctx.fillRect(178, 189 + vaneBob, 24, 2);
  ctx.fillRect(176, 188 + vaneBob, 4, 4);
  ctx.fillStyle = '#f2876b';
  ctx.fillRect(198, 187 + vaneBob, 6, 6);
  // Вращающийся 3-чашечный ротор (скорость зависит от state.weatherWind и обледенения)
  const spinSpeed = state.sensorsIced ? 0.35 : (1.4 + state.weatherWind * 0.62);
  const cups = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map(ph => {
    const a = t * spinSpeed + ph;
    return { x: 191 + Math.round(Math.cos(a) * 16), z: Math.sin(a) };
  }).sort((a, b) => a.z - b.z);
  ctx.fillStyle = '#7b90ad';
  ctx.fillRect(175, 207, 33, 2);
  for (const c of cups) {
    const front = c.z >= 0;
    ctx.fillStyle = front ? '#495a73' : '#2f3c4f';
    ctx.fillRect(c.x - 3, 204, 6, 7);
    ctx.fillStyle = front ? '#c8daf5' : '#8fa6c9';
    ctx.fillRect(c.x - 3, 204, 2, 7);
    ctx.fillStyle = '#eef5ff';
    ctx.fillRect(c.x - 3, 205, 1, 4);
  }
  if (state.sensorsIced) {
    ctx.fillStyle = 'rgba(195, 228, 255, 0.75)';
    ctx.fillRect(175, 205, 33, 4);
    ctx.fillRect(189, 194, 5, 22);
    ctx.fillRect(177, 187, 10, 4);
    ctx.fillRect(197, 186, 8, 5);
    ctx.fillRect(184, 236, 14, 5);
  }

  // 8. Барометр-анероид на деревянной подставке (x: 356..406, y: 202..248)
  // Деревянная подставка на перилах
  ctx.fillStyle = '#2d1e15';
  ctx.fillRect(363, 235, 36, 11);
  ctx.fillStyle = '#4a3324';
  ctx.fillRect(365, 236, 32, 4);
  ctx.fillStyle = '#694a35';
  ctx.fillRect(374, 232, 14, 5);
  // Круглый латунный корпус анероида
  ctx.fillStyle = '#7a571d';
  ctx.beginPath(); ctx.arc(381, 219, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d4a348';
  ctx.beginPath(); ctx.arc(381, 219, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe4c8';
  ctx.beginPath(); ctx.arc(381, 219, 11, 0, Math.PI * 2); ctx.fill();
  // Шкала и стрелка давления (720..770 мм)
  ctx.fillStyle = '#2a241b';
  for (let ti = 0; ti <= 6; ti++) {
    const ta = -Math.PI / 2 - 2.0 + (ti / 6) * 4.0;
    ctx.fillRect(381 + Math.round(Math.cos(ta) * 9), 219 + Math.round(Math.sin(ta) * 9), 1, 1);
  }
  const pNorm = Math.max(0, Math.min(1, (state.weatherPressure - 720) / 50));
  const pAng = -Math.PI / 2 - 2.0 + pNorm * 4.0;
  ctx.strokeStyle = '#a82820';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(381, 219);
  ctx.lineTo(381 + Math.cos(pAng) * 9, 219 + Math.sin(pAng) * 9);
  ctx.stroke();
  ctx.fillStyle = '#5c4114';
  ctx.fillRect(380, 218, 3, 3);

  // 8б. Снегомерная рейка и полевой метеожурнал на правых перилах (x: 500..570, y: 204..252)
  // Снегомерная рейка с сантиметровыми делениями
  ctx.fillStyle = '#d9e0ea';
  ctx.fillRect(506, 206, 7, 42);
  ctx.fillStyle = '#9aa8bd';
  ctx.fillRect(512, 206, 1, 42);
  ctx.fillStyle = '#243040';
  for (let sy = 209; sy <= 243; sy += 4) {
    ctx.fillRect(506, sy, sy % 8 === 1 ? 4 : 2, 1);
  }
  // Пристёгнутый деревянный планшет метеожурнала
  ctx.fillStyle = '#3b2618';
  ctx.fillRect(522, 214, 44, 34);
  ctx.fillStyle = '#573a26';
  ctx.fillRect(524, 215, 40, 31);
  // Бумажный лист и зажим
  ctx.fillStyle = '#e8dec5';
  ctx.fillRect(527, 220, 34, 24);
  ctx.fillStyle = '#6f7d8f';
  ctx.fillRect(536, 213, 16, 6);
  ctx.fillStyle = '#b0bfd1';
  ctx.fillRect(538, 214, 12, 2);
  ctx.fillStyle = '#756a56';
  ctx.fillRect(530, 225, 24, 1);
  ctx.fillRect(530, 230, 20, 1);
  ctx.fillRect(530, 235, 22, 1);
  if (state.weatherLoggedCurrent) {
    ctx.fillStyle = '#284a85';
    ctx.fillRect(543, 234, 14, 7);
  }

  // 9. Многослойная метель поверх всей сцены
  for (let i = 0; i < bSnowCount; i++) {
    const f = balconySnow[i];
    ctx.fillStyle = `rgba(226, 238, 255, ${f.alpha})`;
    if (f.size === 2) {
      ctx.fillRect(Math.round(f.x), Math.round(f.y), 2, 2);
      ctx.fillRect(Math.round(f.x + 2), Math.round(f.y - 1), 1, 1);
    } else {
      ctx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
    }
  }

  if (state.weather === 'blizzard') {
    ctx.save();
    ctx.strokeStyle = 'rgba(205, 226, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const sx = W + 30 - ((t * 420 + i * 71) % (W + 80));
      const sy = 16 + ((i * 37 + Math.floor(t * 28)) % (H - 40));
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 28, sy + 9);
    }
    ctx.stroke();
    ctx.restore();
  }

  // 10. Контур наведения на интерактивный объект
  if (!state.closeup && state.hoveredHotspot) {
    drawHotspotHighlight(ctx, state.hoveredHotspot, t);
  }
}

// ---------- 7. ДИЕГЕТИЧЕСКИЕ CLOSE-UP CANVAS РЕНДЕРЕРЫ ----------
const cuCanvas = document.getElementById('closeupCanvas');
const cctx = cuCanvas.getContext('2d');
cctx.imageSmoothingEnabled = false;

