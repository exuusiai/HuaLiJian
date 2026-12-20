/**
 * 感见 SenseSee — 公开项目宣传页交互脚本
 * 1. 首屏「第七个夜晚」星夜互动画布（含星光动效暂停控制与 PNG 保存）
 * 2. 「六个夜晚」故事卡片切换
 * 3. 画廊对比滑块（点亮《星月夜》 / 画风再创作）
 * 4. 原生 <dialog closedby="any"> 弹窗 + Safari 轻触关闭回退
 * 5. Scroll-driven animations 的 IntersectionObserver 回退
 */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   1. 首屏「第七个夜晚」互动星夜画布
   ========================================================================== */
function initSeventhNightCanvas() {
  const canvas = document.getElementById('seventhNightCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const hint = document.getElementById('canvasHint');
  const toggleMotionBtn = document.getElementById('toggleStarMotion');
  const clearBtn = document.getElementById('clearCanvasBtn');
  const saveBtn = document.getElementById('saveCanvasBtn');
  const brushBtns = document.querySelectorAll('.brush-btn');

  // 离屏图层：保留用户绘制的笔触，这样星光闪烁重绘时笔触永远清晰
  const drawLayer = document.createElement('canvas');
  drawLayer.width = canvas.width;
  drawLayer.height = canvas.height;
  const dctx = drawLayer.getContext('2d');

  let activeBrush = 'wind';
  let isDrawing = false;
  let lastPoint = null;
  let animateStars = !prefersReducedMotion;
  let rafId = null;

  // 背景星点
  const stars = Array.from({ length: 42 }, (_, i) => ({
    x: ((i * 197 + 43) % (canvas.width - 40)) + 20,
    y: ((i * 113 + 31) % (canvas.height * 0.68)) + 16,
    r: (i % 3) * 0.9 + 1.1,
    phase: i * 0.7,
    speed: 0.0014 + (i % 4) * 0.0005,
  }));

  function updateMotionLabel() {
    if (!toggleMotionBtn) return;
    toggleMotionBtn.textContent = animateStars ? '暂停星光' : '开启星光';
  }
  updateMotionLabel();

  function seedWelcomeSwirl() {
    dctx.clearRect(0, 0, drawLayer.width, drawLayer.height);
    // 画一条淡淡的引导风轨，像《星月夜》的旋涡
    dctx.save();
    dctx.lineCap = 'round';
    for (let layer = 0; layer < 3; layer++) {
      dctx.beginPath();
      const offsetY = (layer - 1) * 9;
      dctx.moveTo(96, 215 + offsetY);
      dctx.bezierCurveTo(210, 128 + offsetY, 310, 260 + offsetY, 440, 178 + offsetY);
      dctx.bezierCurveTo(510, 134 + offsetY, 560, 172 + offsetY, 520, 218 + offsetY);
      dctx.strokeStyle =
        layer === 1 ? 'rgba(246, 211, 101, 0.52)' : 'rgba(126, 182, 255, 0.36)';
      dctx.lineWidth = layer === 1 ? 6 : 4;
      dctx.setLineDash([14, 10]);
      dctx.stroke();
    }
    dctx.restore();
  }

  function drawBackdrop(now) {
    const w = canvas.width;
    const h = canvas.height;

    // 夜空渐变
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0f1c38');
    sky.addColorStop(0.58, '#1d3666');
    sky.addColorStop(1, '#263a5f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 柔和月晕与弯月
    const moonX = w * 0.82;
    const moonY = h * 0.22;
    const halo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 84);
    halo.addColorStop(0, 'rgba(255, 226, 132, 0.42)');
    halo.addColorStop(0.5, 'rgba(240, 194, 89, 0.14)');
    halo.addColorStop(1, 'rgba(240, 194, 89, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 84, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde08d';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182d57';
    ctx.beginPath();
    ctx.arc(moonX - 10, moonY - 4, 21, 0, Math.PI * 2);
    ctx.fill();

    // 闪烁星点
    for (const s of stars) {
      const pulse = animateStars ? 0.55 + 0.45 * Math.sin(now * s.speed + s.phase) : 0.8;
      ctx.fillStyle = `rgba(255, 240, 196, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 远山与安静的小镇轮廓
    ctx.fillStyle = '#142341';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.78);
    ctx.quadraticCurveTo(w * 0.22, h * 0.65, w * 0.44, h * 0.76);
    ctx.quadraticCurveTo(w * 0.72, h * 0.63, w, h * 0.75);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // 柏树剪影（致敬《星月夜》前景）
    ctx.fillStyle = '#0c162b';
    ctx.beginPath();
    ctx.moveTo(54, h);
    ctx.quadraticCurveTo(72, h * 0.6, 108, h * 0.43);
    ctx.quadraticCurveTo(128, h * 0.64, 152, h);
    ctx.closePath();
    ctx.fill();

    // 几盏初始小窗灯
    const windows = [
      [282, h * 0.85],
      [314, h * 0.87],
      [402, h * 0.84],
      [445, h * 0.88],
      [568, h * 0.86],
    ];
    ctx.fillStyle = 'rgba(255, 206, 107, 0.88)';
    for (const [wx, wy] of windows) {
      ctx.fillRect(wx, wy, 9, 12);
    }

    // 叠加用户笔触图层
    ctx.drawImage(drawLayer, 0, 0);
  }

  function renderFrame(now = 0) {
    drawBackdrop(now);
    if (animateStars) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function getPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function paintStroke(from, to) {
    if (activeBrush === 'wind') {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const angle = Math.atan2(dy, dx);
      const perpX = -Math.sin(angle);
      const perpY = Math.cos(angle);
      const colors = [
        'rgba(116, 178, 255, 0.85)',
        'rgba(246, 211, 101, 0.9)',
        'rgba(196, 224, 255, 0.72)',
      ];
      dctx.save();
      dctx.lineCap = 'round';
      colors.forEach((color, idx) => {
        const shift = (idx - 1) * 7;
        dctx.beginPath();
        dctx.moveTo(from.x + perpX * shift, from.y + perpY * shift);
        dctx.lineTo(to.x + perpX * shift, to.y + perpY * shift);
        dctx.strokeStyle = color;
        dctx.lineWidth = idx === 1 ? 5.5 : 3.5;
        dctx.stroke();
      });
      dctx.restore();
    } else if (activeBrush === 'star') {
      drawStarBurst(to.x, to.y);
    } else if (activeBrush === 'window') {
      dctx.save();
      const glow = dctx.createRadialGradient(to.x, to.y, 2, to.x, to.y, 20);
      glow.addColorStop(0, 'rgba(255, 224, 130, 0.95)');
      glow.addColorStop(0.5, 'rgba(255, 162, 74, 0.45)');
      glow.addColorStop(1, 'rgba(255, 162, 74, 0)');
      dctx.fillStyle = glow;
      dctx.beginPath();
      dctx.arc(to.x, to.y, 20, 0, Math.PI * 2);
      dctx.fill();
      dctx.fillStyle = '#fff1b8';
      dctx.fillRect(to.x - 4, to.y - 5, 8, 10);
      dctx.restore();
    }

    if (!animateStars) {
      drawBackdrop(performance.now());
    }
  }

  function drawStarBurst(x, y) {
    dctx.save();
    const glow = dctx.createRadialGradient(x, y, 2, x, y, 26);
    glow.addColorStop(0, 'rgba(255, 244, 186, 0.95)');
    glow.addColorStop(0.45, 'rgba(240, 194, 89, 0.36)');
    glow.addColorStop(1, 'rgba(240, 194, 89, 0)');
    dctx.fillStyle = glow;
    dctx.beginPath();
    dctx.arc(x, y, 26, 0, Math.PI * 2);
    dctx.fill();

    // 四角星芒
    dctx.fillStyle = '#fff8dc';
    dctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? 11 : 3.5;
      const a = (i * Math.PI) / 4;
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      if (i === 0) dctx.moveTo(px, py);
      else dctx.lineTo(px, py);
    }
    dctx.closePath();
    dctx.fill();
    dctx.restore();
  }

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    isDrawing = true;
    const pt = getPoint(e);
    lastPoint = pt;
    if (hint) hint.classList.add('is-hidden');
    paintStroke(pt, { x: pt.x + 0.5, y: pt.y + 0.5 });
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDrawing) return;
    const pt = getPoint(e);
    const dist = Math.hypot(pt.x - lastPoint.x, pt.y - lastPoint.y);
    if (activeBrush === 'star' && dist < 24) return;
    if (activeBrush === 'window' && dist < 18) return;
    paintStroke(lastPoint, pt);
    lastPoint = pt;
  });

  const endDraw = () => {
    isDrawing = false;
    lastPoint = null;
  };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  brushBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      brushBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeBrush = btn.dataset.brush || 'wind';
    });
  });

  toggleMotionBtn?.addEventListener('click', () => {
    animateStars = !animateStars;
    updateMotionLabel();
    if (animateStars) {
      rafId = requestAnimationFrame(renderFrame);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
      drawBackdrop(performance.now());
    }
  });

  clearBtn?.addEventListener('click', () => {
    dctx.clearRect(0, 0, drawLayer.width, drawLayer.height);
    if (!animateStars) drawBackdrop(performance.now());
  });

  saveBtn?.addEventListener('click', () => {
    drawBackdrop(performance.now());
    const link = document.createElement('a');
    link.download = 'SenseSee-第七个夜晚.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  });

  seedWelcomeSwirl();
  renderFrame(0);
}

/* ==========================================================================
   2. 「六个夜晚」故事卡片互动
   ========================================================================== */
function initSixNights() {
  const cards = document.querySelectorAll('.night-card');
  const badge = document.getElementById('nightBadge');
  const text = document.getElementById('nightPromptText');
  if (!cards.length || !badge || !text) return;

  const stories = [
    {
      badge: '夜晚 01 · 雪山暖帐',
      copy: '冷蓝色的雪山夜空里，一顶发着暖黄光的红帐篷最先抓住了眼睛——你能说出，是色彩的对比，还是故事感打动了你吗？',
    },
    {
      badge: '夜晚 02 · 粉云游鲸',
      copy: '夜晚不一定是漆黑的。当一头蓝鲸游过粉色的云海，你会觉得风是轻柔的，还是带着海浪的声音？',
    },
    {
      badge: '夜晚 03 · 森林奇遇',
      copy: '藏在奇幻森林里的白兔抬头看着夜空。如果你走进这幅画，最想在树叶后面藏进哪一个小秘密？',
    },
    {
      badge: '夜晚 04 · 雾江飞鹤',
      copy: '一轮红月悬在薄雾江面上，仙鹤掠过水面。远近的层次和留白，让整幅画安静得能听见风声。',
    },
    {
      badge: '夜晚 05 · 弯月栖梦',
      copy: '如果月亮是一张弯弯的摇椅，坐上去往下看时，你会希望看见云海、森林，还是自己家亮着灯的那扇窗？',
    },
    {
      badge: '夜晚 06 · 灯火海湾',
      copy: '满月照着灯火通明的海湾小镇。AI 用几秒钟画出了六个精美的夜晚，但只有孩子亲手画下的第七个夜晚，才藏着他今天真实的心情。',
    },
  ];

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const idx = Number(card.dataset.night) || 0;
      cards.forEach((c) => c.classList.remove('is-selected'));
      card.classList.add('is-selected');
      const item = stories[idx] || stories[0];
      badge.textContent = item.badge;
      text.textContent = item.copy;
    });
  });
}

/* ==========================================================================
   3. 画廊对比滑块（方向二）
   ========================================================================== */
function initComparisonSlider() {
  const frame = document.getElementById('compareFrame');
  const range = document.getElementById('compareRange');
  const beforeImg = document.getElementById('compareBeforeImg');
  const afterImg = document.getElementById('compareAfterImg');
  const leftLabel = document.getElementById('compareLeftLabel');
  const rightLabel = document.getElementById('compareRightLabel');
  const caption = document.getElementById('compareCaption');
  const tabs = document.querySelectorAll('.mode-tab');

  if (!frame || !range || !beforeImg || !afterImg) return;

  const modes = {
    starry: {
      beforeSrc: 'assets/starry-painting.jpg',
      afterSrc: 'assets/starry-painting.jpg',
      beforeAlt: '点亮前的《星月夜》素描线稿状态',
      afterAlt: '点亮后的梵高《星月夜》油画原彩',
      beforeClass: 'filter-sketch',
      afterClass: '',
      leftText: '点亮前 · 素描底稿',
      rightText: '点亮后 · 油画原彩',
      note: '在「点亮星月夜」关卡中，孩子通过描出旋涡风轨、点亮星月与涂色小镇，一步步把素描底稿唤醒成流动的油画。',
    },
    style: {
      beforeSrc: 'assets/book.jpg',
      afterSrc: 'assets/book.jpg',
      beforeAlt: '孩子绘制的猫咪巴士原稿',
      afterAlt: '猫咪巴士叠加梵高星夜色彩风格预览',
      beforeClass: '',
      afterClass: 'filter-vangogh',
      leftText: '孩子原稿 · 猫咪巴士',
      rightText: '画风预览 · 梵高星夜色彩',
      note: '在「纸上画室」里，孩子可以用不同艺术家的画风重新观看自己的作品；随时一键还原，原稿永远被完整保留。',
    },
  };

  function syncSplit(val) {
    frame.style.setProperty('--split', `${val}%`);
  }

  range.addEventListener('input', () => syncSplit(range.value));

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const modeKey = tab.dataset.compareMode;
      const cfg = modes[modeKey];
      if (!cfg) return;

      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      beforeImg.src = cfg.beforeSrc;
      afterImg.src = cfg.afterSrc;
      beforeImg.alt = cfg.beforeAlt;
      afterImg.alt = cfg.afterAlt;
      beforeImg.className = cfg.beforeClass;
      afterImg.className = cfg.afterClass;
      leftLabel.textContent = cfg.leftText;
      rightLabel.textContent = cfg.rightText;
      caption.textContent = cfg.note;
      range.value = '50';
      syncSplit(50);
    });
  });

  syncSplit(range.value);
}

/* ==========================================================================
   4. 原生 Light-Dismiss <dialog> + Safari Fallback
   ========================================================================== */
function initDialogs() {
  const dialog = document.getElementById('demoDialog');
  if (!dialog) return;

  const video = document.getElementById('demoVideo');
  const videoFallback = document.getElementById('videoFallback');

  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-open-dialog');
      const target = document.getElementById(targetId);
      if (target && typeof target.showModal === 'function') {
        target.showModal();
      }
    });
  });

  // 关闭弹窗时自动暂停视频
  dialog.addEventListener('close', () => {
    if (video && !video.paused) {
      video.pause();
    }
  });

  // 如果静态部署环境中没有随包上传大体积 MP4，优雅回退到封面与仓库链接
  if (video && videoFallback) {
    const source = video.querySelector('source');
    const showFallback = () => {
      video.hidden = true;
      videoFallback.hidden = false;
    };
    video.addEventListener('error', showFallback);
    source?.addEventListener('error', showFallback);
  }

  // Fallback for browsers without native `closedby="any"` support (per Modern Web Guidance)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (isDialogContent) return;
      dialog.close();
    });
  }
}

/* ==========================================================================
   5. Scroll-Driven Reveal Fallback (IntersectionObserver)
   ========================================================================== */
function initScrollRevealFallback() {
  const supportsNative = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  if (supportsNative || prefersReducedMotion) return;

  const targets = document.querySelectorAll('.reveal-on-scroll');
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-fallback-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );

  targets.forEach((el) => {
    el.classList.add('reveal-fallback-hidden');
    observer.observe(el);
  });
}

initSeventhNightCanvas();
initSixNights();
initComparisonSlider();
initDialogs();
initScrollRevealFallback();
