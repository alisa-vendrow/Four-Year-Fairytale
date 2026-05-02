// =============================================
// THE FOUR-YEAR FAIRYTALE — GAME ENGINE v3
// Fullscreen canvas | Fixed keyboard movement
// =============================================

// ─── CHARACTERS ──────────────────────────────
const ROSTER = [
  {emoji:"🧙",name:"The Sage",      color:"#4a9eff",desc:"Wise and studious"},
  {emoji:"🦸",name:"The Hero",      color:"#ff7a4a",desc:"Bold and fearless"},
  {emoji:"🧝",name:"The Scout",     color:"#4aff7a",desc:"Quick and resourceful"},
  {emoji:"🦊",name:"The Trickster", color:"#ffe04a",desc:"Clever and cunning"},
  {emoji:"🧚",name:"The Dreamer",   color:"#ff4aff",desc:"Creative and free-spirited"},
  {emoji:"🐉",name:"The Guardian",  color:"#ff4a4a",desc:"Fierce and protective"},
  {emoji:"🦋",name:"The Changer",   color:"#4affee",desc:"Adaptable and evolving"},
  {emoji:"⚔️",name:"The Warrior",   color:"#ffa04a",desc:"Determined and driven"},
];

// ─── TRAIL ───────────────────────────────────
// Trail goes left→right across the screen (normalized 0‥1)
// ENCOUNTER fires when playerT >= TRIGGER
const TRIGGER = 1.0;

// ─── STATE ───────────────────────────────────
const G = {
  playerCount: 1,
  players: [],        // {name,avatar,color,charName,stats,points,choiceHistory}
  year: 0,            // 0‥3
  phase: 'idle',      // idle | walking | event | rnd
  walkerIdx: 0,       // which player is currently walking
  walkerT: 0,         // 0‥1 position along trail
  trailSnap: [],      // last T for each player (for ghost drawing)
  scenQueue: [],
  randFired: false,
  randCb: null,
  triggered: false,   // encounter fired this walk turn
};

// ─── KEYS (raw object, polled each frame) ────
const KEYS = {};
window.addEventListener('keydown', e => { KEYS[e.key] = true; });
window.addEventListener('keyup',   e => { delete KEYS[e.key]; });

// ─── CANVAS SETUP ────────────────────────────
let canvas, ctx, W, H, raf, frame = 0;

window.addEventListener('resize', () => {
  if (!canvas) return;
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
});

// ─── SCREEN HELPER ───────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ─── SETUP SCREEN ────────────────────────────
let _pc = 1;

function setPC(n) {
  _pc = n;
  document.querySelectorAll('.cnt-btn').forEach(b => b.classList.remove('on'));
  document.getElementById('cnt-' + n).classList.add('on');
  buildNameInputs(n);
}

function buildNameInputs(n) {
  const c = document.getElementById('name-inputs');
  c.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const r = document.createElement('div');
    r.className = 'name-row';
    r.innerHTML = `<span class="name-ico">${ROSTER[i].emoji}</span>
      <input type="text" id="ni-${i}" placeholder="Hero ${i+1}'s name…" maxlength="20">`;
    c.appendChild(r);
  }
}
buildNameInputs(1);

function goCharSelect() {
  // Collect names
  G.playerCount = _pc;
  G._pending = [];
  G._chosenIdx = [];
  for (let i = 0; i < _pc; i++) {
    const inp = document.getElementById('ni-' + i);
    G._pending.push({
      name: (inp && inp.value.trim()) || `Hero ${i+1}`,
      stats: {academics:45,social:40,ambition:45,wellbeing:40},
      points: 0, choiceHistory: [],
      avatar:null, color:null, charName:null,
    });
  }
  renderCS(0);
  showScreen('screen-charselect');
}

function renderCS(pi) {
  document.getElementById('cs-num').textContent = `${pi+1} / ${G.playerCount}`;
  const p = G._pending[pi];
  const body = document.getElementById('cs-body');
  body.innerHTML = `
    <div class="cs-title">Choose Your Character</div>
    <div class="cs-plabel">Player ${pi+1}: <strong>${p.name}</strong></div>
    <div class="cs-grid" id="cs-grid"></div>`;
  ROSTER.forEach((c, ci) => {
    const taken = G._chosenIdx.includes(ci);
    const card = document.createElement('div');
    card.className = 'cs-card' + (taken ? ' taken' : '');
    card.innerHTML = `<div class="cs-emoji">${c.emoji}</div>
      <div class="cs-name">${c.name}</div>
      <div class="cs-desc">${c.desc}</div>
      ${taken ? '<div class="cs-taken">Taken</div>' : ''}`;
    if (!taken) card.onclick = () => pickChar(pi, ci);
    document.getElementById('cs-grid').appendChild(card);
  });
}

function pickChar(pi, ci) {
  const c = ROSTER[ci];
  G._pending[pi].avatar   = c.emoji;
  G._pending[pi].color    = c.color;
  G._pending[pi].charName = c.name;
  G._chosenIdx.push(ci);
  if (pi + 1 < G.playerCount) {
    renderCS(pi + 1);
  } else {
    G.players = G._pending;
    G.year = 0;
    goMap();
  }
}

// ─── MAP ─────────────────────────────────────
function goMap() {
  const ch = CHAPTERS[G.year];
  document.getElementById('map-ch').textContent  = ch.title;
  document.getElementById('map-sub').textContent = ch.name;
  for (let i = 0; i <= G.year; i++) {
    const el = document.getElementById('ml-' + (i+1));
    if (el) el.classList.remove('map-locked');
  }
  const dot = document.getElementById('map-dot');
  if (dot) { dot.setAttribute('cx', ch.mapX); dot.setAttribute('cy', ch.mapY); }
  document.getElementById('map-btn').onclick = startYear;
  showScreen('screen-map');
}

// ─── START YEAR ───────────────────────────────
function startYear() {
  const ch = CHAPTERS[G.year];
  // Each player gets a different scenario — player 0 gets scen 0, player 1 gets scen 1, etc.
  const scens = SCENARIOS[G.year + 1] || [];
  G.scenQueue = G.players.map((_, pi) => ({
    playerIndex: pi,
    scenario: scens[pi % scens.length],
  }));
  G.randFired  = false;
  G.triggered  = false;
  G.walkerIdx  = 0;
  G.walkerT    = 0;
  G.trailSnap  = G.players.map(() => 0);
  G.phase      = 'idle';

  document.getElementById('hud-ch').textContent = ch.hudLabel;

  // Show the screen FIRST so the canvas is in the DOM and visible
  showScreen('screen-game');

  // Then init canvas on next frame so layout has settled
  requestAnimationFrame(() => {
    canvas = document.getElementById('game-canvas');
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    ctx = canvas.getContext('2d');

    renderHUD();
    showWalkBanner(0);
  });
}

// ─── WALK BANNER ─────────────────────────────
function showWalkBanner(pi) {
  // Skip eliminated players
  while (pi < G.playerCount && G.players[pi] && G.players[pi].eliminated) {
    pi++;
  }
  if (pi >= G.playerCount) { endYear(); return; }

  G.walkerIdx = pi;
  G.walkerT   = 0;
  G.triggered = false;
  G.phase     = 'walking';

  const p = G.players[pi];
  const trailFlavors = [
    'Wander the winding forest path!',
    'Climb the mountain switchbacks!',
    'Navigate the great spiral!',
    'Ride the roller coaster trail!',
  ];
  const b = document.getElementById('walk-banner');
  b.innerHTML = `<span style="color:${p.color};font-size:1.3em">${p.avatar}</span> <strong style="color:${p.color}">${p.name}</strong> — ${trailFlavors[G.year] || 'Walk the trail!'}
    <span class="banner-hint">Press <kbd>←</kbd><kbd>→</kbd> or <kbd>A</kbd><kbd>D</kbd> to move &nbsp;|&nbsp; Reach the <span style="color:#ffe04a">⚡ TASK ZONE</span></span>`;
  b.classList.remove('hidden');

  renderHUD();
  startLoop();
}

// ─── GAME LOOP ────────────────────────────────
function startLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = null;
  frame = 0;
  loop();
}
function stopLoop() {
  if (raf) cancelAnimationFrame(raf);
  raf = null;
}

function loop() {
  frame++;
  raf = requestAnimationFrame(loop); // always schedule next frame first

  // ── MOVEMENT ──
  if (G.phase === 'walking') {
    const spd = 0.004;
    if (KEYS['ArrowRight'] || KEYS['d'] || KEYS['D']) G.walkerT = Math.min(1, G.walkerT + spd);
    if (KEYS['ArrowLeft']  || KEYS['a'] || KEYS['A']) G.walkerT = Math.max(0, G.walkerT - spd);

    // Trigger encounter zone
    if (!G.triggered && G.walkerT >= TRIGGER) {
      G.triggered = true;
      G.phase = 'event';
      document.getElementById('walk-banner').classList.add('hidden');
      G.trailSnap[G.walkerIdx] = G.walkerT;
      draw();
      setTimeout(() => maybeRandom(() => showScenario(G.walkerIdx)), 350);
    }
  }

  draw();
}

// ─── TRAIL MATH ──────────────────────────────
// Each year gets a unique trail shape and theme

// Year 0 (Freshman) — Winding forest path: gentle S-curve through the trees
// Year 1 (Sophomore) — Mountain climb: zigzag ascent up a steep peak
// Year 2 (Junior) — Grand spiral: a large looping spiral inward
// Year 3 (Senior) — Roller coaster: wild ups and downs across the screen

function trailX(t) {
  const yi = G.year;
  if (yi === 0) {
    // Winding forest path — smooth left-to-right with side-to-side meanders
    return W * (0.06 + t * 0.88 + Math.sin(t * Math.PI * 3) * 0.04);
  } else if (yi === 1) {
    // Hill climb — straight left to right
    return W * (0.06 + t * 0.88);
  } else if (yi === 2) {
    // Spiral — large clockwise spiral centered on screen
    const cx = 0.5, maxR = 0.38;
    const turns = 1.6;
    const angle = t * Math.PI * 2 * turns - Math.PI * 0.5;
    const r = (1 - t * 0.75) * maxR;
    return W * (cx + Math.cos(angle) * r);
  } else {
    // Roller coaster — big dramatic hills left to right
    return W * (0.06 + t * 0.88);
  }
}

function trailY(t) {
  const yi = G.year;
  if (yi === 0) {
    // Winding forest path — gentle diagonal drop with S-wave
    const base = H * (0.78 - t * 0.46);
    const wave = Math.sin(t * Math.PI * 2.2) * H * 0.04;
    return base + wave;
  } else if (yi === 1) {
    // Hill — arches up over a mountain peak and ends bottom-right, fully on screen
    // t=0: bottom-left (0.78), t=0.45: peak (0.18), t=1: bottom-right (0.78)
    const hill = Math.sin(t * Math.PI * 0.95) * H * 0.52;
    return H * 0.80 - hill;
  } else if (yi === 2) {
    // Spiral — matches trailX spiral math
    const cy = 0.48, maxR = 0.38;
    const turns = 1.6;
    const angle = t * Math.PI * 2 * turns - Math.PI * 0.5;
    const r = (1 - t * 0.75) * maxR;
    return H * (cy + Math.sin(angle) * r * 0.75); // slightly squished vertically
  } else {
    // Roller coaster — dramatic sine hills
    const base = H * (0.55 - t * 0.08);
    const hills = Math.sin(t * Math.PI * 4.5) * H * 0.22;
    const smallWiggle = Math.sin(t * Math.PI * 11) * H * 0.03;
    return base + hills + smallWiggle;
  }
}

// ─── DRAW ─────────────────────────────────────
function draw() {
  if (!ctx || !W || !H) return;
  ctx.clearRect(0, 0, W, H);

  const yi = G.year;
  drawForestBG(yi);
  drawTrail(yi);
  drawTaskZone();
  drawGhosts();
  drawWalker();
  drawProgressBar();
}

// ─── FOREST BACKGROUND ───────────────────────
function drawForestBG(yi) {
  // Sky gradient
  const skyPals = [
    ['#0a1f06','#132e0a','#1a4510'],  // freshman — deep green
    ['#1a1006','#2e1e08','#4a3010'],  // sophomore — amber dusk
    ['#04080f','#080e20','#0d1535'],  // junior — midnight blue
    ['#08040f','#140820','#221035'],  // senior — deep purple
  ];
  const [s1,s2,s3] = skyPals[yi];
  const sky = ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0, s1);
  sky.addColorStop(0.55, s2);
  sky.addColorStop(1, s3);
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,W,H);

  // Moon / sun
  drawCelestial(yi);

  // Far background trees (silhouette layer 1 — farthest)
  drawTreeLayer(yi, 0.18, 0.28, H*0.42, 0.06, 40, 14);
  // Mid trees (layer 2)
  drawTreeLayer(yi, 0.35, 0.45, H*0.52, 0.12, 28, 10);
  // Foreground path dirt
  drawGroundFill(yi);
  // Near trees flanking (layer 3 — closest, either side)
  drawForegroundTrees(yi);
  // Fireflies / stars
  drawAmbient(yi);
  // Ground fog strip
  drawFog(yi);
}

function drawCelestial(yi) {
  // Glowing moon (all years) or colored disc
  const cx = W * 0.8, cy = H * 0.14, r = Math.min(W,H) * 0.055;
  const moonColors = [
    {inner:'#fffde0',outer:'rgba(255,253,200,0)'},  // fresh — silver moon
    {inner:'#ffe8a0',outer:'rgba(255,220,100,0)'},  // soph — amber moon
    {inner:'#a0c8ff',outer:'rgba(100,160,255,0)'},  // junior — blue moon
    {inner:'#e0a0ff',outer:'rgba(180,80,255,0)'},   // senior — purple moon
  ];
  const mc = moonColors[yi];
  const mg = ctx.createRadialGradient(cx,cy,0,cx,cy,r*2.5);
  mg.addColorStop(0, mc.inner);
  mg.addColorStop(0.4, mc.inner);
  mg.addColorStop(1, mc.outer);
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(cx,cy,r*2.5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = mc.inner;
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill();
}

function drawTreeLayer(yi, alphaMin, alphaMax, horizY, heightFrac, count, spread) {
  // Silhouette trees in a horizontal band
  const treeColors = [
    '#1a4d10','#3a6818','#2d5a14',  // green
    '#4a3808','#6a5010','#5a4210',  // amber
    '#0d1540','#182258','#101840',  // blue
    '#200840','#301058','#280e50',  // purple
  ][yi * 3] || '#1a4d10';

  for (let i = 0; i < count; i++) {
    const seed = i * 137.5 + yi * 1000;
    const x = ((Math.sin(seed) * 0.5 + 0.5)) * W;
    const treeH = H * heightFrac * (0.7 + (Math.abs(Math.cos(seed*1.3)) * 0.6));
    const treeW = treeH * 0.55;
    const alpha = alphaMin + Math.abs(Math.sin(seed*0.7)) * (alphaMax - alphaMin);

    ctx.globalAlpha = alpha;

    // Triangle tree crown
    ctx.fillStyle = ['#1a4d10','#1a4d10','#2d5a14','#3a6818'][i%4] || treeColors;
    ctx.beginPath();
    ctx.moveTo(x, horizY - treeH);
    ctx.lineTo(x - treeW/2, horizY);
    ctx.lineTo(x + treeW/2, horizY);
    ctx.closePath(); ctx.fill();

    // Second smaller crown
    ctx.beginPath();
    ctx.moveTo(x, horizY - treeH * 1.15);
    ctx.lineTo(x - treeW*0.35, horizY - treeH*0.6);
    ctx.lineTo(x + treeW*0.35, horizY - treeH*0.6);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawGroundFill(yi) {
  // Ground plane below trail
  const groundColors = [
    ['#0d2a08','#07150430'],
    ['#2a1a06','#150d0330'],
    ['#060e28','#030715'],
    ['#0e0620','#060310'],
  ];
  const [gc] = groundColors[yi];
  const gg = ctx.createLinearGradient(0, H*0.6, 0, H);
  gg.addColorStop(0, 'rgba(0,0,0,0)');
  gg.addColorStop(0.3, gc);
  gg.addColorStop(1, '#000');
  ctx.fillStyle = gg;
  ctx.fillRect(0, H*0.5, W, H);
}

function drawForegroundTrees(yi) {
  // Close trees framing left and right edges — tall, only partly visible
  const fgTreeDefs = [
    {color:'#0f3008', glowColor:'rgba(45,90,27,0.18)'},
    {color:'#3a2006', glowColor:'rgba(100,70,10,0.18)'},
    {color:'#070d28', glowColor:'rgba(20,40,100,0.18)'},
    {color:'#150828', glowColor:'rgba(60,20,100,0.18)'},
  ];
  const ft = fgTreeDefs[yi];

  const fgTrees = [
    {x:-0.02, baseY:0.95, h:0.82, w:0.09},
    {x:0.03,  baseY:1.0,  h:0.75, w:0.07},
    {x:0.09,  baseY:0.98, h:0.88, w:0.08},
    {x:0.91,  baseY:0.95, h:0.80, w:0.09},
    {x:0.96,  baseY:1.0,  h:0.72, w:0.07},
    {x:1.02,  baseY:0.98, h:0.85, w:0.08},
  ];

  fgTrees.forEach(t => {
    const x = t.x * W, by = t.baseY * H;
    const th = t.h * H, tw = t.w * W;

    // Glow aura
    const grd = ctx.createRadialGradient(x, by - th*0.5, tw*0.2, x, by - th*0.5, tw*2);
    grd.addColorStop(0, ft.glowColor);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(x - tw*2, by - th, tw*4, th);

    // Trunk
    ctx.fillStyle = '#2a1508';
    ctx.fillRect(x - tw*0.07, by - th*0.3, tw*0.14, th*0.32);

    // Multiple layered crowns
    for (let layer = 0; layer < 3; layer++) {
      const lh = th * (0.55 - layer * 0.15);
      const lw = tw * (1.0 - layer * 0.2);
      const ly = by - th * 0.28 - layer * th * 0.22;
      ctx.fillStyle = ft.color;
      ctx.globalAlpha = 0.9 - layer * 0.15;
      ctx.beginPath();
      ctx.moveTo(x, ly - lh);
      ctx.lineTo(x - lw/2, ly);
      ctx.lineTo(x + lw/2, ly);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  });
}

function drawAmbient(yi) {
  // Fireflies (freshman/sophomore) or stars (junior/senior)
  const count = 18;
  for (let i = 0; i < count; i++) {
    const seed = i * 73.1 + frame * 0.012;
    const x = W * ((Math.sin(seed * 1.7 + i) * 0.5 + 0.5) * 0.85 + 0.07);
    const y = H * ((Math.cos(seed * 1.3 + i * 0.5) * 0.5 + 0.5) * 0.55 + 0.05);
    const alpha = (Math.sin(frame * 0.04 + i * 1.1) * 0.5 + 0.5) * 0.85;
    const r = yi < 2 ? 2 : 1.5;

    const colors = ['#ffe066','#ffcc44','#aaddff','#cc88ff'];
    ctx.fillStyle = colors[yi];
    ctx.globalAlpha = alpha;
    ctx.shadowColor = colors[yi]; ctx.shadowBlur = yi < 2 ? 10 : 6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI*2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  ctx.globalAlpha = 1;
}

function drawFog(yi) {
  // Ground fog at the base
  const fogColors = [
    'rgba(45,90,27,0.18)',
    'rgba(100,70,10,0.18)',
    'rgba(20,40,100,0.22)',
    'rgba(60,20,100,0.22)',
  ];
  const fg = ctx.createLinearGradient(0, H*0.72, 0, H*0.92);
  fg.addColorStop(0, 'rgba(0,0,0,0)');
  fg.addColorStop(0.5, fogColors[yi]);
  fg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(0, H*0.72, W, H*0.2);
}

// ─── TRAIL ────────────────────────────────────
function drawTrail(yi) {
  // Outer edge (lighter, worn dirt)
  const outerC = ['#8a6030','#b08040','#405080','#604090'][yi];
  const innerC = ['#3a2010','#5a3818','#182038','#300c50'][yi];

  // ── Year-specific thematic decorations FIRST (drawn behind trail) ──
  if (yi === 1) {
    const baseY = H * 0.91;
    ctx.save();

    function drawMountainLayer(yOffset, xScale, color, alpha) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = W * (0.06 + t * 0.88) * xScale + W * (1 - xScale) * 0.5;
        const hillAmt = Math.sin(t * Math.PI * 0.95) * H * 0.52;
        const y = (H * 0.80 - hillAmt) + yOffset;
        if (i === 0) { ctx.moveTo(x, baseY); ctx.lineTo(x, y); }
        else ctx.lineTo(x, y);
      }
      ctx.lineTo(W * (0.06 + 0.88) * xScale + W * (1 - xScale) * 0.5, baseY);
      ctx.closePath(); ctx.fill();
    }

    // Layer 1 — dark navy mountain body
    drawMountainLayer(0, 1.0, '#1a2e4a', 0.92);

    // Layer 2 — snow cap: smooth band near the top of the arch
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = '#d8eaff';
    ctx.beginPath();
    const snowStart = 0.30, snowEnd = 0.64, snowSteps = 50;
    for (let i = 0; i <= snowSteps; i++) {
      const t = snowStart + (i / snowSteps) * (snowEnd - snowStart);
      const x = W * (0.06 + t * 0.88);
      const hillAmt = Math.sin(t * Math.PI * 0.95) * H * 0.52;
      const y = H * 0.80 - hillAmt;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let i = snowSteps; i >= 0; i--) {
      const t = snowStart + (i / snowSteps) * (snowEnd - snowStart);
      const x = W * (0.06 + t * 0.88);
      const hillAmt = Math.sin(t * Math.PI * 0.95) * H * 0.52;
      const y = H * 0.80 - hillAmt + H * 0.10;
      ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();

    ctx.restore();
  } else if (yi === 2) {
    // Spiral — draw faint orbit rings to hint at the spiral shape
    const cx = W * 0.5, cy = H * 0.48;
    ctx.save();
    [0.38, 0.26, 0.14].forEach((r, i) => {
      ctx.globalAlpha = 0.07 + i * 0.03;
      ctx.strokeStyle = '#cc88ff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 12]);
      ctx.beginPath(); ctx.arc(cx, cy, r * W * 0.85, 0, Math.PI*2); ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();
  } else if (yi === 3) {
    // Roller coaster — draw faint support struts beneath the hills
    ctx.save();
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const rx = trailX(t), ry = trailY(t);
      ctx.globalAlpha = 0.10;
      ctx.strokeStyle = '#ff8844';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx, H * 0.88); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function strokeTrail(lw, color) {
    ctx.beginPath();
    for (let t = 0; t <= 1; t += 0.008) {
      const x = trailX(t), y = trailY(t);
      t === 0 ? ctx.moveTo(x,y) : ctx.lineTo(x,y);
    }
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }

  strokeTrail(42, outerC);
  strokeTrail(28, innerC);

  // Dashed center line
  ctx.setLineDash([10,14]);
  ctx.strokeStyle = 'rgba(255,210,100,0.18)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let t=0;t<=1;t+=0.008){const x=trailX(t),y=trailY(t);t===0?ctx.moveTo(x,y):ctx.lineTo(x,y);}
  ctx.stroke();
  ctx.setLineDash([]);

  // START marker
  const sx = trailX(0), sy = trailY(0);
  ctx.fillStyle = 'rgba(255,210,80,0.9)';
  ctx.font = 'bold 11px "Cinzel",serif'; ctx.textAlign = 'center';
  ctx.fillText('START', sx, sy - 26); ctx.textAlign = 'left';

  // Milestone dots
  [0.25, 0.5].forEach(t => {
    const mx = trailX(t), my = trailY(t);
    ctx.beginPath(); ctx.arc(mx,my,4,0,Math.PI*2);
    ctx.fillStyle = 'rgba(255,210,80,0.45)'; ctx.fill();
  });

  // Labels drawn on top of trail
  if (yi === 1) {
    const pk = 0.47;
    const px = trailX(pk), py = trailY(pk);
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#e8f4ff';
    ctx.font = 'bold 14px "Cinzel",serif'; ctx.textAlign = 'center';
    ctx.shadowColor = '#000a20'; ctx.shadowBlur = 8;
    ctx.fillText('⛰️ SUMMIT', px, py - H*0.07);
    ctx.shadowBlur = 0;
    ctx.restore();
  } else if (yi === 2) {
    const cx = W * 0.5, cy = H * 0.48;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#cc88ff';
    ctx.font = 'bold 12px "Cinzel",serif'; ctx.textAlign = 'center';
    ctx.fillText('🌀 THE SPIRAL', cx, cy - W*0.38*0.85 - 14);
    ctx.restore();
  } else if (yi === 3) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#ff8844';
    ctx.font = 'bold 12px "Cinzel",serif'; ctx.textAlign = 'center';
    ctx.fillText('🎢 THE COASTER', W * 0.5, H * 0.15);
    ctx.restore();
  }
}

// ─── TASK ZONE ────────────────────────────────
function drawTaskZone() {
  const tx = trailX(TRIGGER), ty = trailY(TRIGGER);
  const pulse = Math.sin(frame * 0.08) * 0.4 + 0.6;

  // Outer glow
  const grd = ctx.createRadialGradient(tx,ty,10,tx,ty,60);
  grd.addColorStop(0, `rgba(255,220,60,${0.55*pulse})`);
  grd.addColorStop(1, 'rgba(255,220,60,0)');
  ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(tx,ty,60,0,Math.PI*2); ctx.fill();

  // Inner circle
  ctx.beginPath(); ctx.arc(tx,ty,22,0,Math.PI*2);
  ctx.fillStyle = `rgba(255,200,40,${0.22*pulse})`; ctx.fill();
  ctx.strokeStyle = `rgba(255,220,70,${0.95*pulse})`; ctx.lineWidth = 3; ctx.stroke();

  // Icon
  ctx.font = '22px serif'; ctx.textAlign = 'center';
  ctx.fillText('⚡', tx, ty+9);

  // Label
  ctx.fillStyle = `rgba(255,230,100,${pulse})`;
  ctx.font = `bold 11px "Cinzel",serif`;
  ctx.fillText('TASK ZONE', tx, ty - 32);
  ctx.textAlign = 'left';
}

// ─── CHARACTERS ───────────────────────────────
function drawGhosts() {
  G.players.forEach((p, pi) => {
    if (pi === G.walkerIdx) return;
    const t = G.trailSnap[pi] || 0;
    drawChar(trailX(t), trailY(t), p, 0.38, false);
  });
}

function drawWalker() {
  if (G.phase !== 'walking' && G.phase !== 'event') return;
  const p = G.players[G.walkerIdx];
  if (!p) return;
  const x = trailX(G.walkerT), y = trailY(G.walkerT);
  const moving = !!(KEYS['ArrowRight']||KEYS['d']||KEYS['D']||KEYS['ArrowLeft']||KEYS['a']||KEYS['A']);
  drawChar(x, y, p, 1, moving);

  // "you" arrow above
  const pulse = Math.sin(frame*0.1)*0.35+0.65;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = p.color;
  ctx.font = '14px serif'; ctx.textAlign='center';
  ctx.fillText('▼', x, y-44);
  ctx.globalAlpha = 1; ctx.textAlign='left';
}

function drawChar(x, y, p, alpha, moving) {
  ctx.save();
  ctx.globalAlpha = alpha;

  const bob = moving ? Math.abs(Math.sin(frame*0.28)) * 7 : 0;
  const cy  = y - 26 - bob;

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath(); ctx.ellipse(x, y+5, 16, 5, 0, 0, Math.PI*2); ctx.fill();

  // Glow halo
  ctx.shadowColor = p.color; ctx.shadowBlur = 20;
  ctx.font = '34px serif'; ctx.textAlign='center';
  ctx.fillText(p.avatar, x, cy);
  ctx.shadowBlur = 0;

  // Name tag
  const nm = p.name.length > 8 ? p.name.slice(0,7)+'…' : p.name;
  const tw = nm.length * 6.2 + 10;
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.beginPath(); ctx.roundRect(x-tw/2, cy-26, tw, 15, 3); ctx.fill();
  ctx.fillStyle = p.color;
  ctx.font = 'bold 9px "Cinzel",serif'; ctx.textAlign='center';
  ctx.fillText(nm, x, cy-14);

  // Points badge
  ctx.fillStyle = 'rgba(255,200,50,0.95)';
  ctx.beginPath(); ctx.arc(x+17, cy-28, 10, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = '#1a0a00';
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText(p.points||0, x+17, cy-24);

  ctx.textAlign='left';
  ctx.restore();
}

// ─── PROGRESS BAR ─────────────────────────────
function drawProgressBar() {
  if (G.phase !== 'walking') return;
  const bx = W*0.15, by = H - 28, bw = W*0.7, bh = 10;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 5); ctx.fill();
  const p = G.players[G.walkerIdx];
  const fillW = bw * Math.min(G.walkerT / TRIGGER, 1);
  const fg = ctx.createLinearGradient(bx,0,bx+bw,0);
  fg.addColorStop(0, p.color+'aa');
  fg.addColorStop(1, p.color);
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.roundRect(bx, by, fillW, bh, 5); ctx.fill();

  // Task zone marker
  const mrkX = bx + bw * 1.0;
  ctx.fillStyle = 'rgba(255,220,60,0.9)';
  ctx.font = '11px serif'; ctx.textAlign='center';
  ctx.fillText('⚡', mrkX - bw*0.22, by+9);
  ctx.textAlign='left';

  // Label
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '9px "Cinzel",serif'; ctx.textAlign='center';
  ctx.fillText('TRAIL PROGRESS', W/2, by-5);
  ctx.textAlign='left';
}

// ─── SCENARIO / CHOICE ───────────────────────
function showScenario(walkerPi) {
  const {playerIndex, scenario} = G.scenQueue[walkerPi];
  const p   = G.players[playerIndex];
  const ch  = CHAPTERS[G.year];

  document.getElementById('ev-badge').textContent     = ch.title;
  document.getElementById('ev-badge').style.background = p.color;
  document.getElementById('ev-pname').textContent     = `${p.avatar} ${p.name}'s Task`;
  document.getElementById('ev-scene').textContent     = scenario.scene;
  document.getElementById('ev-title').textContent     = scenario.title;
  document.getElementById('ev-text').textContent      = scenario.text;

  const cd = document.getElementById('ev-choices');
  cd.innerHTML = '';
  scenario.choices.forEach(c => {
    const btn = document.createElement('button');
    btn.className = 'choice';
    btn.innerHTML = `<span class="choice-ico">${c.icon}</span>
      <span class="choice-txt">${c.text}
        <div class="choice-tags">
          ${c.tags.map(t=>`<span class="tag ${t.startsWith('+')?'pos':'neg'}">${t}</span>`).join('')}
        </div>
      </span>`;
    btn.onclick = () => handleChoice(playerIndex, c);
    cd.appendChild(btn);
  });

  document.getElementById('ev-overlay').classList.remove('hidden');
}

function handleChoice(pi, choice) {
  const p = G.players[pi];

  // Apply stat effects — track gains AND losses separately
  let gained = 0;
  let lost = 0;
  let hitZero = false;
  let zeroStat = '';

  for (const [stat, delta] of Object.entries(choice.effects)) {
    const before = p.stats[stat] || 50;
    const after = Math.max(0, Math.min(100, before + delta));
    p.stats[stat] = after;
    if (delta > 0) gained += delta;
    if (delta < 0) lost += Math.abs(delta);
    if (after === 0 && before > 0) { hitZero = true; zeroStat = stat; }
  }

  // Points: gains always apply, losses only ~1 in 5 times
  const ptGain = Math.round(gained * 5);
  const ptLoss = Math.random() < 0.20 ? Math.round(lost * 8) : 0;
  const netPts = ptGain - ptLoss;
  p.points = Math.max(0, (p.points || 0) + netPts);
  p.choiceHistory.push(choice.text.slice(0, 40));

  // Show points popup — red if negative
  ptsPopup(netPts, netPts >= 0 ? p.color : '#ff4444');
  renderHUD();
  document.getElementById('ev-overlay').classList.add('hidden');
  G.phase = 'idle';

  // Check elimination — any stat at 0 = eliminated
  if (hitZero) {
    p.eliminated = true;
    setTimeout(() => showElimination(pi, zeroStat, () => {
      const next = G.walkerIdx + 1;
      if (next < G.playerCount) setTimeout(() => showWalkBanner(next), 400);
      else setTimeout(() => endYear(), 400);
    }), 300);
    return;
  }

  const next = G.walkerIdx + 1;
  if (next < G.playerCount) {
    setTimeout(() => showWalkBanner(next), 700);
  } else {
    setTimeout(() => endYear(), 700);
  }
}

function showElimination(pi, zeroStat, cb) {
  const p = G.players[pi];
  const statNames = { academics: 'Academics', social: 'Social', ambition: 'Ambition', wellbeing: 'Well-being' };
  const msgs = {
    academics: "Your GPA flatlined. You stopped showing up, stopped turning things in, and the school basically forgot you existed.",
    social: "You burned every bridge. Nobody texts back anymore. The lunch table has exactly zero seats saved for you.",
    ambition: "You gave up on everything. No goals, no plans, just vibes. Unfortunately vibes don't graduate.",
    wellbeing: "You completely cooked yourself. Your body just shut down. The nurse's office became your second home.",
  };
  const ov = document.getElementById('elimination-overlay');
  document.getElementById('elim-name').textContent = `${p.avatar} ${p.name}`;
  document.getElementById('elim-name').style.color = p.color;
  document.getElementById('elim-stat').textContent = `${statNames[zeroStat] || zeroStat} hit zero`;
  document.getElementById('elim-msg').textContent = msgs[zeroStat] || "You didn't make it.";
  ov.classList.remove('hidden');
  document.getElementById('elim-btn').onclick = () => {
    ov.classList.add('hidden');
    cb();
  };
}

function ptsPopup(pts, color) {
  const d = document.createElement('div');
  d.className = 'pts-pop';
  d.style.cssText = `color:${color};left:50%;top:38%`;
  d.textContent = pts >= 0 ? `+${pts} pts` : `${pts} pts`;
  document.getElementById('screen-game').appendChild(d);
  setTimeout(()=>d.remove(), 1900);
}

// ─── RANDOM EVENTS ────────────────────────────
function maybeRandom(cb) {
  if (!G.randFired && Math.random() < 0.33) {
    G.randFired = true;
    const ev = RANDOM_EVENTS[Math.floor(Math.random()*RANDOM_EVENTS.length)];
    // Apply to all non-eliminated players at 1.5x strength
    G.players.forEach(p => {
      if (p.eliminated) return;
      let evGained = 0, evLost = 0;
      for (const [stat, d] of Object.entries(ev.effects)) {
        const before = p.stats[stat] || 50;
        const scaled = Math.round(d * 1.5);
        const after = Math.max(0, Math.min(100, before + scaled));
        p.stats[stat] = after;
        if (scaled > 0) evGained += scaled;
        if (scaled < 0) evLost += Math.abs(scaled);
        if (after === 0 && before > 0) p.eliminated = true;
      }
      // Proportional points per player — same formula as task choices
      const evNetPts = Math.round(evGained * 5) - (Math.random() < 0.20 ? Math.round(evLost * 8) : 0);
      p.points = Math.max(0, (p.points || 0) + evNetPts);
    });
    renderHUD();
    document.getElementById('rnd-star').textContent  = ev.star;
    document.getElementById('rnd-title').textContent = ev.title;
    document.getElementById('rnd-text').textContent  = ev.text;
    document.getElementById('rnd-fx').textContent    = ev.effectText + ' (x1.5 this round)';
    document.getElementById('rnd-overlay').classList.remove('hidden');
    G.phase   = 'rnd';
    G.randCb  = cb;
  } else {
    cb();
  }
}

function dismissRandom() {
  document.getElementById('rnd-overlay').classList.add('hidden');
  G.phase = 'walking'; // re-enable loop phase so draw keeps running
  if (G.randCb) { G.randCb(); G.randCb = null; }
}

// ─── END YEAR ─────────────────────────────────
function endYear() {
  stopLoop();
  const ch  = CHAPTERS[G.year];
  const nxt = CHAPTERS[G.year+1];

  if (nxt) {
    document.getElementById('trans-yr').textContent    = `✦ ${ch.theme} Complete ✦`;
    document.getElementById('trans-ch').textContent    = nxt.title;
    document.getElementById('trans-name').textContent  = `"${nxt.name}"`;
    document.getElementById('trans-quote').textContent = nxt.quote;
    document.getElementById('trans-bg').style.background = nxt.transitionBg;
    document.getElementById('trans-btn').textContent   = 'Onward ➜';
    document.getElementById('trans-btn').onclick       = nextYear;
  } else {
    document.getElementById('trans-yr').textContent    = '✦ Senior Year Complete ✦';
    document.getElementById('trans-ch').textContent    = '🏰 The Gate Opens';
    document.getElementById('trans-name').textContent  = '"Your story is written."';
    document.getElementById('trans-quote').textContent = '"Four years. Four chapters. One extraordinary journey."';
    document.getElementById('trans-bg').style.background = 'linear-gradient(135deg,#08031a,#2a0a4d)';
    document.getElementById('trans-btn').textContent   = '✦ See Your Destiny ✦';
    document.getElementById('trans-btn').onclick       = showEnding;
  }
  renderTransStats();
  // Flash a meme before showing the transition screen
  showMeme(() => showScreen('screen-transition'));
}

function renderTransStats() {
  const c = document.getElementById('trans-stats');
  c.innerHTML = '';
  const sorted = [...G.players].sort((a,b)=>(b.points||0)-(a.points||0));
  const medals = ['🥇','🥈','🥉','🎖️'];
  sorted.forEach((p,r) => {
    const card = document.createElement('div');
    card.className = 'ts-card';
    card.innerHTML = `
      <div class="ts-pname" style="color:${p.color}">${medals[r]||''} ${p.avatar} ${p.name}</div>
      <div><span class="ts-pts">${p.points||0} pts</span></div>
      ${tsBar('📚',p.stats.academics,'c-acad')}
      ${tsBar('🤝',p.stats.social,'c-soc')}
      ${tsBar('🔥',p.stats.ambition,'c-amb')}
      ${tsBar('💚',p.stats.wellbeing,'c-wb')}`;
    c.appendChild(card);
  });
}
function tsBar(ico,val,cls){
  return `<div class="ts-br">
    <span class="ts-lbl">${ico}</span>
    <div class="ts-bg"><div class="ts-bar ${cls}" style="width:${val}%"></div></div>
    <span class="ts-val">${val}</span>
  </div>`;
}

function nextYear() {
  G.year++;
  if (G.year >= CHAPTERS.length) { showEnding(); return; }
  goMap();
}

// ─── HUD ──────────────────────────────────────
function renderHUD() {
  const c = document.getElementById('hud-players');
  c.innerHTML = '';
  G.players.forEach((p,pi) => {
    const active  = pi===G.walkerIdx && G.phase==='walking';
    const isOut   = !!p.eliminated;
    const card    = document.createElement('div');
    card.className = 'hud-card' + (active?' active':'');
    if (active) card.style.borderColor = p.color;
    if (isOut)  card.style.cssText = 'opacity:0.35;filter:grayscale(0.8);border-color:#555';
    card.innerHTML = `
      <div class="hud-pname" style="color:${isOut ? '#888' : p.color}">${isOut ? '💀' : p.avatar} ${p.name} <span class="hud-pts">${isOut ? 'OUT' : '✦'+(p.points||0)}</span></div>
      ${hudBar('📚',p.stats.academics,'c-acad')}
      ${hudBar('🤝',p.stats.social,'c-soc')}
      ${hudBar('🔥',p.stats.ambition,'c-amb')}
      ${hudBar('💚',p.stats.wellbeing,'c-wb')}`;
    c.appendChild(card);
  });
}
function hudBar(ico,val,cls){
  return `<div class="hud-bar-row">
    <span class="hud-lbl">${ico}</span>
    <div class="hud-bg"><div class="hud-fill ${cls}" style="width:${val}%"></div></div>
  </div>`;
}

// ─── ENDING ───────────────────────────────────
function showEnding() {
  stopLoop();
  const w = document.getElementById('end-wrap');
  w.innerHTML = '';

  const survivors  = G.players.filter(p => !p.eliminated);
  const eliminated = G.players.filter(p => p.eliminated);
  const anyAlive   = survivors.length > 0;

  // Header
  w.innerHTML += `<div class="end-hdr">
    <div class="end-congrats">${anyAlive ? '✦ Congratulations, Graduates ✦' : '💀 Nobody Made It'}</div>
    <div class="end-title">${anyAlive ? 'The Gate of Destiny Opens' : 'The Forest Won'}</div>
    <div class="end-sub">${anyAlive ? 'Your four-year fairytale is complete.' : 'Everyone got eliminated. That\'s actually impressive.'}</div>
  </div>`;

  // Leaderboard — survivors ranked by points, eliminated shown at bottom in grey
  const sortedSurvivors  = [...survivors].sort((a,b) => (b.points||0) - (a.points||0));
  const allRanked        = [...sortedSurvivors, ...eliminated];
  const maxPts = Math.max(1, sortedSurvivors[0]?.points || 1);
  const medals = ['🥇','🥈','🥉','🎖️'];

  let lb = `<div class="lb">
    <div class="lb-title">Final Leaderboard</div>
    <div class="lb-sub">Points earned through choices and resilience on the trail</div>
    <div class="lb-rows">`;

  allRanked.forEach((p, r) => {
    const isOut = !!p.eliminated;
    const pct   = isOut ? 0 : ((p.points || 0) / maxPts) * 100;
    const rank  = isOut ? '💀' : (medals[r] || r + 1);
    lb += `<div class="lb-row" style="animation-delay:${r*0.1}s;${isOut ? 'opacity:0.45;filter:grayscale(0.7)' : ''}">
      <div class="lb-rank">${rank}</div>
      <div class="lb-av" style="color:${p.color};text-shadow:0 0 10px ${p.color}">${p.avatar}</div>
      <div class="lb-nm" style="color:${p.color}">${p.name}<br><span class="lb-chnm">${isOut ? 'ELIMINATED' : (p.charName||'')}</span></div>
      <div class="lb-bw"><div class="lb-bar" style="width:${pct}%;background:${isOut ? '#555' : p.color}"></div></div>
      <div class="lb-sc" style="${isOut ? 'color:#666' : ''}">${p.points||0}<span> pts</span></div>
    </div>`;
  });
  lb += `</div></div>`;
  w.innerHTML += lb;

  // Player ending cards
  let cards = '<div class="end-players">';
  G.players.forEach((p, i) => {
    const isOut = !!p.eliminated;
    const e = isOut ? {
      emoji: '💀',
      title: 'Didn\'t Make It',
      story: 'You got eliminated before graduation. One stat hit zero and that was it. No diploma, no time capsule, just a lesson learned the hard way.'
    } : determineEnding(p.stats);

    cards += `<div class="ep-card" style="animation-delay:${i*0.12}s;border-color:${isOut ? '#ff444455' : p.color+'55'};${isOut ? 'opacity:0.6;filter:grayscale(0.5)' : ''}">
      <div class="ep-emo">${e.emoji}</div>
      <div class="ep-nm" style="color:${isOut ? '#ff4444' : p.color}">${p.avatar} ${p.name}</div>
      <div class="ep-chnm">${isOut ? '— ELIMINATED —' : (p.charName||'')}</div>
      <div class="ep-ending">${e.title}</div>
      <div class="ep-story">${e.story}</div>
      <div class="ep-pts" style="color:${isOut ? '#ff4444' : p.color}">✦ ${p.points||0} points</div>
      <div class="ep-stats">
        ${epBar('📚',p.stats.academics,'c-acad')}
        ${epBar('🤝',p.stats.social,'c-soc')}
        ${epBar('🔥',p.stats.ambition,'c-amb')}
        ${epBar('💚',p.stats.wellbeing,'c-wb')}
      </div>
    </div>`;
  });
  cards += '</div>';
  w.innerHTML += cards;

  w.innerHTML += `<div class="end-again">
    <p style="color:rgba(245,230,200,.55);font-style:italic;margin-bottom:14px">"Every ending is the beginning of another story."</p>
    <button class="btn" onclick="location.reload()">Play Again</button>
    <button class="btn ghost" onclick="showScreen('screen-title')">Title Screen</button>
  </div>`;

  showScreen('screen-ending');
}
function epBar(ico,val,cls){
  return `<div class="ep-sr">
    <span class="ep-sl">${ico}</span>
    <div class="ep-sbg"><div class="ep-sb ${cls}" style="width:${val}%"></div></div>
    <span class="ep-sv">${val}</span>
  </div>`;
}
