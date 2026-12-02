// ---------- 4. ЗАПЕЧЁННАЯ АРХИТЕКТУРА КАБИНЫ (640x360) ----------
const roomLayer = document.createElement('canvas');
roomLayer.width = W;
roomLayer.height = H;
const rctx = roomLayer.getContext('2d');
rctx.imageSmoothingEnabled = false;

const WINDOWS = [
  { x: 66,  y: 28, w: 116, h: 136 },
  { x: 194, y: 28, w: 120, h: 136 },
  { x: 326, y: 28, w: 120, h: 136 },
  { x: 458, y: 28, w: 116, h: 136 }
];

function bakeCleanRoom() {
  let seed = 11041986;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));

  // Стены: вертикальные деревянные доски с зернистостью, сучками и гвоздями
  const plankTones = ['#4a5943', '#43513c', '#4e5e47', '#3f4c38'];
  const plankW = 16;
  for (let i = 0; i < W / plankW; i++) {
    const x = i * plankW;
    rctx.fillStyle = plankTones[i % plankTones.length];
    rctx.fillRect(x, 12, plankW, 166);
    rctx.fillStyle = '#232b20';
    rctx.fillRect(x, 12, 1, 166);
    rctx.fillStyle = '#5a6b52';
    rctx.fillRect(x + 1, 12, 1, 166);

    // Многотональные волокна древесины (seeded)
    for (let g = 0; g < 6; g++) {
      const gx = x + randInt(2, 14);
      const gy = randInt(16, 130);
      const gh = randInt(14, 46);
      rctx.fillStyle = g % 2 === 0 ? 'rgba(24, 32, 21, 0.28)' : 'rgba(104, 122, 95, 0.16)';
      rctx.fillRect(gx, gy, 1, Math.min(gh, 173 - gy));
    }

    // Сучки
    if (rand() < 0.45) {
      const kx = x + randInt(4, 11);
      const ky = randInt(28, 152);
      rctx.fillStyle = 'rgba(20, 26, 18, 0.44)';
      rctx.fillRect(kx, ky, 3, 4);
      rctx.fillStyle = 'rgba(84, 98, 76, 0.35)';
      rctx.fillRect(kx + 1, ky + 1, 1, 2);
    }

    // Гвозди сверху и снизу досок
    const nx = x + 7 + (i % 2);
    rctx.fillStyle = '#1b2019';
    rctx.fillRect(nx, 16, 2, 2);
    rctx.fillRect(nx, 170, 2, 2);
    rctx.fillStyle = 'rgba(130, 145, 124, 0.35)';
    rctx.fillRect(nx, 16, 1, 1);
    rctx.fillRect(nx, 170, 1, 1);
  }

  // Ambient Occlusion у плинтуса (y: 168..171) и вокруг оконных рам
  rctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  rctx.fillRect(0, 168, 584, 3);
  for (const win of WINDOWS) {
    rctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    rctx.fillRect(win.x - 6, win.y - 6, win.w + 12, win.h + 12);
    rctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    rctx.fillRect(win.x - 8, win.y - 8, win.w + 16, win.h + 16);
  }

  // Плинтус вдоль стен (y: 171..175)
  rctx.fillStyle = '#3b2b1e'; rctx.fillRect(0, 171, 584, 4);
  rctx.fillStyle = '#573f2c'; rctx.fillRect(0, 171, 584, 1);
  rctx.fillStyle = '#211710'; rctx.fillRect(0, 174, 584, 1);

  // Потолочная балка и мягкий AO у потолка (y: 12..18)
  rctx.fillStyle = '#2c2017';
  rctx.fillRect(0, 0, W, 12);
  rctx.fillStyle = '#3f2e21';
  rctx.fillRect(0, 9, W, 2);
  rctx.fillStyle = '#17100b';
  rctx.fillRect(0, 11, W, 2);
  rctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  rctx.fillRect(0, 13, W, 2);
  rctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  rctx.fillRect(0, 15, W, 2);
  rctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
  rctx.fillRect(0, 17, W, 1);

  for (const win of WINDOWS) rctx.clearRect(win.x, win.y, win.w, win.h);

  for (const win of WINDOWS) {
    rctx.fillStyle = '#6e5742';
    rctx.fillRect(win.x - 4, win.y - 4, win.w + 8, 5);
    rctx.fillRect(win.x - 4, win.y + win.h - 1, win.w + 8, 5);
    rctx.fillRect(win.x - 4, win.y - 4, 5, win.h + 8);
    rctx.fillRect(win.x + win.w - 1, win.y - 4, 5, win.h + 8);
    rctx.fillStyle = '#8c7258';
    rctx.fillRect(win.x - 4, win.y - 4, win.w + 8, 1);
    rctx.fillRect(win.x - 4, win.y - 4, 1, win.h + 8);
    rctx.fillStyle = '#2b2016';
    rctx.fillRect(win.x, win.y, win.w, 2);
    rctx.fillRect(win.x, win.y, 2, win.h);

    for (let c = 1; c < 3; c++) {
      const mx = Math.round(win.x + (win.w / 3) * c);
      rctx.fillStyle = '#5c4836'; rctx.fillRect(mx - 1, win.y, 3, win.h);
      rctx.fillStyle = '#7d644d'; rctx.fillRect(mx - 1, win.y, 1, win.h);
    }
    for (let r = 1; r < 4; r++) {
      const my = Math.round(win.y + (win.h / 4) * r);
      rctx.fillStyle = '#5c4836'; rctx.fillRect(win.x, my - 1, win.w, 3);
      rctx.fillStyle = '#7d644d'; rctx.fillRect(win.x, my - 1, win.w, 1);
    }
    rctx.fillStyle = '#8f9699';
    rctx.fillRect(win.x + Math.round(win.w / 3) - 2, win.y + 62, 4, 6);
  }

  // Подоконник и тень под ним
  rctx.fillStyle = 'rgba(0, 0, 0, 0.34)'; rctx.fillRect(58, 174, 524, 4);
  rctx.fillStyle = '#66503b'; rctx.fillRect(58, 166, 524, 6);
  rctx.fillStyle = '#876c52'; rctx.fillRect(58, 166, 524, 2);
  rctx.fillStyle = '#291f16'; rctx.fillRect(58, 172, 524, 3);

  // Мелочи на подоконниках: бинокль (x: 214), стакан с карандашами (x: 350), свечка (x: 379)
  // Бинокль с латунными ободками линз и ремешком
  rctx.fillStyle = 'rgba(0, 0, 0, 0.28)'; rctx.fillRect(212, 165, 24, 2);
  rctx.fillStyle = '#3b281c'; rctx.fillRect(210, 163, 4, 3); rctx.fillRect(233, 163, 4, 3); rctx.fillRect(212, 165, 23, 1);
  rctx.fillStyle = '#202429'; rctx.fillRect(214, 158, 8, 8); rctx.fillRect(225, 158, 8, 8); rctx.fillRect(221, 160, 5, 4);
  rctx.fillStyle = '#383f47'; rctx.fillRect(215, 158, 6, 1); rctx.fillRect(226, 158, 6, 1);
  rctx.fillStyle = '#c9a452'; rctx.fillRect(215, 159, 6, 6); rctx.fillRect(226, 159, 6, 6);
  rctx.fillStyle = '#e3c373'; rctx.fillRect(215, 159, 6, 1); rctx.fillRect(226, 159, 6, 1);
  rctx.fillStyle = '#2c4f66'; rctx.fillRect(216, 160, 4, 4); rctx.fillRect(227, 160, 4, 4);
  rctx.fillStyle = '#6fb0d6'; rctx.fillRect(216, 160, 2, 2); rctx.fillRect(227, 160, 2, 2);
  rctx.fillStyle = '#9aa2ab'; rctx.fillRect(222, 159, 3, 2);

  // Деревянный стаканчик с разнообразными карандашами
  rctx.fillStyle = 'rgba(0, 0, 0, 0.28)'; rctx.fillRect(349, 165, 12, 2);
  rctx.fillStyle = '#d49d3b'; rctx.fillRect(351, 150, 2, 7);
  rctx.fillStyle = '#b84239'; rctx.fillRect(354, 152, 2, 5);
  rctx.fillStyle = '#3e7358'; rctx.fillRect(356, 149, 2, 8);
  rctx.fillStyle = '#4a4e57'; rctx.fillRect(358, 153, 2, 4);
  rctx.fillStyle = '#f0dec0'; rctx.fillRect(351, 149, 1, 1); rctx.fillRect(356, 148, 1, 1);
  rctx.fillStyle = '#e8969e'; rctx.fillRect(354, 151, 2, 1);
  rctx.fillStyle = '#6b533b'; rctx.fillRect(350, 157, 10, 9);
  rctx.fillStyle = '#8a6c4e'; rctx.fillRect(351, 158, 2, 7); rctx.fillRect(355, 158, 2, 7);
  rctx.fillStyle = '#473625'; rctx.fillRect(350, 156, 10, 1); rctx.fillRect(353, 158, 1, 7); rctx.fillRect(357, 158, 1, 7);

  // Свеча на блюдце с потёками воска
  rctx.fillStyle = 'rgba(0, 0, 0, 0.28)'; rctx.fillRect(375, 165, 12, 2);
  rctx.fillStyle = '#756f63'; rctx.fillRect(375, 164, 12, 2);
  rctx.fillStyle = '#b5ad9c'; rctx.fillRect(376, 164, 10, 1);
  rctx.fillStyle = '#e8dfc5'; rctx.fillRect(379, 158, 4, 6);
  rctx.fillStyle = '#cfc3a6'; rctx.fillRect(382, 159, 1, 5);
  rctx.fillStyle = '#f5eedc'; rctx.fillRect(378, 162, 2, 2); rctx.fillRect(380, 159, 1, 3);
  rctx.fillStyle = '#2b241d'; rctx.fillRect(381, 157, 1, 1);

  // Верхняя полка и тень под ней
  rctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; rctx.fillRect(190, 23, 258, 3);
  rctx.fillStyle = '#4f3a28'; rctx.fillRect(190, 19, 258, 4);
  rctx.fillStyle = '#6b5039'; rctx.fillRect(190, 19, 258, 1);
  rctx.fillStyle = '#8c3b32'; rctx.fillRect(202, 11, 22, 8);
  rctx.fillStyle = '#42614d'; rctx.fillRect(205, 7, 16, 4);
  rctx.fillStyle = '#73858a'; rctx.fillRect(246, 5, 8, 14);
  rctx.fillStyle = '#b83c32'; rctx.fillRect(247, 3, 6, 3);
  // Банка сгущёнки (сине-белая)
  rctx.fillStyle = '#e8eef5'; rctx.fillRect(274, 9, 10, 10);
  rctx.fillStyle = '#25589c'; rctx.fillRect(274, 9, 10, 2); rctx.fillRect(274, 17, 10, 2); rctx.fillRect(276, 12, 6, 4);
  // Стопка аудиокассет
  rctx.fillStyle = '#22252a'; rctx.fillRect(362, 16, 22, 3);
  rctx.fillStyle = '#3c414a'; rctx.fillRect(363, 13, 20, 3);
  rctx.fillStyle = '#a84432'; rctx.fillRect(364, 10, 18, 3);
  rctx.fillStyle = '#e8dfc5'; rctx.fillRect(367, 11, 10, 1); rctx.fillRect(366, 14, 12, 1);
  rctx.fillStyle = '#6d7f5c'; rctx.fillRect(398, 10, 16, 9);
  rctx.fillStyle = '#c4aa74'; rctx.fillRect(418, 11, 11, 8);

  // Доска «ПОСТ № 11» слева (пробковая текстура, загнутые уголки, рукописные строки, полароид, кнопки)
  rctx.fillStyle = 'rgba(0, 0, 0, 0.34)'; rctx.fillRect(7, 56, 51, 92);
  rctx.fillStyle = '#4d3a29'; rctx.fillRect(6, 54, 50, 92);
  rctx.fillStyle = '#6b5139'; rctx.fillRect(6, 54, 50, 1); rctx.fillRect(6, 54, 1, 92);
  rctx.fillStyle = '#b89468'; rctx.fillRect(9, 57, 44, 86);
  // Зернистость пробки
  for (let cy = 58; cy < 142; cy++) {
    for (let cx = 10; cx < 52; cx++) {
      const r = rand();
      if (r < 0.16) {
        rctx.fillStyle = '#9c784e';
        rctx.fillRect(cx, cy, 1, 1);
      } else if (r > 0.88) {
        rctx.fillStyle = '#cca778';
        rctx.fillRect(cx, cy, 1, 1);
      }
    }
  }
  // Заголовок «ПОСТ № 11»
  rctx.fillStyle = 'rgba(0, 0, 0, 0.25)'; rctx.fillRect(13, 61, 38, 12);
  rctx.fillStyle = '#ebe2cc'; rctx.fillRect(12, 60, 38, 12);
  rctx.fillStyle = '#d4c8ae'; rctx.fillRect(48, 70, 2, 2);
  rctx.fillStyle = '#3b2e22'; rctx.fillRect(15, 63, 30, 2); rctx.fillRect(20, 67, 20, 2);
  rctx.fillStyle = '#a8342d'; rctx.fillRect(44, 67, 4, 2);
  // Жёлтая заметка с загнутым уголком и строчками
  rctx.fillStyle = 'rgba(0, 0, 0, 0.28)'; rctx.fillRect(13, 78, 17, 20);
  rctx.fillStyle = '#f0de84'; rctx.fillRect(12, 77, 17, 20);
  rctx.fillStyle = '#d4be59'; rctx.fillRect(26, 94, 3, 3);
  rctx.fillStyle = '#474c59';
  rctx.fillRect(14, 83, 12, 1); rctx.fillRect(14, 86, 10, 1); rctx.fillRect(14, 89, 13, 1); rctx.fillRect(14, 92, 8, 1);
  // Миниатюрный полароид с пейзажем
  rctx.fillStyle = 'rgba(0, 0, 0, 0.3)'; rctx.fillRect(33, 81, 18, 22);
  rctx.fillStyle = '#e8e6e1'; rctx.fillRect(32, 80, 18, 22);
  rctx.fillStyle = '#2f3d4c'; rctx.fillRect(34, 82, 14, 14);
  rctx.fillStyle = '#d8e3ed'; rctx.fillRect(44, 84, 2, 2);
  rctx.fillStyle = '#1b2621';
  rctx.fillRect(34, 91, 5, 5); rctx.fillRect(38, 89, 4, 7); rctx.fillRect(42, 92, 6, 4);
  // Нижняя бумага с записями
  rctx.fillStyle = 'rgba(0, 0, 0, 0.28)'; rctx.fillRect(14, 106, 24, 30);
  rctx.fillStyle = '#ede7d5'; rctx.fillRect(13, 105, 24, 30);
  rctx.fillStyle = '#cfc5ae'; rctx.fillRect(34, 132, 3, 3);
  rctx.fillStyle = '#424b5c';
  for (let ly = 111; ly <= 129; ly += 4) {
    rctx.fillRect(16, ly, 15 + ((ly * 3) % 4), 1);
  }
  rctx.fillStyle = '#a8342d'; rctx.fillRect(16, 120, 10, 1);
  // Красные и латунные кнопки
  rctx.fillStyle = '#b82c28'; rctx.fillRect(19, 78, 2, 2); rctx.fillRect(23, 106, 2, 2);
  rctx.fillStyle = '#ff6f69'; rctx.fillRect(19, 78, 1, 1); rctx.fillRect(23, 106, 1, 1);
  rctx.fillStyle = '#c9a452'; rctx.fillRect(40, 81, 2, 2); rctx.fillRect(30, 61, 2, 2);
  rctx.fillStyle = '#f2d98d'; rctx.fillRect(40, 81, 1, 1); rctx.fillRect(30, 61, 1, 1);

  // Пол среднего плана (многотональная текстура, сучки и AO у плинтуса)
  rctx.fillStyle = '#5c402a'; rctx.fillRect(0, 175, W, 52);
  const floorBands = [
    { y: 179, h: 10, col: '#523824' },
    { y: 189, h: 11, col: '#5c402a' },
    { y: 200, h: 12, col: '#63452e' },
    { y: 212, h: 15, col: '#593d28' }
  ];
  for (const b of floorBands) {
    rctx.fillStyle = b.col; rctx.fillRect(0, b.y, W, b.h);
    rctx.fillStyle = '#332215'; rctx.fillRect(0, b.y, W, 1);
    for (let g = 0; g < 22; g++) {
      const gx = randInt(4, W - 40);
      const gy = randInt(b.y + 2, b.y + b.h - 2);
      const gw = randInt(14, 48);
      rctx.fillStyle = g % 2 === 0 ? 'rgba(34, 21, 12, 0.25)' : 'rgba(128, 92, 62, 0.14)';
      rctx.fillRect(gx, gy, gw, 1);
    }
  }
  rctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; rctx.fillRect(0, 175, W, 4);
  rctx.strokeStyle = '#2e1e13';
  rctx.lineWidth = 1;
  for (let i = -9; i <= 9; i++) {
    rctx.beginPath();
    rctx.moveTo(Math.round(W / 2 + i * 38) + 0.5, 180);
    rctx.lineTo(Math.round(W / 2 + i * 54) + 0.5, 226);
    rctx.stroke();
  }

  // Узорчатый советский/персидский коврик в 1-точечной перспективе (к x=320)
  // Задняя кромка y=183: x=215..380; передняя кромка y=225: x=185..405
  const rugY0 = 183, rugY1 = 225;
  // Контактная тень под передней кромкой коврика
  rctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  rctx.fillRect(184, 225, 222, 2);
  rctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  rctx.fillRect(183, 227, 224, 1);

  for (let ry = rugY0; ry <= rugY1; ry++) {
    const t = (ry - rugY0) / (rugY1 - rugY0);
    const leftX = 215 + (185 - 215) * t;
    const rightX = 380 + (405 - 380) * t;
    const lx = Math.round(leftX);
    const rxEnd = Math.round(rightX);
    // Перспективная глубина v (ближе к заднему краю сжимается)
    const v = (4 * t) / (3 + t);

    // Тень по скошенным боковым краям
    rctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    rctx.fillRect(lx - 2, ry, 2, 1);
    rctx.fillRect(rxEnd, ry, 2, 1);

    // Шерстяная бахрома под углом вдоль обеих кромок
    if (ry % 2 === 0 || ry === rugY1) {
      const fLen = 3 + Math.floor(t * 2) + ((ry * 7) % 3 === 0 ? 1 : 0);
      rctx.fillStyle = ry % 4 === 0 ? '#d9c8a9' : '#bfb093';
      for (let f = 1; f <= fLen; f++) {
        const fy = Math.min(226, ry + (f > 3 ? 1 : 0));
        rctx.fillRect(lx - f, fy, 1, 1);
        rctx.fillRect(rxEnd + f - 1, fy, 1, 1);
      }
    }

    // Попиксельный рендер полотна коврика в координатах (u, v)
    const span = rightX - leftX;
    for (let rx = lx; rx < rxEnd; rx++) {
      const u = (rx - leftX) / span;
      let col = '#8a3628';

      // Внешняя тёмно-бордовая кайма, золотая окантовка, тёмно-синяя рамка и поле
      if (u < 0.012 || u > 0.988 || v < 0.035 || v > 0.965) {
        col = '#5c2119';
      } else if (u < 0.036 || u > 0.964 || v < 0.085 || v > 0.915) {
        col = '#7a2c21';
      } else if (u < 0.048 || u > 0.952 || v < 0.12 || v > 0.88) {
        col = '#c9a26b';
      } else if (u < 0.076 || u > 0.924 || v < 0.18 || v > 0.82) {
        col = '#232a36';
        // Ступенчатые золотые уголки на синей рамке
        if ((u < 0.064 || u > 0.936) && (v < 0.155 || v > 0.845)) {
          col = '#d9b57e';
        }
      } else if (u < 0.088 || u > 0.912 || v < 0.215 || v > 0.785) {
        col = '#c9a26b';
      } else {
        // Тканая фактура (dithering)
        if ((rx + ry) % 2 === 0) {
          col = (rx % 4 === 0) ? '#73291d' : '#9c4333';
        }

        // 5 перспективно-сокращённых ромбовидных медальонов
        const medCenters = [0.20, 0.35, 0.50, 0.65, 0.80];
        for (let m = 0; m < medCenters.length; m++) {
          const d = Math.abs(u - medCenters[m]) / 0.056 + Math.abs(v - 0.5) / 0.22;
          if (d <= 1.0) {
            if (d > 0.62) col = '#d9b57e';
            else if (d > 0.32) col = '#232a36';
            else if (d > 0.12) col = '#c44d34';
            else col = '#f0dbb0';
            break;
          }
        }

        // Звёздочки-разделители между медальонами
        const starCenters = [0.275, 0.425, 0.575, 0.725];
        for (let s = 0; s < starCenters.length; s++) {
          const du = Math.abs(u - starCenters[s]) / 0.017;
          const dv = Math.abs(v - 0.5) / 0.085;
          if ((du < 0.42 && dv < 1.0) || (dv < 0.42 && du < 1.0)) {
            col = (du < 0.35 && dv < 0.35) ? '#f0dbb0' : '#d9b57e';
            break;
          }
        }
      }

      rctx.fillStyle = col;
      rctx.fillRect(rx, ry, 1, 1);
    }
  }

  // Передний план: массивная дубовая столешница с глубокой фактурой
  rctx.fillStyle = 'rgba(0, 0, 0, 0.54)'; rctx.fillRect(0, 223, W, 3);
  rctx.fillStyle = '#876246'; rctx.fillRect(0, 226, W, 2);
  rctx.fillStyle = '#5c402b'; rctx.fillRect(0, 228, W, 2);
  const deskPlanks = [
    { y: 230, h: 38, base: '#4a3322', hi: '#61442f', lo: '#382518', mid: '#523926' },
    { y: 268, h: 38, base: '#452f1f', hi: '#5c402c', lo: '#332215', mid: '#4d3523' },
    { y: 306, h: 38, base: '#402b1c', hi: '#543b28', lo: '#2e1e12', mid: '#473020' }
  ];
  for (const p of deskPlanks) {
    rctx.fillStyle = p.base; rctx.fillRect(0, p.y, W, p.h);
    rctx.fillStyle = '#20130b'; rctx.fillRect(0, p.y, W, 1);
    rctx.fillStyle = p.hi; rctx.fillRect(0, p.y + 1, W, 1);
    rctx.fillStyle = 'rgba(0, 0, 0, 0.16)'; rctx.fillRect(0, p.y + p.h - 2, W, 2);

    // Длинные волокна дуба
    for (let g = 0; g < 26; g++) {
      const gx = randInt(0, W - 80);
      const gy = randInt(p.y + 3, p.y + p.h - 4);
      const gw = randInt(28, 120);
      rctx.fillStyle = g % 3 === 0 ? p.mid : p.lo;
      rctx.fillRect(gx, gy, gw, 1);
    }
    // Дубовые сучки с кольцами
    for (let k = 0; k < 2; k++) {
      const kx = randInt(40, W - 60);
      const ky = randInt(p.y + 10, p.y + p.h - 12);
      rctx.fillStyle = p.lo; rctx.fillRect(kx - 4, ky - 1, 9, 4);
      rctx.fillStyle = '#24160d'; rctx.fillRect(kx - 2, ky, 5, 2);
      rctx.fillStyle = p.mid; rctx.fillRect(kx - 1, ky, 2, 1);
    }
  }
  rctx.fillStyle = '#6b4c34'; rctx.fillRect(0, 344, W, 2);
  rctx.fillStyle = '#2b1c12'; rctx.fillRect(0, 346, W, 14);
  rctx.fillStyle = '#1a100a'; rctx.fillRect(0, 354, W, 6);

  // Дверь на балкон вышки справа (x: 584..638, y: 18..224)
  rctx.fillStyle = '#38281c'; rctx.fillRect(584, 18, 54, 206);
  rctx.fillStyle = '#59412e'; rctx.fillRect(584, 18, 54, 2); rctx.fillRect(584, 18, 2, 206);
  rctx.fillStyle = '#22170f'; rctx.fillRect(587, 21, 48, 202);
  // Вертикальные утеплённые доски полотна двери с зернистостью
  const doorPlanks = ['#473324', '#3f2d1f', '#4c3727', '#422f21', '#493525'];
  for (let i = 0; i < 5; i++) {
    const dx = 588 + i * 9;
    const dw = i === 4 ? 10 : 9;
    rctx.fillStyle = doorPlanks[i];
    rctx.fillRect(dx, 22, dw, 201);
    rctx.fillStyle = '#2b1e14';
    rctx.fillRect(dx, 22, 1, 201);
    for (let g = 0; g < 5; g++) {
      const gy = randInt(26, 185);
      const gh = randInt(16, 36);
      rctx.fillStyle = 'rgba(26, 17, 11, 0.35)';
      rctx.fillRect(dx + randInt(2, dw - 2), gy, 1, gh);
    }
  }
  // Углублённая филёнка в нижней части двери (y: 142..212)
  rctx.fillStyle = '#261a11'; rctx.fillRect(593, 142, 36, 70);
  rctx.fillStyle = '#3c2b1e'; rctx.fillRect(595, 144, 32, 66);
  rctx.fillStyle = '#573f2c'; rctx.fillRect(595, 209, 32, 1); rctx.fillRect(626, 144, 1, 66);
  // Верхняя обрамляющая филёнка вокруг иллюминатора
  rctx.fillStyle = '#2b1e14'; rctx.fillRect(591, 28, 40, 76);
  rctx.fillStyle = '#453223'; rctx.fillRect(592, 29, 38, 74);
  // Поперечная планка и обшивка
  rctx.fillStyle = '#38281c'; rctx.fillRect(588, 108, 46, 7);
  rctx.fillStyle = '#59412e'; rctx.fillRect(588, 108, 46, 1);
  rctx.fillStyle = '#22170f'; rctx.fillRect(588, 115, 46, 1);
  // Железные ленточные петли с заклёпками справа (x: 626..637)
  [44, 172].forEach((hy) => {
    rctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; rctx.fillRect(626, hy + 2, 11, 10);
    rctx.fillStyle = '#25282e'; rctx.fillRect(626, hy, 11, 11);
    rctx.fillStyle = '#4a505e'; rctx.fillRect(626, hy, 11, 1);
    rctx.fillStyle = '#333842'; rctx.fillRect(632, hy + 1, 5, 9);
    rctx.fillStyle = '#70788a';
    rctx.fillRect(628, hy + 4, 2, 2);
    rctx.fillRect(633, hy + 2, 2, 2);
    rctx.fillRect(633, hy + 7, 2, 2);
  });
  // Маленькое морозное окошко (x: 595..627, y: 36..80)
  rctx.fillStyle = '#59412e'; rctx.fillRect(593, 34, 36, 48);
  rctx.fillStyle = '#2b2016'; rctx.fillRect(594, 35, 34, 46);
  rctx.clearRect(595, 36, 32, 44);
  // Конденсат и иней по углам стекла двери
  rctx.fillStyle = 'rgba(200, 228, 255, 0.28)';
  rctx.fillRect(595, 36, 5, 2); rctx.fillRect(595, 38, 3, 2);
  rctx.fillRect(622, 36, 5, 2); rctx.fillRect(624, 38, 3, 2);
  rctx.fillRect(595, 78, 5, 2); rctx.fillRect(595, 76, 3, 2);
  rctx.fillRect(622, 78, 5, 2); rctx.fillRect(624, 76, 3, 2);
  rctx.fillStyle = '#4a3727'; rctx.fillRect(610, 36, 2, 44); rctx.fillRect(595, 57, 32, 2);
  // Эмалированная табличка «ВЫХОД»
  rctx.fillStyle = '#e8e0cc'; rctx.fillRect(598, 88, 26, 10);
  rctx.fillStyle = '#1f4230'; rctx.fillRect(599, 89, 24, 8);
  rctx.fillStyle = '#f2ece0';
  rctx.fillRect(602, 92, 2, 2); rctx.fillRect(606, 92, 3, 2); rctx.fillRect(611, 92, 2, 2); rctx.fillRect(615, 92, 3, 2); rctx.fillRect(620, 92, 1, 2);
  // Латунная накладка, замочная скважина и рычажная ручка (x: 590..598, y: 121..138)
  rctx.fillStyle = 'rgba(0, 0, 0, 0.35)'; rctx.fillRect(591, 122, 7, 16);
  rctx.fillStyle = '#6e5829'; rctx.fillRect(590, 121, 7, 16);
  rctx.fillStyle = '#a88940'; rctx.fillRect(590, 121, 6, 1);
  rctx.fillStyle = '#c9a452'; rctx.fillRect(591, 122, 5, 14);
  rctx.fillStyle = '#1f1912'; rctx.fillRect(593, 132, 2, 3); rctx.fillRect(592, 131, 3, 1);
  rctx.fillStyle = '#d9b86c'; rctx.fillRect(591, 126, 8, 3);
  rctx.fillStyle = '#f0d68c'; rctx.fillRect(591, 126, 8, 1);
  rctx.fillStyle = '#785e27'; rctx.fillRect(591, 129, 7, 1);
  // Кристаллики инея у нижнего порога двери
  rctx.fillStyle = 'rgba(180, 220, 255, 0.20)'; rctx.fillRect(588, 220, 46, 3);
  rctx.fillStyle = 'rgba(218, 238, 255, 0.36)';
  rctx.fillRect(590, 221, 4, 2); rctx.fillRect(602, 220, 6, 2); rctx.fillRect(617, 221, 5, 2); rctx.fillRect(628, 220, 4, 3);
}
bakeCleanRoom();

const lightCanvas = document.createElement('canvas');
lightCanvas.width = W;
lightCanvas.height = H;
const lctx = lightCanvas.getContext('2d');


// ---------- 6. РЕНДЕР ОСНОВНОЙ СЦЕНЫ КАБИНЫ (640x360) ----------
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const stars = Array.from({ length: 72 }, () => ({
  x: 66 + Math.floor(Math.random() * 508),
  y: 30 + Math.floor(Math.random() * 72),
  phase: Math.random() * Math.PI * 2,
  bright: Math.random() > 0.72
}));

const snowflakes = Array.from({ length: 108 }, () => ({
  x: 66 + Math.random() * 564,
  y: 28 + Math.random() * 136,
  speed: 14 + Math.random() * 22,
  drift: -5 - Math.random() * 10,
  size: Math.random() > 0.8 ? 2 : 1
}));

const dustMotes = Array.from({ length: 18 }, () => ({
  x: 240 + Math.random() * 160,
  y: 44 + Math.random() * 165,
  vx: (Math.random() - 0.5) * 4,
  vy: 2 + Math.random() * 4,
  phase: Math.random() * Math.PI * 2
}));

const steamTea = Array.from({ length: 8 }, (_, i) => ({ x: 516 + Math.random() * 16, life: i / 8 }));
const steamKettle = Array.from({ length: 8 }, (_, i) => ({ x: 524 + Math.random() * 10, life: i / 8 }));

function drawPixelMoon(cx, cy, r, targetCtx = ctx) {
  addRadialLight(targetCtx, cx, cy, r * 0.6, r * 3.8, [
    [0, 'rgba(195, 220, 255, 0.22)'],
    [0.45, 'rgba(195, 220, 255, 0.08)'],
    [1, 'rgba(195, 220, 255, 0)']
  ]);
  const r2 = r * r + 0.5;
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const nx = dx / r;
      const ny = dy / r;
      const mareA = (nx + 0.28) * (nx + 0.28) + (ny + 0.22) * (ny + 0.22);
      const mareB = (nx - 0.32) * (nx - 0.32) + (ny - 0.28) * (ny - 0.28);
      const mareC = (nx + 0.15) * (nx + 0.15) + (ny - 0.38) * (ny - 0.38);
      if (mareB < 0.16 || (d2 > r2 * 0.72 && nx + ny > 0.3)) {
        targetCtx.fillStyle = '#a4b8dc';
      } else if (mareA < 0.22 || mareC < 0.12) {
        targetCtx.fillStyle = '#c4d4f0';
      } else {
        targetCtx.fillStyle = '#dce8ff';
      }
      targetCtx.fillRect(cx + dx, cy + dy, 1, 1);
    }
  }
}

function drawAurora(xStart, xEnd, baseY, t, intensity = 1, targetCtx = ctx) {
  for (let x = xStart; x < xEnd; x += 2) {
    const fold1 = Math.sin(t * 0.42 + x * 0.025) * 6 + Math.cos(t * 0.27 + x * 0.015) * 4;
    const fold2 = Math.sin(t * 0.61 + x * 0.043 + 1.4) * 3;
    const topY = Math.round(baseY + fold1);
    const h = Math.max(10, Math.round(18 + Math.sin(t * 0.55 + x * 0.032) * 7 + fold2));
    const density = 0.5 + 0.5 * Math.sin(t * 0.75 + x * 0.045 + Math.cos(x * 0.018) * 2);
    const aTop = (0.028 * density * intensity).toFixed(3);
    const aMid = (0.082 * density * intensity).toFixed(3);
    const aEdge = (0.125 * density * intensity).toFixed(3);
    const cyanShift = Math.sin(x * 0.03 + t * 0.2) > 0;
    const topH = Math.floor(h * 0.48);
    const midH = Math.max(2, h - topH - 2);

    targetCtx.fillStyle = cyanShift ? `rgba(64, 210, 220, ${aTop})` : `rgba(72, 225, 165, ${aTop})`;
    targetCtx.fillRect(x, topY, 2, topH);
    targetCtx.fillStyle = cyanShift ? `rgba(72, 229, 220, ${aMid})` : `rgba(88, 242, 150, ${aMid})`;
    targetCtx.fillRect(x, topY + topH, 2, midH);
    targetCtx.fillStyle = `rgba(118, 255, 200, ${aEdge})`;
    targetCtx.fillRect(x, topY + topH + midH, 2, 2);

    // Вторая высокая вуаль
    const veilY = Math.round(baseY - 6 + Math.cos(t * 0.34 + x * 0.02) * 5);
    targetCtx.fillStyle = `rgba(88, 195, 255, ${(0.03 * density * intensity).toFixed(3)})`;
    targetCtx.fillRect(x, veilY, 2, 7);
  }
}

function drawCloud(cx, cy, w, h, alpha = 0.7, moonLit = false, targetCtx = ctx) {
  const puffs = [
    { ox: -0.34, oy:  0.14, rx: 0.24, ry: 0.34 },
    { ox: -0.17, oy: -0.06, rx: 0.27, ry: 0.44 },
    { ox:  0.02, oy: -0.14, rx: 0.30, ry: 0.50 },
    { ox:  0.20, oy: -0.04, rx: 0.25, ry: 0.40 },
    { ox:  0.36, oy:  0.12, rx: 0.21, ry: 0.32 },
    { ox: -0.04, oy:  0.16, rx: 0.38, ry: 0.30 }
  ];
  const drawEllipsePixels = (ex, ey, rx, ry, col) => {
    const irx = Math.max(2, Math.round(rx));
    const iry = Math.max(1, Math.round(ry));
    targetCtx.fillStyle = col;
    for (let dy = -iry; dy <= iry; dy++) {
      const ny = dy / (iry + 0.35);
      const span = Math.round(irx * Math.sqrt(Math.max(0, 1 - ny * ny)));
      if (span > 0) targetCtx.fillRect(Math.round(ex - span), Math.round(ey + dy), span * 2, 1);
    }
  };

  targetCtx.save();
  targetCtx.globalAlpha = Math.max(0, Math.min(1, alpha));
  for (const p of puffs) {
    drawEllipsePixels(cx + p.ox * w, cy + p.oy * h + 2, p.rx * w, p.ry * h * 0.85, '#10182e');
  }
  for (const p of puffs) {
    drawEllipsePixels(cx + p.ox * w, cy + p.oy * h, p.rx * w, p.ry * h, '#182442');
  }
  if (moonLit) {
    for (let i = 1; i <= 3; i++) {
      const p = puffs[i];
      drawEllipsePixels(cx + p.ox * w, cy + p.oy * h - 2, p.rx * w * 0.82, p.ry * h * 0.52, '#24355e');
    }
  }
  targetCtx.restore();
}

function drawMilkyWay(x0, y0, x1, y1) {
  const steps = 110;
  for (let i = 0; i < steps; i++) {
    let h = ((i * 2654435761) >>> 0);
    h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
    const u = (h & 0xffff) / 65536;
    const v = ((h >>> 16) & 0xffff) / 65536;
    const px = Math.round(x0 + (x1 - x0) * u + (v - 0.5) * 18);
    const py = Math.round(y0 + (y1 - y0) * u + (v - 0.5) * 26);
    ctx.fillStyle = (i % 5 === 0) ? 'rgba(190, 214, 255, 0.13)' : 'rgba(175, 200, 245, 0.08)';
    ctx.fillRect(px, py, 1, 1);
  }
}

function drawWavyMist(yBase, amp, thickness, alpha, t, speed, xStart = 64, xEnd = 640, rgb = '34, 52, 82', targetCtx = ctx) {
  const span = xEnd - xStart;
  // Плавные синусоидальные ленты тумана
  for (let layer = 0; layer < 2; layer++) {
    const phase = layer * 2.1;
    const freq = layer === 0 ? 0.017 : 0.025;
    const lSpeed = layer === 0 ? speed : -speed * 0.65;
    const lAmp = layer === 0 ? amp : amp * 0.72;
    const lThick = Math.max(4, Math.round(thickness * (layer === 0 ? 0.65 : 0.52)));
    const aOuter = (alpha * 0.34).toFixed(3);
    const aCore = (alpha * 0.68).toFixed(3);
    for (let x = xStart; x < xEnd; x += 6) {
      const wy = Math.round(
        yBase + layer * 4 +
        Math.sin(x * freq + t * lSpeed + phase) * lAmp +
        Math.cos(x * 0.009 - t * lSpeed * 0.5) * (lAmp * 0.4)
      );
      targetCtx.fillStyle = `rgba(${rgb}, ${aOuter})`;
      targetCtx.fillRect(x, wy - 2, 6, lThick + 4);
      targetCtx.fillStyle = `rgba(${rgb}, ${aCore})`;
      targetCtx.fillRect(x, wy, 6, Math.max(2, lThick - 2));
    }
  }
  // Мягкие радиальные клубы тумана, дрейфующие по долине
  const puffCount = 3;
  for (let i = 0; i < puffCount; i++) {
    const drift = ((t * speed * 16 + i * (span / puffCount)) % (span + 120) + (span + 120)) % (span + 120);
    const px = xStart - 60 + drift;
    const py = yBase + Math.sin(i * 1.9 + t * 0.4) * (amp + 2) + thickness * 0.35;
    const rx = 44 + (i % 3) * 18;
    const ry = Math.max(7, thickness * 0.58 + (i % 2) * 3);
    addEllipticalLight(targetCtx, px, py, rx, ry, [
      [0, `rgba(${rgb}, ${(alpha * 0.42).toFixed(3)})`],
      [0.55, `rgba(${rgb}, ${(alpha * 0.18).toFixed(3)})`],
      [1, `rgba(${rgb}, 0)`]
    ]);
  }
}

function drawPine(x, baseY, h, color, sway, snowAmt = 0.25, style = 0, targetCtx = ctx) {
  const seedBase = ((Math.round(x) * 73856093) ^ (Math.round(h) * 19349663) ^ (style * 83492791)) >>> 0;
  const rand = (n) => {
    let s = (seedBase + n * 374761393) >>> 0;
    s = ((s ^ (s >>> 13)) * 1274126177) >>> 0;
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };

  const ix = Math.round(x);
  const iby = Math.round(baseY);
  const ih = Math.max(12, Math.round(h));
  const trunkH = Math.max(4, Math.floor(ih * 0.14));
  const topY = iby - ih;

  // Тёмный ствол у основания
  targetCtx.fillStyle = '#03060d';
  targetCtx.fillRect(ix - 1, iby - trunkH, ih >= 38 ? 3 : 2, trunkH + 1);

  // Острая макушка-шпиль
  const tipSway = Math.round(sway);
  targetCtx.fillStyle = color;
  targetCtx.fillRect(ix + tipSway, topY, 1, 3);
  if (style === 1) {
    targetCtx.fillRect(ix - 1 + tipSway, topY + 2, 3, 2);
  }

  // Непрерывное сплошное ядро кроны без горизонтальных просветов
  const coreBottom = iby - Math.max(2, Math.floor(trunkH * 0.45));
  const coreMaxW = style === 1 ? 0.23 : 0.17;
  for (let py = topY + 2; py < coreBottom; py += 2) {
    const frac = (py - topY) / ih;
    const rowSway = Math.round(sway * (1 - frac * 0.85));
    const halfW = Math.max(1, Math.round(frac * ih * coreMaxW));
    targetCtx.fillRect(ix - halfW + rowSway, py, halfW * 2 + 1, 2);
  }

  // Ниспадающие асимметричные лапы хвои по краям (style 0 — стройная ель, style 1 — раскидистая сосна)
  const clusters = Math.max(6, Math.floor(ih / 4));
  const reachFactor = style === 1 ? 0.30 : 0.22;
  for (let i = 0; i < clusters; i++) {
    const frac = (i + 0.35) / clusters;
    const ty = Math.round(topY + 2 + frac * (ih - 6));
    const tierSway = Math.round(sway * (1 - frac * 0.85));
    const baseReach = 2 + Math.pow(frac, 0.88) * (ih * reachFactor);
    const leftW = Math.max(1, Math.round(baseReach * (0.72 + rand(i * 5 + 1) * 0.54)));
    const rightW = Math.max(1, Math.round(baseReach * (0.72 + rand(i * 5 + 2) * 0.54)));
    const boughH = 3 + (rand(i * 5 + 3) > 0.48 ? 1 : 0);

    targetCtx.fillStyle = color;
    targetCtx.fillRect(ix - leftW + tierSway, ty, leftW + rightW + 1, boughH);

    // Поникшие кончики лапника и мягкие зубчики хвои
    const leftDrop = rand(i * 7 + 10) > 0.35 ? 1 : 0;
    const rightDrop = rand(i * 7 + 11) > 0.35 ? 1 : 0;
    targetCtx.fillRect(ix - leftW - 1 + tierSway, ty + 1 + leftDrop, 2, 2);
    targetCtx.fillRect(ix + rightW + tierSway, ty + 1 + rightDrop, 2, 2);

    for (let nx = -leftW + 1; nx <= rightW - 1; nx += 2) {
      if (rand(i * 19 + nx + 50) > 0.42) {
        targetCtx.fillRect(ix + nx + tierSway, ty + boughH, 1, 1 + (rand(i * 19 + nx + 70) > 0.6 ? 1 : 0));
      }
    }

    // Деликатный лунный иней только на верхних гребнях отдельных лап (без полос на всю ширину)
    if (snowAmt > 0 && i < clusters - 1 && rand(i * 31 + 7) < snowAmt * 1.45) {
      const alpha = (0.38 * Math.min(1, snowAmt / 0.25)).toFixed(2);
      targetCtx.fillStyle = `rgba(155, 188, 230, ${alpha})`;
      if (rand(i * 31 + 13) > 0.25) {
        const lw = Math.min(leftW, 1 + Math.floor(rand(i * 31 + 17) * 3));
        targetCtx.fillRect(ix - leftW + tierSway, ty, lw, 1);
      }
      if (rand(i * 31 + 19) > 0.3) {
        const rw = Math.min(rightW, 1 + Math.floor(rand(i * 31 + 23) * 3));
        targetCtx.fillRect(ix + rightW - rw + 1 + tierSway, ty, rw, 1);
      }
    }
  }

  // Лунный блик на самой макушке
  if (snowAmt > 0.14 && rand(99) < snowAmt * 2.2) {
    targetCtx.fillStyle = '#6a88b4';
    targetCtx.fillRect(ix + tipSway, topY, 1, 1);
  }
}

function drawContactShadow(x, y, w, h) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.fillRect(x + 2, y + h - 2, w - 2, 4);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.fillRect(x + 5, y + h + 2, w, 3);
}

function addRadialLight(targetCtx, cx, cy, r0, r1, stops) {
  const grad = targetCtx.createRadialGradient(cx, cy, r0, cx, cy, r1);
  for (const [pos, col] of stops) grad.addColorStop(pos, col);
  targetCtx.fillStyle = grad;
  targetCtx.beginPath();
  targetCtx.arc(cx, cy, r1, 0, Math.PI * 2);
  targetCtx.fill();
}

function addEllipticalLight(targetCtx, cx, cy, rx, ry, stops) {
  targetCtx.save();
  targetCtx.translate(cx, cy);
  targetCtx.scale(rx, ry);
  const grad = targetCtx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [pos, col] of stops) grad.addColorStop(pos, col);
  targetCtx.fillStyle = grad;
  targetCtx.beginPath();
  targetCtx.arc(0, 0, 1, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.restore();
}


function drawSkyEvents(t) {
  // Сигнальная ракета: пуск вверх, вспышка в зените и спуск на парашюте
  if (state.flare.active) {
    const fx = Math.round(state.flare.x);
    const fy = Math.round(state.flare.y);
    const lt = state.flare.launchT;
    const isRed = state.flare.color === '#ff4a3d';
    const rgb = isRed ? '255, 74, 61' : '88, 242, 150';

    if (lt < 0.9) {
      const grad = ctx.createRadialGradient(fx, fy, 1, fx, fy, 14);
      grad.addColorStop(0, `rgba(${rgb}, 0.78)`);
      grad.addColorStop(0.5, 'rgba(255, 190, 80, 0.35)');
      grad.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(fx - 14, fy - 14, 28, 28);

      // 6-пиксельный искрящийся хвост
      for (let i = 1; i <= 6; i++) {
        const jx = Math.round(Math.sin(t * 45 + i * 2.3) * 0.8);
        ctx.fillStyle = i <= 2 ? '#fff4b8' : i <= 4 ? '#ffae33' : state.flare.color;
        ctx.fillRect(fx + jx, fy + i, 1, 1);
      }

      // Огненная головка ракеты
      ctx.fillStyle = '#ffae33';
      ctx.fillRect(fx - 1, fy - 1, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fx, fy, 1, 1);
    } else {
      // Краткая яркая вспышка в зените (0.9..1.2)
      if (lt < 1.2) {
        const flashAlpha = 0.85 * (1 - (lt - 0.9) / 0.3);
        const flashGrad = ctx.createRadialGradient(fx, fy, 2, fx, fy, 32);
        flashGrad.addColorStop(0, `rgba(255, 255, 230, ${flashAlpha.toFixed(2)})`);
        flashGrad.addColorStop(0.45, `rgba(${rgb}, ${(flashAlpha * 0.65).toFixed(2)})`);
        flashGrad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = flashGrad;
        ctx.fillRect(fx - 32, fy - 32, 64, 64);
      }

      const pulse = 0.72 + 0.28 * Math.sin(t * 14);
      const grad = ctx.createRadialGradient(fx, fy, 1, fx, fy, 20);
      grad.addColorStop(0, `rgba(${rgb}, ${(0.65 * pulse).toFixed(2)})`);
      grad.addColorStop(0.45, `rgba(${rgb}, ${(0.24 * pulse).toFixed(2)})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(fx - 20, fy - 20, 40, 40);

      // Купол парашюта и стропы
      ctx.fillStyle = 'rgba(200, 214, 235, 0.52)';
      ctx.fillRect(fx - 2, fy - 11, 5, 1);
      ctx.fillRect(fx - 3, fy - 10, 7, 2);
      ctx.fillStyle = 'rgba(180, 198, 224, 0.35)';
      ctx.fillRect(fx - 2, fy - 8, 1, 4);
      ctx.fillRect(fx + 2, fy - 8, 1, 4);
      ctx.fillRect(fx, fy - 7, 1, 5);

      // Яркое ядро ракеты
      ctx.fillStyle = state.flare.color;
      ctx.fillRect(fx - 1, fy - 1, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fx, fy, 1, 1);

      // 3 падающие угольные искры
      for (let i = 0; i < 3; i++) {
        const age = (t * 1.4 + i * 0.33) % 1;
        const ex = Math.round(fx + Math.sin(t * 5 + i * 2.1) * 3);
        const ey = Math.round(fy + 3 + age * 18);
        ctx.fillStyle = `rgba(${rgb}, ${(0.88 * (1 - age)).toFixed(2)})`;
        ctx.fillRect(ex, ey, 1, 1);
      }
    }
  }

  // Дым / очаг лесного костра в тайге (многослойное пламя, искры и густой шлейф дыма)
  if (state.smoke.active) {
    const sx = Math.round(state.smoke.x);
    const sy = 162;
    const pulse = 0.65 + 0.35 * Math.sin(t * 10.5);
    const emberGrad = ctx.createRadialGradient(sx, sy - 2, 1, sx, sy - 2, 20);
    emberGrad.addColorStop(0, `rgba(255, 132, 42, ${(0.52 * pulse).toFixed(2)})`);
    emberGrad.addColorStop(0.5, `rgba(235, 76, 18, ${(0.24 * pulse).toFixed(2)})`);
    emberGrad.addColorStop(1, 'rgba(235, 76, 18, 0)');
    ctx.fillStyle = emberGrad;
    ctx.fillRect(sx - 20, sy - 22, 40, 34);

    // Угли и тёмная база очага
    ctx.fillStyle = '#3b1509';
    ctx.fillRect(sx - 5, sy, 10, 3);
    ctx.fillStyle = '#d94414';
    ctx.fillRect(sx - 4, sy - 1, 8, 2);

    // Анимированные языки пламени
    for (let f = -3; f <= 3; f += 2) {
      const fh = 4 + Math.round(Math.abs(Math.sin(t * 12 + f * 1.7)) * 4);
      ctx.fillStyle = '#ff6d1f';
      ctx.fillRect(sx + f, sy - fh, 2, fh);
      ctx.fillStyle = '#ffd257';
      ctx.fillRect(sx + f, sy - Math.max(2, fh - 2), 1, Math.max(1, fh - 2));
    }

    // Искры, улетающие вверх
    for (let k = 0; k < 4; k++) {
      const age = (t * 1.1 + k * 0.25) % 1;
      const ix = Math.round(sx + Math.sin(t * 6 + k * 2.1) * 4 + age * 6);
      const iy = Math.round(sy - 5 - age * 22);
      ctx.fillStyle = `rgba(255, 204, 92, ${(0.9 * (1 - age)).toFixed(2)})`;
      ctx.fillRect(ix, iy, 1, 1);
    }

    // Густой поднимающийся шлейф дыма (12 клубов с тёплой подсветкой у основания)
    for (let i = 0; i < 12; i++) {
      const p = (t * 0.32 + i / 12) % 1;
      const py = Math.round(sy - 6 - p * 68);
      const px = Math.round(sx + Math.sin(t * 2.0 + i * 1.1 + p * 4.5) * 4 + p * 18);
      const sz = p < 0.2 ? 3 : p < 0.5 ? 5 : p < 0.8 ? 7 : 8;
      const alpha = (0.48 * (1 - p * 0.85)).toFixed(2);
      ctx.fillStyle = p < 0.16
        ? `rgba(210, 145, 110, ${alpha})`
        : `rgba(155, 170, 196, ${alpha})`;
      ctx.fillRect(px - Math.floor(sz / 2), py, sz, Math.max(3, sz - 1));
    }
  }

  // Ночной борт Ан-2 «Тайга-04»
  if (state.plane.active) {
    const px = Math.round(state.plane.x);
    const py = Math.round(state.plane.y);
    // Мягкий конус посадочной фары вниз из носа
    ctx.fillStyle = 'rgba(255, 244, 200, 0.14)';
    ctx.beginPath();
    ctx.moveTo(px + 11, py + 1);
    ctx.lineTo(px + 34, py + 24);
    ctx.lineTo(px + 16, py + 24);
    ctx.closePath();
    ctx.fill();
    // Силуэт биплана Ан-2
    ctx.fillStyle = '#1b2638';
    ctx.fillRect(px - 6, py, 16, 2);     // фюзеляж
    ctx.fillRect(px - 7, py - 2, 2, 2);  // киль
    ctx.fillRect(px + 2, py - 3, 6, 1);  // верхнее крыло
    ctx.fillRect(px + 3, py + 2, 5, 1);  // нижнее крыло
    ctx.fillStyle = '#2d3e58';
    ctx.fillRect(px + 10, py, 2, 2);     // нос / винт
    // Носовая фара (мигает «спасибо» после передачи метеосводки)
    if (state.plane.served && Math.sin(t * 14) > 0) {
      ctx.fillStyle = 'rgba(255, 248, 205, 0.45)';
      ctx.fillRect(px + 9, py - 2, 5, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(px + 10, py - 1, 3, 3);
    } else {
      ctx.fillStyle = '#fff0b3';
      ctx.fillRect(px + 11, py, 1, 1);
    }
    // Мигающие бортовые огни (красный и зелёный)
    if (Math.sin(t * 7) > 0) {
      ctx.fillStyle = '#ff3b3b';
      ctx.fillRect(px - 7, py - 3, 1, 1);
      ctx.fillStyle = '#58f296';
      ctx.fillRect(px + 5, py - 4, 1, 1);
    }
  }
}

function drawHotspotHighlight(targetCtx, hs, t) {
  if (!hs) return;
  const x = Math.round(hs.x);
  const y = Math.round(hs.y);
  const w = Math.round(hs.w);
  const h = Math.round(hs.h);
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
  const arm = Math.min(11, Math.max(5, Math.floor(Math.min(w, h) * 0.24)));

  targetCtx.save();

  // Мягкая тёплая дымка внутри зоны предмета
  addEllipticalLight(
    targetCtx,
    x + w * 0.5,
    y + h * 0.5,
    w * 0.62,
    h * 0.62,
    [
      [0, `rgba(255, 206, 128, ${(0.085 + pulse * 0.04).toFixed(3)})`],
      [0.7, `rgba(255, 192, 108, ${(0.03 + pulse * 0.02).toFixed(3)})`],
      [1, 'rgba(255, 192, 108, 0)']
    ]
  );

  // Полупрозрачная ореольная подложка под уголки
  const glowCol = `rgba(255, 186, 94, ${(0.24 + pulse * 0.14).toFixed(3)})`;
  targetCtx.fillStyle = glowCol;
  // Верх-лево
  targetCtx.fillRect(x - 1, y - 1, arm + 2, 3);
  targetCtx.fillRect(x - 1, y - 1, 3, arm + 2);
  // Верх-право
  targetCtx.fillRect(x + w - arm - 1, y - 1, arm + 2, 3);
  targetCtx.fillRect(x + w - 2, y - 1, 3, arm + 2);
  // Низ-лево
  targetCtx.fillRect(x - 1, y + h - 2, arm + 2, 3);
  targetCtx.fillRect(x - 1, y + h - arm - 1, 3, arm + 2);
  // Низ-право
  targetCtx.fillRect(x + w - arm - 1, y + h - 2, arm + 2, 3);
  targetCtx.fillRect(x + w - 2, y + h - arm - 1, 3, arm + 2);

  // Чёткие 1px L-уголки цвета тёплой лампы
  const crispCol = `rgba(255, 224, 168, ${(0.86 + pulse * 0.14).toFixed(3)})`;
  targetCtx.fillStyle = crispCol;
  // Верх-лево
  targetCtx.fillRect(x, y, arm, 1);
  targetCtx.fillRect(x, y, 1, arm);
  // Верх-право
  targetCtx.fillRect(x + w - arm, y, arm, 1);
  targetCtx.fillRect(x + w - 1, y, 1, arm);
  // Низ-лево
  targetCtx.fillRect(x, y + h - 1, arm, 1);
  targetCtx.fillRect(x, y + h - arm, 1, arm);
  // Низ-право
  targetCtx.fillRect(x + w - arm, y + h - 1, arm, 1);
  targetCtx.fillRect(x + w - 1, y + h - arm, 1, arm);

  targetCtx.restore();
}

function drawDawnSkyOverlay(targetCtx, width, horizonY, dawn) {
  if (!dawn || dawn <= 0.02) return;
  const k = Math.max(0, Math.min(1, dawn));
  const grad = targetCtx.createLinearGradient(0, 0, 0, horizonY);
  grad.addColorStop(0, `rgba(38, 72, 132, ${(0.42 * k).toFixed(3)})`);
  grad.addColorStop(0.55, `rgba(92, 128, 186, ${(0.44 * k).toFixed(3)})`);
  grad.addColorStop(0.84, `rgba(218, 136, 114, ${(0.46 * k).toFixed(3)})`);
  grad.addColorStop(1, `rgba(255, 188, 118, ${(0.56 * k).toFixed(3)})`);
  targetCtx.fillStyle = grad;
  targetCtx.fillRect(0, 0, width, horizonY);
}

