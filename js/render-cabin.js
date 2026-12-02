// ---------- 5. ИНТЕРАКТИВНЫЕ ЗОНЫ КАБИНЫ ----------
const HOTSPOTS = [
  { id: 'lamp',       x: 292, y: 0,   w: 56,  h: 46  },
  { id: 'stove',      x: 74,  y: 120, w: 108, h: 104 },
  { id: 'microwave',  x: 416, y: 118, w: 78,  h: 46  },
  { id: 'fridge',     x: 414, y: 165, w: 82,  h: 60  },
  { id: 'oven',       x: 498, y: 152, w: 82,  h: 73  },
  { id: 'door',       x: 584, y: 18,  w: 54,  h: 206 },
  { id: 'journal',    x: 16,  y: 246, w: 106, h: 88  },
  { id: 'map',        x: 136, y: 240, w: 142, h: 96  },
  { id: 'radio',      x: 294, y: 214, w: 182, h: 120 },
  { id: 'tea',        x: 492, y: 242, w: 76,  h: 90  },
  { id: 'flashlight', x: 576, y: 262, w: 54,  h: 72  },
  { id: 'cassette',   x: 256, y: 140, w: 56,  h: 26  },
  { id: 'candle',     x: 373, y: 152, w: 16,  h: 16  },
  { id: 'board',      x: 6,   y: 54,  w: 50,  h: 92  }
];

function getHotspotHint(id) {
  if (id === 'lamp') return `Потолочная лампа [${['Выкл', 'Приглушённо', 'Ярко'][state.lampMode]} · клик]`;
  if (id === 'stove') return `Чугунная буржуйка [${Math.round(state.heat)}% · приблизить]`;
  if (id === 'fridge') return `Мини-холодильник [открыть и заглянуть]`;
  if (id === 'microwave') return state.microRunning
    ? `Микроволновка [греется: ${Math.ceil(state.microTimer)}с · приблизить]`
    : `Микроволновка [приблизить]`;
  if (id === 'oven') return `Плита и чайник [${state.ovenOn ? 'выключить' : 'включить и заварить чай'}]`;
  if (id === 'door') return 'Дверь на балкон вышки [выйти наружу]';
  if (id === 'journal') return `Журнал смен [приблизить · записей: ${state.journalEntries.length}]`;
  if (id === 'map') return `Карта сектора [приблизить и отметить координаты]`;
  if (id === 'radio') return `Приёмник «Тайга-М» [${state.radioPower ? state.freq.toFixed(1) + ' MHz' : 'ВЫКЛ'} · приблизить]`;
  if (id === 'tea') return state.plateReady
    ? `Горячие пельмени и чай [поужинать]`
    : `Хвойный чай [${Math.round(state.teaLevel)}% · глоток]`;
  if (id === 'flashlight') return state.touristRescued
    ? `Жёлтый фонарь «031» [${state.flashlightOn ? 'выключить' : 'включить'}]`
    : (state.holdingMatch ? 'Горящая спичка в руке — кликните по свече' : 'Коробок спичек [взять спичку]');
  if (id === 'cassette') return 'КАССЕТНИК «ВЕСНА-202» [выбрать кассету]';
  if (id === 'candle') return state.candleOut
    ? (state.holdingMatch ? 'Погасшая свеча [зажечь спичкой]' : 'Погасшая свеча [возьмите спички справа внизу]')
    : 'Свеча на подоконнике [горит]';
  if (id === 'board') return 'ДОСКА «ПОСТ № 11» [памятка и вырезки]';
  return '';
}


function renderCabin(time, dt, sig) {
  const t = time * 0.001;
  const heatK = state.heat / 100;
  const flicker = Math.sin(t * 11) * 0.5 + Math.sin(t * 19) * 0.3 + Math.cos(t * 7) * 0.2;

  // 1. Ночная тайга за окнами (расширено до x:632 для окошка двери)
  const wCfg = WEATHER_TYPES[state.weather];
  const windScale = wCfg.windBase / 14;
  const isBlizzard = state.weather === 'blizzard';
  ctx.fillStyle = '#060a17'; ctx.fillRect(62, 24, 570, 144);
  ctx.fillStyle = '#0b1226'; ctx.fillRect(62, 70, 570, 48);
  ctx.fillStyle = '#111b36'; ctx.fillRect(62, 114, 570, 54);

  if (wCfg.moon) {
    drawPixelMoon(254, 56, 4);
  }

  if (wCfg.stars) {
    if (wCfg.cloudCover < 0.2) {
      drawMilkyWay(120, 108, 540, 32);
    }
    for (const s of stars) {
      const tw = Math.sin(t * 2 + s.phase);
      ctx.fillStyle = tw > 0.25 ? (s.bright ? '#eaf2ff' : '#9cb4e8') : '#384870';
      ctx.fillRect(s.x, s.y, 1, 1);
    }
  }

  if (wCfg.aurora) {
    drawAurora(72, 570, 38, t, 0.85);
  }

  const cloudShift = (t * (1.8 + windScale * 1.4)) % 560;
  if (wCfg.cloudCover > 0.4) {
    const cAlpha = Math.min(0.86, 0.35 + (wCfg.cloudCover - 0.4) * 0.85);
    const skyVeil = ctx.createLinearGradient(0, 24, 0, 86);
    skyVeil.addColorStop(0, `rgba(14, 21, 38, ${(cAlpha * 0.72).toFixed(2)})`);
    skyVeil.addColorStop(1, 'rgba(14, 21, 38, 0)');
    ctx.fillStyle = skyVeil;
    ctx.fillRect(62, 24, 570, 62);
    drawCloud(62 + (cloudShift % 560) - 40, 42, 150, 20, cAlpha * 0.9, wCfg.moon);
    drawCloud(62 + ((cloudShift + 190) % 560) - 30, 56, 178, 22, cAlpha * 0.85, wCfg.moon);
    drawCloud(62 + ((cloudShift + 375) % 560) - 35, 70, 162, 19, cAlpha * 0.78, wCfg.moon);
  } else {
    drawCloud(62 + (cloudShift % 560) - 20, 48, 92, 13, 0.46, wCfg.moon);
    drawCloud(62 + ((cloudShift + 220) % 560) - 10, 64, 112, 15, 0.42, wCfg.moon);
  }

  drawDawnSkyOverlay(ctx, W, 140, state.dawnProgress);
  drawSkyEvents(t);

  ctx.fillStyle = '#0e172c';
  for (let x = 62; x < 578; x += 2) {
    const ry = 122 - Math.floor(Math.sin(x * 0.016) * 14 + Math.cos(x * 0.038) * 6);
    ctx.fillRect(x, ry, 2, 168 - ry);
  }
  // Дальний ельник за окном и долинная дымка
  for (let x = 64; x < 576; x += 5) {
    const th = ((x * 2654435761) >>> 0) % 100;
    const h = 14 + (th % 16) + (x % 15 === 0 ? 5 : 0);
    const topY = 166 - h;
    ctx.fillStyle = th < 50 ? '#12203b' : '#162645';
    ctx.fillRect(x, topY + 3, 5, Math.max(1, h - 3));
    ctx.fillRect(x + 1, topY + 1, 3, 2);
    ctx.fillRect(x + 2, topY, 1, 2);
  }
  if (wCfg.fogDensity > 0.3) {
    drawWavyMist(104, 5, 36, wCfg.fogDensity * 0.56, t, 0.45, 62, 632, '38, 54, 82');
  }
  drawWavyMist(148, 3, 16, 0.34 + wCfg.fogDensity * 0.38, t, 0.35, 62, 632, '22, 38, 70');

  const sway = Math.sin(t * (0.9 + windScale * 0.4)) * (0.8 + windScale * 0.8);
  // Средний слой таёжных елей за окном
  for (let x = 70; x < 572; x += 22) {
    const h = 24 + ((x * 17) % 14);
    drawPine(x, 168, h, (x % 44 < 22) ? '#0c192e' : '#0e1d35', sway * 0.55, 0.22, (x % 3 === 0) ? 1 : 0);
  }
  if (wCfg.fogDensity > 0.3) {
    drawWavyMist(134, 4, 24, wCfg.fogDensity * 0.48, t, -0.52, 62, 632, '44, 62, 92');
  }
  drawWavyMist(153, 3, 14, 0.26 + wCfg.fogDensity * 0.34, t, 0.48, 62, 632, '18, 32, 58');

  // Вышка № 7 на отроге хребта и маяк
  ctx.fillStyle = '#0c1528';
  ctx.fillRect(408, 121, 14, 7);
  ctx.fillStyle = '#090e1c';
  ctx.fillRect(412, 118, 6, 4);
  ctx.fillRect(414, 115, 2, 4);
  if (Math.sin(t * 2.4) > 0.35) {
    ctx.fillStyle = '#ff3838'; ctx.fillRect(414, 114, 3, 3);
    ctx.fillStyle = 'rgba(255, 56, 56, 0.28)'; ctx.fillRect(411, 111, 9, 9);
  } else {
    ctx.fillStyle = '#5c1818'; ctx.fillRect(414, 114, 2, 2);
  }

  // Бирюзовый огонёк аномалии
  if (state.anomalyFound) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 3.8);
    ctx.fillStyle = '#48e5dc'; ctx.fillRect(236, 128, 3, 3);
    ctx.fillStyle = `rgba(72, 229, 220, ${(0.2 + pulse * 0.32).toFixed(2)})`; ctx.fillRect(232, 124, 11, 11);
  }

  // Далёкие фары на зимнике
  if (state.weather === 'clear' || state.weather === 'overcast' || state.weather === 'snow') {
    const hx = Math.round(((t * 5) % 580) + 64);
    ctx.fillStyle = 'rgba(255, 220, 120, 0.16)';
    ctx.fillRect(hx - 2, 124, 10, 5);
    ctx.fillStyle = '#09111f';
    ctx.fillRect(hx - 1, 125, 3, 2);
    ctx.fillStyle = '#ffe58f';
    ctx.fillRect(hx + 2, 126, 1, 1);
    ctx.fillRect(hx + 5, 126, 1, 1);
  }

  // Ближние ели и сосны за окном
  drawPine(96, 168, 54, '#050d17', sway, 0.24, 0);
  drawPine(124, 168, 38, '#081424', sway * 0.75, 0.20, 1);
  drawPine(150, 168, 44, '#06111e', sway * 0.85, 0.22, 0);
  drawPine(312, 168, 46, '#06111e', sway * 0.9, 0.24, 1);
  drawPine(340, 168, 34, '#081424', sway * 0.75, 0.18, 0);
  drawPine(496, 168, 54, '#050d17', sway * 1.1, 0.25, 0);
  drawPine(524, 168, 38, '#081424', sway * 0.85, 0.20, 1);
  drawPine(548, 168, 42, '#06111e', sway * 0.9, 0.22, 0);

  ctx.fillStyle = '#1b2029'; ctx.fillRect(62, 144, 516, 4); ctx.fillRect(62, 158, 516, 3);
  for (let bx = 78; bx < 574; bx += 26) ctx.fillRect(bx, 144, 3, 22);
  ctx.fillStyle = '#b8cce6'; ctx.fillRect(62, 143, 516, 1);

  const snowCount = Math.floor(snowflakes.length * wCfg.snowRate);
  ctx.fillStyle = '#d4e4ff';
  for (let i = 0; i < snowCount; i++) {
    const f = snowflakes[i];
    f.y += f.speed * (0.65 + 0.35 * windScale) * dt;
    f.x += f.drift * windScale * dt;
    if (f.y > 165) { f.y = 28; f.x = 66 + Math.random() * 564; }
    if (f.x < 64) f.x = 630;
    ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
  }

  if (isBlizzard) {
    ctx.save();
    ctx.strokeStyle = 'rgba(205, 226, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const sx = 632 - ((t * 360 + i * 79) % 580);
      const sy = 28 + ((i * 29 + Math.floor(t * 24)) % 126);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 22, sy + 7);
    }
    ctx.stroke();
    ctx.restore();
  }

  if (state.heat < 30) {
    const frost = Math.min(1, (30 - state.heat) / 25);
    const span = Math.floor(frost * 24);
    ctx.fillStyle = `rgba(195, 228, 255, ${(0.22 + frost * 0.42).toFixed(2)})`;
    for (const win of WINDOWS) {
      for (let i = 0; i < span; i += 2) {
        const w = span - i;
        ctx.fillRect(win.x, win.y + i, w, 2);
        ctx.fillRect(win.x + win.w - w, win.y + i, w, 2);
        ctx.fillRect(win.x, win.y + win.h - 2 - i, w, 2);
        ctx.fillRect(win.x + win.w - w, win.y + win.h - 2 - i, w, 2);
      }
    }
  }

  // 2. Запечённая комната
  ctx.drawImage(roomLayer, 0, 0);

  // Диагональные блики на оконных стёклах и морозная плёнка на окошке двери
  ctx.fillStyle = 'rgba(205, 230, 255, 0.055)';
  for (const win of WINDOWS) {
    for (let s = 0; s < 36; s += 2) {
      ctx.fillRect(win.x + 14 + s, win.y + 42 - s, 6, 2);
      ctx.fillRect(win.x + 68 + s, win.y + 112 - s, 4, 2);
    }
  }
  ctx.fillStyle = 'rgba(195, 225, 255, 0.10)';
  ctx.fillRect(595, 36, 32, 44);
  ctx.fillStyle = 'rgba(205, 230, 255, 0.08)';
  for (let s = 0; s < 14; s += 2) {
    ctx.fillRect(598 + s, 72 - s, 3, 2);
  }

  // Кассетник «Весна-202» на подоконнике (x: 256, y: 140, w: 56, h: 26)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.fillRect(256, 165, 56, 2);
  ctx.fillStyle = '#2a2d34';
  ctx.fillRect(256, 142, 56, 24);
  ctx.fillStyle = '#404550';
  ctx.fillRect(256, 142, 56, 2);
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(266, 140, 36, 2);
  // Решётка динамика слева
  ctx.fillStyle = '#181a1f';
  for (let sy = 146; sy <= 160; sy += 3) {
    ctx.fillRect(259, sy, 13, 2);
  }
  // Окошко кассеты и вращающиеся бобины
  ctx.fillStyle = '#121418';
  ctx.fillRect(275, 146, 26, 14);
  ctx.fillStyle = ['#c9643b', '#4c8c5c', '#4674a8', '#8f4c82'][state.cassetteTrack] || '#c9643b';
  ctx.fillRect(277, 148, 22, 10);
  ctx.fillStyle = '#ebe2cc';
  ctx.fillRect(279, 149, 18, 3);
  const reelStep = state.cassettePlaying ? (Math.floor(t * 7) % 2) : 0;
  ctx.fillStyle = '#1b1d22';
  ctx.fillRect(281, 153, 5, 4);
  ctx.fillRect(290, 153, 5, 4);
  ctx.fillStyle = '#d4dce3';
  ctx.fillRect(282 + reelStep, 154, 2, 2);
  ctx.fillRect(291 + reelStep, 154, 2, 2);
  // Зелёный индикатор воспроизведения и клавиши
  ctx.fillStyle = state.cassettePlaying ? '#58f296' : '#24382c';
  ctx.fillRect(305, 146, 4, 4);
  ctx.fillStyle = '#8c94a0';
  ctx.fillRect(276, 162, 6, 3);
  ctx.fillRect(284, 162, 6, 3);
  ctx.fillRect(292, 162, 6, 3);
  ctx.fillRect(300, 162, 6, 3);

  // Живое мерцающее пламя свечи на подоконнике (x: 379, y: 158)
  if (!state.candleOut) {
    const candleRate = isBlizzard ? 2.2 : 1.0;
    const cFlick = Math.sin(t * 14 * candleRate) * 0.5 + Math.cos(t * 23 * candleRate) * 0.5;
    const cOff = cFlick > (isBlizzard ? 0.2 : 0.35) ? 1 : cFlick < (isBlizzard ? -0.2 : -0.35) ? -1 : 0;
    ctx.fillStyle = 'rgba(255, 196, 86, 0.22)';
    ctx.fillRect(376, 150, 10, 10);
    ctx.fillStyle = '#ff9824';
    ctx.fillRect(380 + cOff, 154, 2, 4);
    ctx.fillStyle = '#ffe98a';
    ctx.fillRect(380 + (isBlizzard ? cOff : 0), 155, 2, 3);
    ctx.fillStyle = '#fff9d6';
    ctx.fillRect(381, 156, 1, 2);
  }

  // Резной деревянный медвежонок на подоконнике (трофей Ночи 3)
  if (campaignSave.trophies.includes('bear')) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(417, 165, 16, 2);
    // Тело и голова
    ctx.fillStyle = '#6e4726';
    ctx.fillRect(420, 156, 10, 9);
    ctx.fillRect(418, 159, 3, 6);
    ctx.fillRect(429, 159, 3, 6);
    ctx.fillRect(421, 150, 8, 6);
    // Ушки
    ctx.fillStyle = '#57361a';
    ctx.fillRect(420, 148, 2, 2);
    ctx.fillRect(428, 148, 2, 2);
    // Светлая мордочка и блик резьбы
    ctx.fillStyle = '#9c6b3e';
    ctx.fillRect(422, 152, 6, 3);
    ctx.fillRect(422, 157, 6, 4);
    ctx.fillStyle = '#1e140c';
    ctx.fillRect(423, 152, 1, 1);
    ctx.fillRect(426, 152, 1, 1);
    ctx.fillRect(424, 154, 2, 1);
  }

  // 3. Средний план: лампа, буржуйка, кухня
  // Потолочная лампа с эмалированным абажуром, нитью накала и дёргающейся цепочкой
  const lampSway = isBlizzard ? Math.round(Math.sin(t * 3.5) * 1.5) : 0;
  const pullProg = state.lampPullTimer > 0 ? Math.sin((state.lampPullTimer / 0.28) * Math.PI) : 0;
  const cordDrop = Math.round(pullProg * 6);
  const shadeBob = Math.round(pullProg * 1.5);
  ctx.fillStyle = '#1a1816';
  ctx.fillRect(319, 0, 2, 8);
  ctx.fillRect(319 + lampSway, 8, 2, 8 + shadeBob);
  ctx.fillStyle = '#2d352e'; ctx.fillRect(312 + lampSway, 16 + shadeBob, 16, 4); ctx.fillRect(306 + lampSway, 20 + shadeBob, 28, 5); ctx.fillRect(300 + lampSway, 25 + shadeBob, 40, 4);
  ctx.fillStyle = '#1c211d'; ctx.fillRect(302 + lampSway, 28 + shadeBob, 36, 1);
  ctx.fillStyle = '#475449'; ctx.fillRect(307 + lampSway, 20 + shadeBob, 26, 1); ctx.fillRect(301 + lampSway, 25 + shadeBob, 38, 1);
  ctx.fillStyle = '#687a6b'; ctx.fillRect(302 + lampSway, 25 + shadeBob, 22, 1); ctx.fillRect(300 + lampSway, 28 + shadeBob, 40, 1);
  ctx.fillStyle = state.lampMode === 2 ? '#fff4cc' : state.lampMode === 1 ? '#e8b86b' : '#57534a';
  ctx.fillRect(316 + lampSway, 29 + shadeBob, 8, 5);
  ctx.fillStyle = state.lampMode === 2 ? '#ffffff' : state.lampMode === 1 ? '#ffe49e' : '#3a3731';
  ctx.fillRect(318 + lampSway, 31 + shadeBob, 4, 2);
  // Бусинковая цепочка выключателя (удлиняется при нажатии)
  for (let cy = 29 + shadeBob; cy < 41 + shadeBob + cordDrop; cy += 2) {
    ctx.fillStyle = '#9c927d'; ctx.fillRect(334 + lampSway, cy, 1, 1);
    ctx.fillStyle = '#cfc3aa'; ctx.fillRect(334 + lampSway, cy + 1, 1, 1);
  }
  ctx.fillStyle = '#b8944f'; ctx.fillRect(333 + lampSway, 41 + shadeBob + cordDrop, 3, 3);
  ctx.fillStyle = '#e8c982'; ctx.fillRect(333 + lampSway, 41 + shadeBob + cordDrop, 2, 1);

  // Буржуйка (чугунные фаски, заклёпки, шибер, зольник, кочерга, берёзовые дрова)
  ctx.fillStyle = '#1b1d22'; ctx.fillRect(108, 0, 18, 128);
  ctx.fillStyle = '#2e313a'; ctx.fillRect(111, 0, 4, 128);
  ctx.fillStyle = '#121317'; ctx.fillRect(123, 0, 3, 128);
  ctx.fillStyle = '#101114'; ctx.fillRect(106, 46, 22, 3); ctx.fillRect(106, 100, 22, 3);
  // Воротник дымохода и рукоятка шибера
  ctx.fillStyle = '#2e313b'; ctx.fillRect(104, 120, 26, 4);
  ctx.fillStyle = '#4a4f5e'; ctx.fillRect(104, 120, 26, 1);
  ctx.fillStyle = '#3d424f'; ctx.fillRect(126, 62, 7, 2);
  ctx.fillStyle = '#737b8f'; ctx.fillRect(132, 61, 3, 4);
  // Основание и ножки
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)'; ctx.fillRect(70, 221, 98, 4);
  ctx.fillStyle = '#26282e'; ctx.fillRect(72, 214, 94, 10);
  ctx.fillStyle = '#383b45'; ctx.fillRect(72, 214, 94, 2);
  ctx.fillStyle = '#15161a'; ctx.fillRect(84, 206, 8, 12); ctx.fillRect(142, 206, 8, 12);
  // Корпус буржуйки с фасками и угловыми заклёпками
  ctx.fillStyle = '#1f2128'; ctx.fillRect(80, 128, 74, 80);
  ctx.fillStyle = '#15171c'; ctx.fillRect(80, 205, 74, 3); ctx.fillRect(152, 128, 2, 80);
  ctx.fillStyle = '#2e313b'; ctx.fillRect(77, 124, 80, 6);
  ctx.fillStyle = '#4d5363'; ctx.fillRect(77, 124, 80, 2);
  ctx.fillStyle = '#14151a'; ctx.fillRect(77, 129, 80, 1);
  // Рёбра жёсткости и угловые заклёпки
  ctx.fillStyle = '#2b2e38';
  ctx.fillRect(83, 134, 4, 68); ctx.fillRect(147, 134, 4, 68);
  ctx.fillStyle = '#15171c';
  ctx.fillRect(87, 134, 1, 68); ctx.fillRect(146, 134, 1, 68);
  ctx.fillStyle = '#53596b';
  [[84, 136], [148, 136], [84, 199], [148, 199], [84, 167], [148, 167]].forEach(([rx, ry]) => {
    ctx.fillRect(rx, ry, 2, 2);
  });

  // Топка буржуйки с живым многослойным пиксельным пламенем
  ctx.fillStyle = '#111216'; ctx.fillRect(92, 146, 50, 42);
  if (heatK > 0.05) {
    // Тлеющий слой углей внизу топки
    ctx.fillStyle = '#5c1204'; ctx.fillRect(93, 181, 48, 6);
    for (let ex = 94; ex < 140; ex += 4) {
      const glow = Math.sin(t * 6 + ex * 0.4) > 0;
      ctx.fillStyle = glow ? '#d9480f' : '#8f1d06';
      ctx.fillRect(ex, 182 + (ex % 2), 3, 4);
    }
    // 9 колышущихся языков пламени
    for (let i = 0; i < 9; i++) {
      const fx = 95 + i * 5;
      const phase = t * (9 + (i % 3) * 3.2) + i * 1.3;
      const wave = Math.sin(phase) * 0.5 + Math.cos(phase * 1.7 + i) * 0.5;
      const edgeFade = 1 - Math.abs(i - 4) * 0.13;
      const fh = Math.max(5, Math.round((8 + heatK * 24 + wave * 5) * edgeFade));
      const fy = 183 - fh;
      // Внешний красный слой
      ctx.fillStyle = '#b82508';
      ctx.fillRect(fx, fy + 2, 4, fh - 2);
      ctx.fillRect(fx + 1 + (wave > 0.2 ? 1 : 0), fy, 2, 3);
      // Ярко-оранжевый слой
      const oh = Math.max(3, Math.round(fh * 0.72));
      ctx.fillStyle = '#f27816';
      ctx.fillRect(fx + 1, 183 - oh, 3, oh);
      // Золотисто-жёлтое ядро
      const yh = Math.max(2, Math.round(fh * 0.45));
      ctx.fillStyle = '#ffd659';
      ctx.fillRect(fx + 1, 183 - yh, 2, yh);
      // Бело-жёлтая сердцевина в центре
      if (i >= 2 && i <= 6 && heatK > 0.3) {
        const wh = Math.max(2, Math.round(fh * 0.24));
        ctx.fillStyle = '#fff5c2';
        ctx.fillRect(fx + 1, 183 - wh, 2, wh);
      }
    }
    // Пиксельные искры внутри топки
    if (Math.random() < heatK * 0.35) {
      state.sparks.push({ x: 98 + Math.random() * 38, y: 176, vx: (Math.random() - 0.5) * 14, vy: -18 - Math.random() * 24, life: 0.35 + Math.random() * 0.35 });
    }
  }
  for (let i = state.sparks.length - 1; i >= 0; i--) {
    const sp = state.sparks[i];
    sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
    if (sp.life <= 0 || sp.y < 147) { state.sparks.splice(i, 1); continue; }
    ctx.fillStyle = sp.life > 0.2 ? '#ffe885' : '#ff6b1a';
    ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 1, 1);
  }

  // Чугунная решётка дверцы (сквозь которую хорошо видно пламя)
  if (!state.stoveDoorOpen) {
    ctx.fillStyle = '#1d1f26';
    for (let gx = 99; gx <= 135; gx += 9) ctx.fillRect(gx, 146, 2, 42);
    ctx.strokeStyle = '#363b47'; ctx.lineWidth = 1;
    ctx.strokeRect(92.5, 146.5, 49, 41);
    ctx.fillStyle = '#7b8294'; ctx.fillRect(139, 164, 4, 7);
  } else {
    ctx.fillStyle = '#23262e'; ctx.fillRect(74, 146, 16, 42);
    ctx.fillStyle = '#14161a';
    for (let gx = 77; gx <= 87; gx += 4) ctx.fillRect(gx, 149, 2, 36);
  }
  // Зольник с решёткой поддувала и ручкой
  ctx.fillStyle = '#15171c'; ctx.fillRect(97, 192, 40, 12);
  ctx.fillStyle = '#292d38'; ctx.fillRect(98, 193, 38, 10);
  ctx.fillStyle = '#3a404f'; ctx.fillRect(98, 193, 38, 1);
  ctx.fillStyle = '#111317';
  for (let vx = 101; vx <= 109; vx += 3) ctx.fillRect(vx, 196, 2, 5);
  for (let vx = 125; vx <= 133; vx += 3) ctx.fillRect(vx, 196, 2, 5);
  ctx.fillStyle = '#5c6375'; ctx.fillRect(113, 197, 8, 2);
  ctx.fillStyle = '#8b94a8'; ctx.fillRect(113, 197, 8, 1);

  // Железная кочерга на крючке слева от буржуйки
  ctx.fillStyle = '#525866'; ctx.fillRect(74, 164, 4, 2);
  ctx.fillStyle = '#3d414a'; ctx.fillRect(75, 168, 2, 44);
  ctx.fillStyle = '#6b7280'; ctx.fillRect(73, 166, 6, 3);
  ctx.fillStyle = '#181a1f'; ctx.fillRect(75, 167, 2, 1);
  ctx.fillStyle = '#2d3038'; ctx.fillRect(73, 210, 6, 2); ctx.fillRect(73, 207, 2, 3);

  // Аккуратная поленница берёзовых дров справа от буржуйки (#d8d2c5 с тёмными штрихами #2b2722)
  [[157, 208], [169, 208], [162, 200], [168, 193]].forEach(([lx, ly], idx) => {
    ctx.fillStyle = '#d8d2c5'; ctx.fillRect(lx, ly, 12, 8);
    ctx.fillStyle = '#bfb7a6'; ctx.fillRect(lx, ly + 6, 12, 2);
    ctx.fillStyle = '#2b2722';
    ctx.fillRect(lx + 5, ly + 1, 3, 1);
    ctx.fillRect(lx + 8, ly + 4, 3, 1);
    ctx.fillRect(lx + 6, ly + 6, 2, 1);
    if (idx % 2 === 0) ctx.fillRect(lx + 10, ly + 2, 2, 1);
    // Срез полена с годичным кольцом
    ctx.fillStyle = '#cfa878'; ctx.fillRect(lx, ly + 1, 4, 6);
    ctx.fillStyle = '#9c7144'; ctx.fillRect(lx + 1, ly + 3, 2, 2);
  });

  // --- КУХОННЫЙ УГОЛОК НА ПРАВОМ СРЕДНЕМ ПЛАНЕ (x: 414..592, y: 118..225) ---
  // 1. Мини-холодильник (внизу слева в кухонной зоне)
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(412, 221, 86, 4);
  ctx.fillStyle = '#8c8575'; ctx.fillRect(414, 165, 82, 59);
  ctx.fillStyle = '#ded8c8'; ctx.fillRect(416, 167, 78, 55);
  ctx.fillStyle = '#f2ede0'; ctx.fillRect(416, 167, 78, 2); ctx.fillRect(416, 167, 2, 55);
  ctx.fillStyle = '#bab2a0'; ctx.fillRect(492, 167, 2, 55); ctx.fillRect(416, 220, 78, 2);
  // Тёмная резиновая уплотнительная резинка (gasket) по периметру и между камерами
  ctx.fillStyle = '#3d3a34';
  ctx.fillRect(415, 166, 80, 1); ctx.fillRect(415, 166, 1, 57);
  ctx.fillRect(494, 166, 1, 57); ctx.fillRect(416, 184, 78, 1);
  ctx.fillStyle = '#6e6a60'; ctx.fillRect(416, 185, 78, 1);
  if (!state.fridgeOpen) {
    // Матовая хромированная ручка с тенью
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(424, 191, 2, 16);
    ctx.fillStyle = '#858075'; ctx.fillRect(421, 190, 3, 16);
    ctx.fillStyle = '#e0dcd2'; ctx.fillRect(421, 190, 1, 16);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(421, 192, 1, 4);
    // Детальные магниты: мини-фото, записка со строчками, круглые магниты
    ctx.fillStyle = '#e8e6e1'; ctx.fillRect(450, 171, 9, 10);
    ctx.fillStyle = '#385469'; ctx.fillRect(451, 172, 7, 6);
    ctx.fillStyle = '#d9483b'; ctx.fillRect(454, 170, 2, 2);
    ctx.fillStyle = '#f0de84'; ctx.fillRect(465, 172, 10, 9);
    ctx.fillStyle = '#474c59'; ctx.fillRect(467, 175, 6, 1); ctx.fillRect(467, 177, 5, 1);
    ctx.fillStyle = '#3b82c4'; ctx.fillRect(469, 171, 2, 2);
    ctx.fillStyle = '#e8b838'; ctx.fillRect(481, 173, 4, 5);
    // Лёгкие потёртости внизу корпуса
    ctx.fillStyle = '#ada696';
    ctx.fillRect(422, 217, 5, 1); ctx.fillRect(435, 218, 3, 1); ctx.fillRect(472, 216, 6, 1);
  } else {
    // Открытый холодильник: тёплый золотистый свет и полка с едой
    ctx.fillStyle = '#fff1c2'; ctx.fillRect(420, 170, 68, 49);
    ctx.fillStyle = '#ffe18c'; ctx.fillRect(444, 170, 20, 4);
    ctx.fillStyle = '#9e9580'; ctx.fillRect(420, 196, 68, 2);
    ctx.fillStyle = '#e6f0f5'; ctx.fillRect(426, 180, 10, 16); // молоко
    ctx.fillStyle = '#5e8c4a'; ctx.fillRect(444, 184, 12, 12); // банка
    ctx.fillStyle = '#f2ead8'; ctx.fillRect(428, 202, 22, 12); // пельмени
    ctx.fillStyle = '#d9b578'; ctx.fillRect(458, 204, 18, 10); // бутерброд
    // Открытая дверца вбок
    ctx.fillStyle = '#cfc9b8'; ctx.fillRect(488, 167, 11, 56);
    ctx.fillStyle = '#858075'; ctx.fillRect(488, 167, 2, 56);
  }

  // 2. Микроволновка (сверху на мини-холодильнике, x: 416..494, y: 118..165)
  ctx.fillStyle = '#8c8573'; ctx.fillRect(416, 118, 78, 47);
  ctx.fillStyle = '#d6cfc0'; ctx.fillRect(418, 120, 74, 43);
  ctx.fillStyle = '#ebe6d8'; ctx.fillRect(418, 120, 74, 2);
  // Боковые вентиляционные прорези
  ctx.fillStyle = '#6e685a';
  for (let vy = 124; vy <= 140; vy += 3) ctx.fillRect(490, vy, 2, 1);
  // Дверца и тёмное стекло с внутренним поддоном и решёткой
  ctx.fillStyle = '#24221e'; ctx.fillRect(422, 124, 46, 34);
  const microLit = state.microOpen || state.microRunning;
  ctx.fillStyle = microLit ? '#ffba52' : '#14171a';
  ctx.fillRect(424, 126, 42, 30);
  // Внутренняя решётка вентиляции и тарелка поворотного стола
  ctx.fillStyle = microLit ? '#d48d3b' : '#1e2226';
  ctx.fillRect(427, 130, 12, 8);
  ctx.fillStyle = microLit ? '#e6d8bd' : '#262b30';
  ctx.fillRect(432, 152, 26, 2);
  if (state.microHasBowl || state.microRunning) {
    const mwob = state.microRunning ? Math.round(Math.sin(t * 8) * 3) : 0;
    ctx.fillStyle = '#f0e9d8'; ctx.fillRect(436 + mwob, 147, 18, 5);
    ctx.fillStyle = '#f2d080'; ctx.fillRect(439 + mwob, 143, 12, 5);
  }
  if (!state.microOpen) {
    ctx.fillStyle = 'rgba(20,16,12,0.35)';
    for (let my = 128; my < 154; my += 4) ctx.fillRect(424, my, 42, 1);
    ctx.fillStyle = 'rgba(210, 230, 245, 0.10)';
    ctx.fillRect(426, 128, 3, 24);
  }
  // Панель управления: 7-сегментный дисплей и углублённые кнопки с бликами
  ctx.fillStyle = '#071a0f'; ctx.fillRect(471, 124, 18, 9);
  ctx.fillStyle = '#22382a'; ctx.fillRect(471, 124, 18, 1);
  ctx.fillStyle = '#58f296';
  ctx.fillRect(473, 126, 3, 1); ctx.fillRect(475, 127, 1, 2); ctx.fillRect(473, 128, 3, 1); ctx.fillRect(473, 129, 1, 2); ctx.fillRect(473, 130, 3, 1);
  ctx.fillRect(477, 126, 3, 1); ctx.fillRect(479, 127, 1, 4); ctx.fillRect(477, 128, 3, 1); ctx.fillRect(477, 130, 3, 1);
  ctx.fillStyle = '#38a866'; ctx.fillRect(481, 127, 1, 1); ctx.fillRect(481, 129, 1, 1);
  ctx.fillStyle = '#58f296';
  ctx.fillRect(483, 126, 1, 5); ctx.fillRect(485, 126, 3, 5); ctx.fillStyle = '#071a0f'; ctx.fillRect(486, 127, 1, 3);
  for (let ky = 136; ky <= 144; ky += 4) {
    [472, 478, 484].forEach((kx, ki) => {
      const kw = ki === 2 ? 4 : 4;
      ctx.fillStyle = '#36322b'; ctx.fillRect(kx, ky, kw, 3);
      ctx.fillStyle = '#736d60'; ctx.fillRect(kx, ky, kw, 1);
    });
  }
  ctx.fillStyle = '#403c34'; ctx.fillRect(472, 151, 16, 7);
  ctx.fillStyle = '#787164'; ctx.fillRect(472, 151, 16, 1);

  // 3. Электроплита и духовка (справа от холодильника, x: 498..580)
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(496, 221, 86, 4);
  ctx.fillStyle = '#999487'; ctx.fillRect(498, 152, 82, 72);
  ctx.fillStyle = '#dedad0'; ctx.fillRect(500, 154, 78, 68);
  ctx.fillStyle = '#f2efe6'; ctx.fillRect(500, 154, 78, 2);
  // Чугунные конфорки / решётки сверху
  [506, 545].forEach((bx) => {
    ctx.fillStyle = '#202226'; ctx.fillRect(bx, 150, 24, 3);
    ctx.fillStyle = state.ovenOn ? '#c94318' : '#3a3d45';
    for (let gx = bx + 2; gx <= bx + 20; gx += 4) ctx.fillRect(gx, 150, 2, 2);
  });
  // 4 рифлёные поворотные ручки с метками
  for (let ki = 0; ki < 4; ki++) {
    const kx = 507 + ki * 16;
    ctx.fillStyle = '#6b665c'; ctx.fillRect(kx + 3, 158, 1, 1);
    ctx.fillStyle = '#1f2124'; ctx.fillRect(kx, 160, 7, 7);
    ctx.fillStyle = '#3d4047'; ctx.fillRect(kx + 1, 160, 5, 2);
    ctx.fillStyle = '#d4d0c5'; ctx.fillRect(kx + 3, 161, 1, 3);
  }
  ctx.fillStyle = state.ovenOn ? '#ff4422' : '#4a2620'; ctx.fillRect(571, 162, 4, 4);
  // Дверца духовки со стеклом, внутренней решёткой и тёплым свечением
  ctx.fillStyle = '#635f56'; ctx.fillRect(506, 173, 66, 4);
  ctx.fillStyle = '#9e998c'; ctx.fillRect(506, 173, 66, 1);
  ctx.fillStyle = '#1c1d21'; ctx.fillRect(508, 180, 62, 34);
  ctx.fillStyle = state.ovenOn ? '#b84b18' : '#121417'; ctx.fillRect(511, 183, 56, 28);
  ctx.fillStyle = state.ovenOn ? '#ffd080' : '#2c3038';
  ctx.fillRect(513, 196, 52, 1); // внутренняя решётка духовки
  if (state.ovenOn) {
    ctx.fillStyle = '#ffaa44'; ctx.fillRect(515, 204, 48, 5);
  } else {
    ctx.fillStyle = 'rgba(200, 225, 245, 0.08)';
    ctx.fillRect(514, 185, 6, 22);
  }
  // Клетчатое полотенце на ручке духовки со складками и тенью
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'; ctx.fillRect(553, 177, 15, 25);
  ctx.fillStyle = '#2b476b'; ctx.fillRect(551, 174, 15, 27);
  ctx.fillStyle = '#385c8a'; ctx.fillRect(553, 174, 4, 27); ctx.fillRect(560, 174, 4, 27);
  ctx.fillStyle = '#638ec4';
  ctx.fillRect(551, 180, 15, 2); ctx.fillRect(551, 190, 15, 2);
  ctx.fillRect(555, 174, 2, 27); ctx.fillRect(561, 174, 2, 27);
  ctx.fillStyle = '#e0d8c5';
  for (let tx = 551; tx <= 565; tx += 2) ctx.fillRect(tx, 201, 1, 2);
  // Синий эмалированный чайник (изогнутый носик, крышка с ручкой, дужка, блик)
  ctx.fillStyle = '#1f242b'; ctx.fillRect(513, 131, 10, 2); ctx.fillRect(512, 133, 2, 3); ctx.fillRect(522, 133, 2, 3);
  ctx.fillStyle = '#1f4266'; ctx.fillRect(510, 136, 17, 14);
  ctx.fillStyle = '#2d5c8c'; ctx.fillRect(511, 137, 15, 12);
  ctx.fillStyle = '#6fa6db'; ctx.fillRect(513, 138, 3, 10);
  ctx.fillStyle = '#b8daf5'; ctx.fillRect(513, 139, 1, 6);
  ctx.fillStyle = '#3b6fa3'; ctx.fillRect(514, 135, 9, 2);
  ctx.fillStyle = '#1a1d22'; ctx.fillRect(517, 134, 3, 1);
  ctx.fillStyle = '#2d5c8c'; ctx.fillRect(506, 140, 4, 4); ctx.fillRect(505, 139, 2, 2);
  // Пар из чайника при включённой плите
  if (state.ovenOn) {
    ctx.fillStyle = 'rgba(235, 245, 255, 0.48)';
    for (const p of steamKettle) {
      p.life += dt * 0.65;
      if (p.life > 1) { p.life = 0; p.x = 505 + Math.random() * 5; }
      ctx.fillRect(Math.round(p.x - p.life * 4 + Math.sin(t * 4 + p.life * 6) * 2), Math.round(138 - p.life * 20), 2, 2);
    }
  }
  // Стальная кастрюля на правой конфорке (ручки-ушки, крышка с ручкой, блик)
  ctx.fillStyle = '#4e5459'; ctx.fillRect(544, 141, 3, 3); ctx.fillRect(567, 141, 3, 3);
  ctx.fillStyle = '#6c737a'; ctx.fillRect(547, 139, 20, 11);
  ctx.fillStyle = '#a3abb5'; ctx.fillRect(549, 140, 4, 9);
  ctx.fillStyle = '#d0d7e0'; ctx.fillRect(550, 140, 1, 8);
  ctx.fillStyle = '#9aa2ab'; ctx.fillRect(546, 137, 22, 3);
  ctx.fillStyle = '#c4ccd6'; ctx.fillRect(547, 137, 20, 1);
  ctx.fillStyle = '#2b2e33'; ctx.fillRect(554, 135, 6, 2);

  // 4. Передний план: предметы на столе (высокая детализация, синхронизация с Close-Up)
  // --- 4.1. Журнал смен (x: 18..120, y: 250..332) ---
  drawContactShadow(18, 250, 102, 82);
  ctx.save();
  // Мягкая контактная тень под книгой и закладкой
  const jShadow = ctx.createRadialGradient(69, 331, 10, 69, 331, 58);
  jShadow.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
  jShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = jShadow;
  ctx.fillRect(12, 324, 114, 14);

  // Кожаная обложка с фаской и уголками
  const coverGrad = ctx.createLinearGradient(18, 250, 120, 332);
  coverGrad.addColorStop(0, '#4f2f23');
  coverGrad.addColorStop(0.5, '#3d241c');
  coverGrad.addColorStop(1, '#2b1812');
  ctx.fillStyle = coverGrad;
  ctx.fillRect(18, 250, 102, 82);
  ctx.strokeStyle = '#6b4232';
  ctx.lineWidth = 1;
  ctx.strokeRect(18.5, 250.5, 101, 81);
  // Потёртые кожаные уголки
  ctx.fillStyle = '#633c2d';
  ctx.fillRect(18, 250, 6, 6); ctx.fillRect(114, 250, 6, 6);
  ctx.fillRect(18, 326, 6, 6); ctx.fillRect(114, 326, 6, 6);
  // Прострочка вдоль корешка
  ctx.fillStyle = '#8a5d47';
  for (let sy = 254; sy <= 326; sy += 4) {
    ctx.fillRect(67, sy, 1, 2);
    ctx.fillRect(70, sy, 1, 2);
  }

  // Толщина блока страниц снизу и по бокам
  ctx.fillStyle = '#b0a284';
  ctx.fillRect(22, 326, 94, 3);
  ctx.fillStyle = '#94866a';
  ctx.fillRect(23, 328, 92, 2);

  // Состаренные пергаментные страницы
  const pageL = ctx.createLinearGradient(23, 255, 68, 255);
  pageL.addColorStop(0, '#dfd2b4');
  pageL.addColorStop(0.75, '#ebe0c6');
  pageL.addColorStop(1, '#c8ba9b');
  ctx.fillStyle = pageL;
  ctx.fillRect(23, 255, 45, 71);

  const pageR = ctx.createLinearGradient(70, 255, 115, 255);
  pageR.addColorStop(0, '#c2b394');
  pageR.addColorStop(0.22, '#ebe0c6');
  pageR.addColorStop(1, '#dcd0b2');
  ctx.fillStyle = pageR;
  ctx.fillRect(70, 255, 45, 71);

  // Изогнутая тень у центрального корешка
  const spineShadow = ctx.createLinearGradient(61, 255, 77, 255);
  spineShadow.addColorStop(0, 'rgba(20, 14, 10, 0)');
  spineShadow.addColorStop(0.45, 'rgba(20, 14, 10, 0.25)');
  spineShadow.addColorStop(0.5, 'rgba(20, 14, 10, 0.42)');
  spineShadow.addColorStop(0.55, 'rgba(20, 14, 10, 0.25)');
  spineShadow.addColorStop(1, 'rgba(20, 14, 10, 0)');
  ctx.fillStyle = spineShadow;
  ctx.fillRect(61, 255, 16, 71);

  // Красное поле и линовка страниц
  ctx.fillStyle = 'rgba(168, 66, 60, 0.35)';
  ctx.fillRect(30, 256, 1, 69);
  ctx.fillStyle = 'rgba(130, 152, 168, 0.55)';
  for (let ly = 264; ly <= 320; ly += 7) {
    ctx.fillRect(25, ly, 41, 1);
    ctx.fillRect(72, ly, 41, 1);
  }

  // Заголовок даты и рукописные почеркушки
  ctx.fillStyle = '#3b4a62';
  ctx.fillRect(74, 258, 18, 2);
  ctx.fillRect(95, 258, 12, 1);
  const inkLinesL = [
    [33, 261, 14], [49, 261, 10],
    [33, 268, 22], [57, 268, 6],
    [33, 275, 11], [46, 275, 16],
    [33, 282, 26],
    [33, 289, 17], [52, 289, 9],
    [33, 296, 20]
  ];
  ctx.fillStyle = '#2d3b52';
  for (const [ix, iy, iw] of inkLinesL) {
    ctx.fillRect(ix, iy, iw, 1);
    ctx.fillRect(ix + 2, iy + 1, Math.max(2, iw - 5), 1);
  }
  // Заметки на полях
  ctx.fillStyle = '#7c322b';
  ctx.fillRect(25, 295, 4, 1);
  ctx.fillRect(26, 297, 3, 1);

  const inkLinesR = [
    [74, 268, 28], [74, 275, 19], [95, 275, 14],
    [74, 282, 31], [74, 289, 15], [91, 289, 12],
    [74, 296, 24]
  ];
  ctx.fillStyle = '#2d3b52';
  for (const [ix, iy, iw] of inkLinesR) {
    ctx.fillRect(ix, iy, iw, 1);
  }

  // Динамические отметки прогресса
  ctx.fillStyle = '#246b3b';
  if (state.discoveredFreqs.size > 0) ctx.fillRect(26, 260, 3, 3);
  if (state.touristRescued) ctx.fillRect(26, 267, 3, 3);
  if (state.anomalyFound) ctx.fillRect(26, 274, 3, 3);

  // Штамп и подпись при state.shiftSigned
  if (state.shiftSigned) {
    ctx.strokeStyle = 'rgba(38, 74, 142, 0.85)';
    ctx.lineWidth = 1;
    ctx.strokeRect(79, 304, 26, 13);
    ctx.beginPath();
    ctx.arc(103, 312, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(38, 74, 142, 0.75)';
    ctx.fillRect(82, 307, 16, 1);
    ctx.fillRect(82, 310, 12, 1);
    ctx.fillRect(83, 313, 10, 1);
    // Росчерк подписи
    ctx.strokeStyle = '#1f2d47';
    ctx.beginPath();
    ctx.moveTo(76, 319); ctx.lineTo(83, 315); ctx.lineTo(89, 320); ctx.lineTo(98, 316);
    ctx.stroke();
  }

  // Атласная закладка с V-вырезом, свисающая ниже обложки
  const ribGrad = ctx.createLinearGradient(67, 255, 71, 255);
  ribGrad.addColorStop(0, '#821d18');
  ribGrad.addColorStop(0.5, '#c4352d');
  ribGrad.addColorStop(1, '#6e1612');
  ctx.fillStyle = ribGrad;
  ctx.beginPath();
  ctx.moveTo(67, 255);
  ctx.lineTo(71, 255);
  ctx.lineTo(71, 339);
  ctx.lineTo(69, 335);
  ctx.lineTo(67, 339);
  ctx.closePath();
  ctx.fill();

  // Карандаш справа от журнала (шестигранная грань, латунный ободок, ластик, грифель)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(112, 259, 5, 62);
  ctx.fillStyle = '#c48c2c'; ctx.fillRect(111, 258, 4, 54);
  ctx.fillStyle = '#e8b34d'; ctx.fillRect(112, 258, 2, 54);
  ctx.fillStyle = '#9fa6ad'; ctx.fillRect(111, 255, 4, 3); // металлический ободок
  ctx.fillStyle = '#c96f6b'; ctx.fillRect(111, 252, 4, 3); // ластик
  ctx.fillStyle = '#e8d4ac';
  ctx.beginPath();
  ctx.moveTo(111, 312); ctx.lineTo(115, 312); ctx.lineTo(113, 321);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#24201c'; ctx.fillRect(112, 319, 2, 3);
  ctx.restore();

  // --- 4.2. Топографическая карта сектора (x: 138..276, y: 244..334) ---
  drawContactShadow(138, 244, 138, 90);
  ctx.save();
  // Планшет
  const boardGrad = ctx.createLinearGradient(138, 244, 276, 334);
  boardGrad.addColorStop(0, '#593d28');
  boardGrad.addColorStop(1, '#3b2718');
  ctx.fillStyle = boardGrad;
  ctx.fillRect(138, 244, 138, 90);
  ctx.strokeStyle = '#6e4d34';
  ctx.lineWidth = 1;
  ctx.strokeRect(138.5, 244.5, 137, 89);

  // Бумажный лист карты
  const mapPaper = ctx.createLinearGradient(142, 248, 244, 330);
  mapPaper.addColorStop(0, '#e5d8b6');
  mapPaper.addColorStop(0.55, '#dcd0ac');
  mapPaper.addColorStop(1, '#cfc098');
  ctx.fillStyle = mapPaper;
  ctx.fillRect(142, 248, 102, 82);

  // Металлический зажим сверху
  ctx.fillStyle = '#474c52'; ctx.fillRect(183, 243, 20, 6);
  ctx.fillStyle = '#8b949e'; ctx.fillRect(184, 244, 18, 3);
  ctx.fillStyle = '#c8d0d8'; ctx.fillRect(186, 244, 14, 1);

  // Топографические контурные кольца (изогипсы)
  ctx.strokeStyle = 'rgba(130, 96, 56, 0.42)';
  ctx.lineWidth = 1;
  const contours = [
    [182, 266, 22, 12, -0.2], [182, 266, 14, 7, -0.2], [182, 266, 7, 3.5, -0.2],
    [216, 298, 20, 13, 0.3], [216, 298, 12, 7.5, 0.3],
    [164, 312, 16, 9, 0.1]
  ];
  for (const [cx, cy, rx, ry, rot] of contours) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Зоны тайги с мелким пунктиром (stippling)
  const forestZones = [
    [170, 253, 20, 14], [198, 273, 20, 14], [220, 293, 18, 14]
  ];
  for (const [fx, fy, fw, fh] of forestZones) {
    ctx.fillStyle = 'rgba(72, 104, 58, 0.32)';
    ctx.beginPath();
    ctx.ellipse(fx + fw / 2, fy + fh / 2, fw / 2, fh / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d5e31';
    for (let py = fy + 2; py < fy + fh - 1; py += 4) {
      for (let px = fx + ((py % 8 === 0) ? 2 : 4); px < fx + fw - 2; px += 4) {
        ctx.fillRect(px, py, 2, 2);
      }
    }
  }

  // Просека в Б-2 и заболоченный участок в Г-4
  ctx.fillStyle = 'rgba(196, 178, 134, 0.85)';
  ctx.fillRect(172, 276, 18, 4);
  ctx.fillStyle = 'rgba(82, 148, 142, 0.55)';
  ctx.fillRect(222, 312, 16, 11);
  ctx.fillStyle = '#3b7873';
  for (let bx = 224; bx <= 234; bx += 5) {
    ctx.fillRect(bx, 315, 3, 1);
    ctx.fillRect(bx + 1, 319, 3, 1);
  }

  // Извилистая река «р. Быстрая» со светлыми берегами
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#a8cedc';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(153, 250);
  ctx.bezierCurveTo(148, 266, 161, 278, 155, 294);
  ctx.bezierCurveTo(150, 306, 159, 316, 156, 328);
  ctx.stroke();
  ctx.strokeStyle = '#538aa6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(153, 250);
  ctx.bezierCurveTo(148, 266, 161, 278, 155, 294);
  ctx.bezierCurveTo(150, 306, 159, 316, 156, 328);
  ctx.stroke();

  // Сгибы бумаги (крест-накрест свет/тень)
  ctx.fillStyle = 'rgba(255, 250, 235, 0.35)';
  ctx.fillRect(193, 248, 1, 82);
  ctx.fillRect(142, 289, 102, 1);
  ctx.fillStyle = 'rgba(70, 52, 32, 0.22)';
  ctx.fillRect(194, 248, 1, 82);
  ctx.fillRect(142, 290, 102, 1);

  // Координатная сетка (1px пунктир)
  ctx.strokeStyle = 'rgba(74, 58, 38, 0.28)';
  ctx.lineWidth = 1;
  ctx.setLineDash([2, 2]);
  for (let gx = 148; gx <= 244; gx += 24) {
    ctx.beginPath(); ctx.moveTo(gx + 0.5, 250); ctx.lineTo(gx + 0.5, 328); ctx.stroke();
  }
  for (let gy = 254; gy <= 330; gy += 19) {
    ctx.beginPath(); ctx.moveTo(144, gy + 0.5); ctx.lineTo(242, gy + 0.5); ctx.stroke();
  }
  ctx.setLineDash([]);

  // Маркеры триангуляции ▲ и вышки №7 / №11
  const triPts = [[176, 265], [216, 296], [164, 310]];
  ctx.fillStyle = '#3b2e22';
  for (const [tx, ty] of triPts) {
    ctx.beginPath();
    ctx.moveTo(tx, ty - 3); ctx.lineTo(tx - 2.5, ty + 2); ctx.lineTo(tx + 2.5, ty + 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#2d5c8c'; ctx.fillRect(204, 258, 4, 4);
  ctx.fillStyle = '#b82e24'; ctx.fillRect(204, 296, 5, 5);

  // Красная тактическая булавка (state.pinnedCell)
  if (state.pinnedCell) {
    const [colCh, rowStr] = state.pinnedCell.split('-');
    const ci = MAP_COLS.indexOf(colCh);
    const ri = parseInt(rowStr, 10) - 1;
    if (ci >= 0 && ri >= 0) {
      const px = 148 + ci * 24 + 10;
      const py = 254 + ri * 19 + 8;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath(); ctx.ellipse(px + 3, py + 3, 3.5, 2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 1, py + 3); ctx.stroke();
      ctx.fillStyle = '#d92118';
      ctx.beginPath(); ctx.arc(px, py - 1, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff948f';
      ctx.fillRect(px - 1.5, py - 2.5, 1.5, 1.5);
    }
  }

  // Латунный компас справа (x: 248..270, y: 252..274)
  const compX = 259, compY = 263;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath(); ctx.arc(compX + 1, compY + 1, 10.5, 0, Math.PI * 2); ctx.fill();
  const brassGrad = ctx.createLinearGradient(compX - 10, compY - 10, compX + 10, compY + 10);
  brassGrad.addColorStop(0, '#e3bf66');
  brassGrad.addColorStop(0.5, '#b38936');
  brassGrad.addColorStop(1, '#70521c');
  ctx.fillStyle = brassGrad;
  ctx.beginPath(); ctx.arc(compX, compY, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2ecd8';
  ctx.beginPath(); ctx.arc(compX, compY, 7.5, 0, Math.PI * 2); ctx.fill();
  // Деления шкалы на компасе
  ctx.fillStyle = '#5c4d38';
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    ctx.fillRect(compX + Math.round(Math.cos(ang) * 6.2), compY + Math.round(Math.sin(ang) * 6.2), 1, 1);
  }
  // Стрелка компаса (красная/белая с латунным центром)
  ctx.fillStyle = '#c42b23';
  ctx.beginPath();
  ctx.moveTo(compX, compY - 6); ctx.lineTo(compX - 1.8, compY); ctx.lineTo(compX + 1.8, compY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#384b6b';
  ctx.beginPath();
  ctx.moveTo(compX, compY + 6); ctx.lineTo(compX - 1.8, compY); ctx.lineTo(compX + 1.8, compY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d4af52';
  ctx.fillRect(compX - 1, compY - 1, 2, 2);

  // Металлический циркуль-измеритель (ниже компаса)
  ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(259, 282); ctx.lineTo(253, 302);
  ctx.moveTo(259, 282); ctx.lineTo(265, 302);
  ctx.stroke();
  ctx.fillStyle = '#dce3ea';
  ctx.fillRect(252, 301, 1, 2); ctx.fillRect(265, 301, 1, 2);
  ctx.fillStyle = '#c9a452';
  ctx.beginPath(); ctx.arc(259, 281, 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0d68a'; ctx.fillRect(258, 280, 2, 2);

  // Кнопка «Передать» на планшете
  ctx.fillStyle = '#241e16'; ctx.fillRect(248, 309, 24, 18);
  ctx.fillStyle = state.pinnedCell ? '#c79c44' : '#5e4d38';
  ctx.fillRect(249, 310, 22, 16);
  ctx.fillStyle = state.pinnedCell ? '#f5d27a' : '#7a654a';
  ctx.fillRect(250, 311, 20, 2);
  ctx.restore();

  // --- 4.3. Приёмник «Тайга-М» (x: 294..476, y: 218..332) ---
  drawContactShadow(294, 218, 182, 114);
  ctx.save();
  // Деревянные/бакелитовые боковые щёчки с фактурой
  const woodL = ctx.createLinearGradient(294, 220, 300, 220);
  woodL.addColorStop(0, '#5e3b24'); woodL.addColorStop(0.5, '#4a2e1b'); woodL.addColorStop(1, '#331e11');
  ctx.fillStyle = woodL; ctx.fillRect(294, 220, 6, 110);
  ctx.fillStyle = woodL; ctx.fillRect(470, 220, 6, 110);
  ctx.fillStyle = '#734a2e';
  ctx.fillRect(295, 221, 1, 108); ctx.fillRect(474, 221, 1, 108);

  // Корпус и лицевая панель из крацованной тёмной стали
  ctx.fillStyle = '#14171a'; ctx.fillRect(300, 218, 170, 114);
  const steelGrad = ctx.createLinearGradient(303, 221, 303, 329);
  steelGrad.addColorStop(0, '#363c43');
  steelGrad.addColorStop(0.45, '#2b3036');
  steelGrad.addColorStop(1, '#202429');
  ctx.fillStyle = steelGrad;
  ctx.fillRect(303, 221, 164, 108);
  ctx.strokeStyle = '#4c545e';
  ctx.lineWidth = 1;
  ctx.strokeRect(303.5, 221.5, 163, 107);
  // 4 угловых винта со шлицами
  const screws = [[306, 224], [464, 224], [306, 326], [464, 326]];
  for (const [sx, sy] of screws) {
    ctx.fillStyle = '#181b1e'; ctx.fillRect(sx - 2, sy - 2, 4, 4);
    ctx.fillStyle = '#8b949e'; ctx.fillRect(sx - 1.5, sy - 1.5, 3, 3);
    ctx.fillStyle = '#25292e'; ctx.fillRect(sx - 1, sy, 3, 1);
  }

  // Окно шкалы частот (утопленная рамка, блик стекла, шкала МГц, красная стрелка)
  ctx.fillStyle = '#0c0e10'; ctx.fillRect(308, 225, 126, 22);
  ctx.fillStyle = state.radioPower ? '#123821' : '#0d1410';
  ctx.fillRect(310, 227, 122, 18);
  const freqNorm = (state.freq - 88.0) / 20.0;
  ctx.fillStyle = state.radioPower ? '#5cf29c' : '#2d4736';
  for (let sx = 314; sx <= 426; sx += 4) {
    const major = (sx - 314) % 16 === 0;
    ctx.fillRect(sx, major ? 230 : 235, 1, major ? 9 : 4);
  }
  // Тень и корпус красной стрелки настройки
  const needleX = 313 + Math.round(freqNorm * 114);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'; ctx.fillRect(needleX + 1, 227, 2, 18);
  ctx.fillStyle = '#ff4b3a'; ctx.fillRect(needleX, 227, 2, 18);
  ctx.fillStyle = '#ffa89e'; ctx.fillRect(needleX, 227, 1, 18);
  // Блик на стекле шкалы
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fillRect(311, 228, 120, 2);

  // Зелёный «магический глазок» 6Е5С
  ctx.fillStyle = '#0e1012';
  ctx.beginPath(); ctx.arc(451, 235, 9.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4e565e'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = state.radioPower ? (sig.quality > 0.7 ? '#75ffb0' : '#3de07e') : '#1c2120';
  ctx.beginPath(); ctx.arc(451, 235, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12291a';
  ctx.beginPath(); ctx.arc(451, 235, 2.5, 0, Math.PI * 2); ctx.fill();

  // Решётка динамика (жалюзи с тенью, фаской и лёгким налётом пыли)
  ctx.fillStyle = '#111417'; ctx.fillRect(309, 252, 48, 32);
  ctx.strokeStyle = '#3a4148'; ctx.strokeRect(309.5, 252.5, 47, 31);
  for (let gy = 255; gy <= 280; gy += 4) {
    ctx.fillStyle = '#090b0c'; ctx.fillRect(312, gy + 1, 42, 2);
    ctx.fillStyle = '#2d333a'; ctx.fillRect(312, gy, 42, 1.5);
    ctx.fillStyle = '#3f4750'; ctx.fillRect(312, gy, 42, 0.5);
  }

  // Два аналоговых стрелочных VU-метра
  const vuVal = state.radioPower ? (sig.quality * 0.8 + (Math.sin(t * 14) * 0.12 + Math.cos(t * 23) * 0.08) * (0.25 + sig.quality)) : 0;
  for (let v = 0; v < 2; v++) {
    const vx = 364 + v * 40;
    ctx.fillStyle = '#101214'; ctx.fillRect(vx, 252, 36, 26);
    ctx.strokeStyle = '#4a525a'; ctx.strokeRect(vx + 0.5, 252.5, 35, 25);
    if (state.radioPower) {
      const vuGrad = ctx.createRadialGradient(vx + 18, 274, 2, vx + 18, 266, 20);
      vuGrad.addColorStop(0, '#fff2b0');
      vuGrad.addColorStop(1, '#d9bf62');
      ctx.fillStyle = vuGrad;
    } else {
      ctx.fillStyle = '#3a382e';
    }
    ctx.fillRect(vx + 2, 254, 32, 22);
    // Дуга шкалы и красная зона справа
    ctx.strokeStyle = state.radioPower ? '#3b3322' : '#575345';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(vx + 18, 275, 13, -Math.PI * 0.78, -Math.PI * 0.34); ctx.stroke();
    ctx.strokeStyle = state.radioPower ? '#c42b23' : '#5e2c29';
    ctx.beginPath(); ctx.arc(vx + 18, 275, 13, -Math.PI * 0.34, -Math.PI * 0.22); ctx.stroke();
    // Стрелка прибора
    const ang = -0.85 + Math.max(0, Math.min(1, vuVal + v * 0.08)) * 1.7;
    ctx.strokeStyle = '#1f1a10';
    ctx.beginPath();
    ctx.moveTo(vx + 18, 275);
    ctx.lineTo(vx + 18 + Math.round(Math.sin(ang) * 14), 275 - Math.round(Math.cos(ang) * 14));
    ctx.stroke();
    ctx.fillStyle = '#1a1c1f'; ctx.fillRect(vx + 16, 273, 4, 3);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)'; ctx.fillRect(vx + 3, 255, 30, 2);
  }

  // Индикаторная лампа питания (красный рубин)
  ctx.fillStyle = '#14171a';
  ctx.beginPath(); ctx.arc(453.5, 263, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.radioPower ? '#ff382b' : '#4a1815';
  ctx.beginPath(); ctx.arc(453.5, 263, 3, 0, Math.PI * 2); ctx.fill();
  if (state.radioPower) {
    ctx.fillStyle = '#ffb8b3'; ctx.fillRect(452, 261, 1.5, 1.5);
  }

  // Металлические тумблеры с шестигранными гайками
  const miniToggles = [state.radioPower, state.radioFine, state.radioSquelch];
  for (let ti = 0; ti < 3; ti++) {
    const tx = 313 + ti * 16;
    ctx.fillStyle = '#7b838c'; ctx.fillRect(tx, 298, 8, 8); // шестигранная гайка
    ctx.fillStyle = '#141618'; ctx.fillRect(tx + 2, 294, 4, 16);
    ctx.fillStyle = '#dce3ea'; ctx.fillRect(tx + 2, miniToggles[ti] ? 293 : 304, 4, 7);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(tx + 3, miniToggles[ti] ? 293 : 304, 1, 6);
  }

  // Кнопка ПЕРЕДАЧА
  ctx.fillStyle = '#141618'; ctx.fillRect(363, 294, 18, 18);
  ctx.fillStyle = '#b82820'; ctx.fillRect(365, 296, 14, 14);
  ctx.fillStyle = '#e05048'; ctx.fillRect(366, 297, 12, 2);

  // Ребристые поворотные ручки ГРОМКОСТЬ и НАСТРОЙКА
  const drawKnob = (kx, ky, kr, angle) => {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath(); ctx.arc(kx + 1.5, ky + 2, kr, 0, Math.PI * 2); ctx.fill();
    const kGrad = ctx.createRadialGradient(kx - kr * 0.3, ky - kr * 0.3, 1, kx, ky, kr);
    kGrad.addColorStop(0, '#4f565e'); kGrad.addColorStop(0.7, '#2d3238'); kGrad.addColorStop(1, '#191c20');
    ctx.fillStyle = kGrad;
    ctx.beginPath(); ctx.arc(kx, ky, kr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6c7580'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(kx, ky, kr - 1, -Math.PI * 0.85, -Math.PI * 0.15); ctx.stroke();
    ctx.fillStyle = '#8b949e';
    ctx.beginPath(); ctx.arc(kx, ky, kr * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(kx + Math.cos(angle) * (kr * 0.4), ky + Math.sin(angle) * (kr * 0.4));
    ctx.lineTo(kx + Math.cos(angle) * (kr - 1.5), ky + Math.sin(angle) * (kr - 1.5));
    ctx.stroke();
  };
  drawKnob(399, 303, 9, -Math.PI * 0.7);
  const ka = freqNorm * Math.PI * 6;
  drawKnob(438, 302, 15, ka);
  ctx.restore();

  // --- 4.4. Чай в подстаканнике + тарелка пельменей ---
  drawContactShadow(508, 248, 44, 78);
  ctx.save();
  // Деревянная подставка под стакан
  ctx.fillStyle = '#291a10'; ctx.fillRect(504, 319, 52, 7);
  ctx.fillStyle = '#472e1d'; ctx.fillRect(505, 318, 50, 5);
  ctx.fillStyle = '#61412b'; ctx.fillRect(507, 318, 46, 2);

  // Гранёный стакан и янтарный чай
  ctx.fillStyle = 'rgba(185, 215, 225, 0.30)'; ctx.fillRect(514, 256, 32, 60);
  if (state.teaLevel > 2) {
    const th = Math.round((state.teaLevel / 100) * 44);
    const teaGrad = ctx.createLinearGradient(516, 314 - th, 516, 314);
    teaGrad.addColorStop(0, '#cc7226');
    teaGrad.addColorStop(0.4, '#9e4c16');
    teaGrad.addColorStop(1, '#5e2809');
    ctx.fillStyle = teaGrad;
    ctx.fillRect(516, 314 - th, 28, th);
    ctx.fillStyle = '#e89541';
    ctx.fillRect(516, 314 - th, 28, 2);
  }
  // Грани стакана и верхний ободок
  ctx.fillStyle = 'rgba(235, 248, 255, 0.35)';
  ctx.fillRect(516, 258, 2, 30);
  ctx.fillRect(524, 258, 1, 30);
  ctx.fillRect(541, 258, 2, 30);
  ctx.strokeStyle = 'rgba(225, 245, 255, 0.65)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(530, 257, 16, 3, 0, 0, Math.PI * 2); ctx.stroke();

  // Серебряная чайная ложка под углом
  ctx.strokeStyle = '#c4cdd4'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(539, 241); ctx.lineTo(529, 284); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(539, 241); ctx.lineTo(534, 260); ctx.stroke();

  // Советский никелированный подстаканник с прорезными окнами
  const podGrad = ctx.createLinearGradient(512, 286, 548, 286);
  podGrad.addColorStop(0, '#62686e');
  podGrad.addColorStop(0.28, '#bfc7ce');
  podGrad.addColorStop(0.65, '#899199');
  podGrad.addColorStop(1, '#585e63');
  ctx.fillStyle = podGrad;
  ctx.fillRect(512, 286, 36, 32);
  // Ободки сверху и снизу
  ctx.fillStyle = '#d4dce3';
  ctx.fillRect(511, 286, 38, 3);
  ctx.fillRect(511, 315, 38, 3);
  // Ажурные прорези (вид на тёмный стакан внутри)
  ctx.fillStyle = '#3b2416';
  for (let gx = 516; gx <= 540; gx += 7) {
    ctx.fillRect(gx, 293, 4, 18);
    ctx.fillRect(gx + 1, 291, 2, 2);
  }
  // Изогнутая ручка подстаканника
  ctx.strokeStyle = '#9aa2a8'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(548, 290);
  ctx.bezierCurveTo(558, 289, 558, 312, 548, 312);
  ctx.stroke();
  ctx.strokeStyle = '#d0d8de'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(549, 290);
  ctx.bezierCurveTo(556, 290, 556, 300, 554, 306);
  ctx.stroke();
  ctx.restore();

  if (state.teaLevel > 10 && state.heat > 25) {
    ctx.fillStyle = 'rgba(235, 245, 255, 0.38)';
    for (const p of steamTea) {
      p.life += dt * 0.45;
      if (p.life > 1) { p.life = 0; p.x = 518 + Math.random() * 18; }
      ctx.fillRect(Math.round(p.x + Math.sin(t * 2.5 + p.life * 6) * 3), Math.round(254 - p.life * 24), 2, 2);
    }
  }

  // Армейский термос рядом со стаканом (трофей Ночи 2)
  if (campaignSave.trophies.includes('thermos')) {
    drawContactShadow(546, 276, 24, 46);
    ctx.save();
    // Корпус термоса (оливково-стальной)
    const thGrad = ctx.createLinearGradient(548, 278, 568, 278);
    thGrad.addColorStop(0, '#3e4a38');
    thGrad.addColorStop(0.35, '#68785c');
    thGrad.addColorStop(0.75, '#4b5942');
    thGrad.addColorStop(1, '#2b3326');
    ctx.fillStyle = thGrad;
    ctx.fillRect(548, 278, 20, 42);
    // Стальная крышка-кружка сверху и нижний ободок
    ctx.fillStyle = '#9aa3ad';
    ctx.fillRect(549, 270, 18, 8);
    ctx.fillStyle = '#cfd6de';
    ctx.fillRect(551, 271, 6, 6);
    ctx.fillStyle = '#737b85';
    ctx.fillRect(548, 277, 20, 2);
    ctx.fillRect(548, 318, 20, 3);
    // Боковая ручка-ремешок
    ctx.fillStyle = '#241c14';
    ctx.fillRect(568, 286, 3, 22);
    ctx.fillRect(567, 286, 2, 2);
    ctx.fillRect(567, 306, 2, 2);
    ctx.restore();
  }

  if (state.plateReady) {
    drawContactShadow(484, 318, 34, 14);
    ctx.save();
    // Керамическая тарелка с бликом ободка
    ctx.fillStyle = '#d8d0c0';
    ctx.beginPath(); ctx.ellipse(501, 323, 17, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5f0e4';
    ctx.beginPath(); ctx.ellipse(501, 322, 16, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ded6c5';
    ctx.beginPath(); ctx.ellipse(501, 322.5, 11, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    // Пельмени с масляным блеском и чёрным перцем
    const dumpls = [[494, 320], [501, 318.5], [508, 320.5], [498, 322.5], [505, 322.5]];
    for (const [dx, dy] of dumpls) {
      ctx.fillStyle = '#d4b36a';
      ctx.beginPath(); ctx.ellipse(dx, dy + 0.8, 3.8, 2.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5dc9c';
      ctx.beginPath(); ctx.ellipse(dx, dy, 3.5, 2.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff5cf'; ctx.fillRect(dx - 1, dy - 1, 2, 1);
      ctx.fillStyle = '#2b241d'; ctx.fillRect(dx + 1, dy, 1, 1);
    }
    ctx.restore();
  }

  // --- 4.5. Жёлтый промышленный фонарь «031» или коробок спичек «Спички» ---
  if (state.touristRescued) {
    drawContactShadow(576, 266, 54, 64);
    ctx.save();
    // Ручка фонаря
    ctx.fillStyle = '#9e7219';
    ctx.fillRect(586, 266, 34, 6);
    ctx.fillRect(586, 266, 6, 18);
    ctx.fillRect(614, 266, 6, 18);
    ctx.fillStyle = '#c49228'; ctx.fillRect(588, 267, 30, 2);
    // Ребристый жёлтый корпус
    const flGrad = ctx.createLinearGradient(582, 282, 582, 326);
    flGrad.addColorStop(0, '#f2ca52');
    flGrad.addColorStop(0.25, '#e0b336');
    flGrad.addColorStop(1, '#ad8218');
    ctx.fillStyle = flGrad;
    ctx.fillRect(582, 282, 44, 44);
    ctx.fillStyle = '#c29521';
    for (let ry = 286; ry <= 320; ry += 4) ctx.fillRect(584, ry, 40, 1);
    // Чёрный резиновый переключатель и обод линзы
    ctx.fillStyle = '#1b1d1f'; ctx.fillRect(597, 279, 10, 4);
    ctx.fillStyle = '#212224'; ctx.fillRect(576, 284, 6, 40);
    // Стеклянный отражатель
    ctx.fillStyle = state.flashlightOn ? '#fff9cc' : '#858272';
    ctx.fillRect(573, 288, 3, 32);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.fillRect(573, 290, 2, 10);
    ctx.fillStyle = '#241e12'; ctx.font = 'bold 9px monospace'; ctx.fillText('031', 594, 310);
    ctx.restore();
  } else {
    drawContactShadow(588, 306, 30, 18);
    ctx.save();
    // Выдвинутый деревянный лоток коробка
    ctx.fillStyle = '#d4b47a'; ctx.fillRect(586, 309, 6, 12);
    ctx.fillStyle = '#b08e56'; ctx.fillRect(586, 318, 6, 3);
    // Внешний картонный чехол с этикеткой и тёмным чиркашом
    ctx.fillStyle = '#c4a46c'; ctx.fillRect(590, 307, 26, 13);
    ctx.fillStyle = '#472522'; ctx.fillRect(590, 320, 26, 4); // чиркаш
    ctx.fillStyle = '#a8322d'; ctx.fillRect(593, 309, 20, 9); // красная этикетка
    ctx.fillStyle = '#e8b954'; ctx.fillRect(596, 311, 14, 5); // охра
    ctx.fillStyle = '#6e211d'; ctx.fillRect(598, 313, 10, 1);
    // Пара спичек рядом
    ctx.fillStyle = '#e3c78d'; ctx.fillRect(581, 325, 13, 1.5);
    ctx.fillStyle = '#6e221d'; ctx.fillRect(579, 324.5, 3, 2.5);
    ctx.fillStyle = '#e3c78d'; ctx.fillRect(596, 327, 12, 1.5);
    ctx.fillStyle = '#6e221d'; ctx.fillRect(607, 326.5, 3, 2.5);
    ctx.restore();
  }

  // 5. Мягкое многослойное освещение (без треугольных лучей)
  lctx.globalCompositeOperation = 'source-over';
  lctx.fillStyle = '#20283d';
  lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'lighter';

  if (state.lampMode > 0) {
    const k = state.lampMode === 2 ? 1.0 : 0.48;
    addEllipticalLight(lctx, 320 + lampSway, 155, 385, 250, [
      [0, `rgba(255, 212, 142, ${(0.9 * k).toFixed(2)})`],
      [0.45, `rgba(232, 165, 86, ${(0.56 * k).toFixed(2)})`],
      [0.82, `rgba(160, 100, 48, ${(0.22 * k).toFixed(2)})`],
      [1, 'rgba(0,0,0,0)']
    ]);
    // Мягкое освещение правой кухонной зоны, двери и чая
    addEllipticalLight(lctx, 515 + lampSway, 185, 210, 175, [
      [0, `rgba(255, 208, 138, ${(0.64 * k).toFixed(2)})`],
      [0.55, `rgba(228, 158, 82, ${(0.32 * k).toFixed(2)})`],
      [1, 'rgba(0,0,0,0)']
    ]);
    addRadialLight(lctx, 320 + lampSway, 44, 6, 165, [
      [0, `rgba(255, 232, 178, ${(0.85 * k).toFixed(2)})`],
      [0.5, `rgba(240, 178, 96, ${(0.35 * k).toFixed(2)})`],
      [1, 'rgba(0,0,0,0)']
    ]);
  }

  if (heatK > 0.05) {
    const r = (135 + heatK * 95 + flicker * 7) * (state.stoveDoorOpen ? 1.25 : 1.0);
    addEllipticalLight(lctx, 117, 182, r * 1.15, r * 0.85, [
      [0, `rgba(255, 178, 86, ${(0.98 * heatK).toFixed(2)})`],
      [0.38, `rgba(235, 114, 36, ${(0.62 * heatK).toFixed(2)})`],
      [0.72, `rgba(175, 68, 18, ${(0.24 * heatK).toFixed(2)})`],
      [1, 'rgba(0,0,0,0)']
    ]);
  }

  if (state.fridgeOpen) {
    addEllipticalLight(lctx, 430, 206, 135, 68, [
      [0, 'rgba(255, 234, 168, 0.95)'],
      [0.45, 'rgba(255, 198, 102, 0.58)'],
      [1, 'rgba(0,0,0,0)']
    ]);
  }

  if (state.microOpen || state.microRunning) {
    addRadialLight(lctx, 445, 141, 4, 92, [
      [0, 'rgba(255, 192, 92, 0.9)'],
      [0.5, 'rgba(235, 140, 48, 0.42)'],
      [1, 'rgba(0,0,0,0)']
    ]);
  }

  // Свеча на подоконнике — тёплое локальное свечение
  addRadialLight(lctx, 381, 155, 2, 34 + flicker * 3, [
    [0, 'rgba(255, 205, 110, 0.78)'],
    [0.5, 'rgba(235, 145, 55, 0.28)'],
    [1, 'rgba(0,0,0,0)']
  ]);

  // Тёплый отблеск на полу под печкой и лампой
  if (heatK > 0.05) {
    addEllipticalLight(lctx, 118, 218, 72, 14, [
      [0, `rgba(255, 150, 62, ${(0.34 * heatK).toFixed(2)})`],
      [1, 'rgba(0,0,0,0)']
    ]);
  }

  if (state.ovenOn) {
    addEllipticalLight(lctx, 539, 206, 104, 72, [
      [0, 'rgba(255, 130, 48, 0.94)'],
      [0.5, 'rgba(210, 68, 22, 0.48)'],
      [1, 'rgba(0,0,0,0)']
    ]);
  }

  if (state.radioPower) {
    addRadialLight(lctx, 350, 273, 4, 58, [[0, 'rgba(242, 224, 133, 0.78)'], [1, 'rgba(0,0,0,0)']]);
    addRadialLight(lctx, 385, 233, 4, 54, [[0, 'rgba(88, 242, 150, 0.6)'], [1, 'rgba(0,0,0,0)']]);
    addRadialLight(lctx, 454, 267, 2, 46, [[0, 'rgba(255, 56, 43, 0.85)'], [1, 'rgba(0,0,0,0)']]);
  }

  if (state.touristRescued && state.flashlightOn) {
    addEllipticalLight(lctx, 495, 305, 115, 42, [
      [0, 'rgba(255, 245, 195, 0.9)'],
      [0.6, 'rgba(255, 220, 130, 0.4)'],
      [1, 'rgba(0,0,0,0)']
    ]);
  }

  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.drawImage(lightCanvas, 0, 0);
  ctx.restore();

  // Screen bloom + dust
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  if (state.lampMode > 0) {
    const k = state.lampMode === 2 ? 0.14 : 0.07;
    addRadialLight(ctx, 320 + lampSway, 34, 4, 135, [[0, `rgba(255, 228, 165, ${(k * 1.8).toFixed(2)})`], [1, 'rgba(0,0,0,0)']]);
    ctx.fillStyle = state.lampMode === 2 ? 'rgba(255, 230, 175, 0.42)' : 'rgba(255, 220, 155, 0.22)';
    for (const m of dustMotes) {
      m.x += (m.vx + Math.sin(t + m.phase) * 2) * dt;
      m.y += m.vy * dt;
      if (m.y > 215) { m.y = 40; m.x = 240 + Math.random() * 160; }
      ctx.fillRect(Math.round(m.x), Math.round(m.y), 1, 1);
    }
  }
  if (heatK > 0.05) {
    addRadialLight(ctx, 117, 174, 4, 88 + heatK * 42, [[0, `rgba(255, 152, 58, ${(0.32 * heatK).toFixed(2)})`], [1, 'rgba(0,0,0,0)']]);
  }
  if (state.radioPower) {
    addRadialLight(ctx, 454, 267, 1, 30, [[0, 'rgba(255, 56, 43, 0.34)'], [1, 'rgba(0,0,0,0)']]);
  }
  ctx.restore();

  if (!state.closeup && state.hoveredHotspot) {
    drawHotspotHighlight(ctx, state.hoveredHotspot, t);
  }
}

const balconySnow = Array.from({ length: 135 }, () => {
  const layer = Math.random();
  return {
    x: Math.random() * W,
    y: Math.random() * H,
    speed: layer > 0.78 ? 62 + Math.random() * 38 : (layer > 0.4 ? 32 + Math.random() * 20 : 16 + Math.random() * 14),
    drift: layer > 0.78 ? -58 - Math.random() * 34 : (layer > 0.4 ? -28 - Math.random() * 18 : -14 - Math.random() * 10),
    size: layer > 0.82 ? 2 : 1,
    alpha: layer > 0.78 ? 0.86 : (layer > 0.4 ? 0.56 : 0.34)
  };
});

