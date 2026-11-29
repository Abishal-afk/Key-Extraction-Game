const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Top HUD Elements
const stageNumEl = document.getElementById("stage-num");
const hpTextEl = document.getElementById("hp-text");
const hpFillEl = document.getElementById("hp-fill");
const shieldTextEl = document.getElementById("shield-text");
const shieldFillEl = document.getElementById("shield-fill");
const objectiveTextEl = document.getElementById("objective-text");
const pauseBtn = document.getElementById("pause-btn");
const retryBtn = document.getElementById("retry-btn");
const restartBtn = document.getElementById("restart-btn");

// Bottom Dashboard Elements
const slot1El = document.getElementById("slot-1");
const slot2El = document.getElementById("slot-2");
const railgunAmmoTextEl = document.getElementById("railgun-ammo-text");
const dashFillEl = document.getElementById("dash-fill");
const overdriveCardEl = document.getElementById("overdrive-card");
const overdrivePctEl = document.getElementById("overdrive-pct");
const overdriveFillEl = document.getElementById("overdrive-fill");

// ==========================================
// 1. WEB AUDIO SYNTHESIZER
// ==========================================
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

const SoundFX = {
  playTone(freq, endFreq, duration, type = "sawtooth", volume = 0.08) {
    ensureAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), audioCtx.currentTime + duration);

    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  },
  shoot(isOverdrive, isRailgun) {
    if (isRailgun) {
      this.playTone(960, 110, 0.18, "sawtooth", 0.11);
      this.playTone(320, 60, 0.16, "square", 0.07);
    } else if (isOverdrive) {
      this.playTone(780, 140, 0.11, "sawtooth", 0.09);
    } else {
      this.playTone(420, 95, 0.08, "square", 0.06);
    }
  },
  enemyShoot() {
    this.playTone(240, 75, 0.1, "sawtooth", 0.04);
  },
  hit() {
    this.playTone(160, 50, 0.06, "triangle", 0.07);
  },
  shieldBlock() {
    this.playTone(620, 920, 0.12, "sine", 0.08);
  },
  pickup() {
    this.playTone(440, 880, 0.16, "sine", 0.09);
  },
  ammoReload() {
    this.playTone(330, 660, 0.1, "square", 0.08);
    setTimeout(() => this.playTone(660, 990, 0.12, "square", 0.08), 80);
  },
  switchGun() {
    this.playTone(520, 700, 0.06, "triangle", 0.06);
  },
  overdrive() {
    this.playTone(220, 980, 0.35, "sawtooth", 0.11);
  },
  keySpawn() {
    this.playTone(523, 1046, 0.4, "triangle", 0.1);
  },
  stageClear() {
    this.playTone(440, 880, 0.25, "sine", 0.1);
    setTimeout(() => this.playTone(554, 1108, 0.35, "sine", 0.1), 120);
  }
};

// ==========================================
// 2. STAGE CONFIGURATIONS (3 ESCALATING LEVELS)
// ==========================================
const STAGES = [
  {
    name: "SECTOR 01: OUTPOST",
    playerStart: { x: 85, y: 300 },
    keyPos: { x: 505, y: 300 },
    destPos: { x: 815, y: 300 },
    walls: [
      { x: 240, y: 95, w: 30, h: 165 },
      { x: 240, y: 340, w: 30, h: 165 },
      { x: 440, y: 195, w: 130, h: 30 },
      { x: 440, y: 375, w: 130, h: 30 },
      { x: 665, y: 115, w: 30, h: 370 }
    ],
    enemies: [
      { type: "TROOPER", x: 355, y: 130, startY: 130, endY: 250, dir: 1 },
      { type: "TROOPER", x: 355, y: 470, startY: 350, endY: 470, dir: -1 },
      { type: "ENFORCER", x: 505, y: 300, startY: 265, endY: 335, dir: 1 },
      { type: "TROOPER", x: 780, y: 150, startY: 130, endY: 240, dir: 1 },
      { type: "TROOPER", x: 780, y: 450, startY: 360, endY: 470, dir: -1 }
    ],
    lasers: [
      { x: 605, y: 40, w: 8, h: 220, cycleOffset: 0 },
      { x: 605, y: 340, w: 8, h: 220, cycleOffset: Math.PI }
    ]
  },
  {
    name: "SECTOR 02: SECURITY VAULT",
    playerStart: { x: 80, y: 100 },
    keyPos: { x: 450, y: 300 },
    destPos: { x: 820, y: 500 },
    walls: [
      { x: 190, y: 0, w: 30, h: 230 },
      { x: 190, y: 350, w: 30, h: 250 },
      { x: 360, y: 140, w: 180, h: 30 },
      { x: 360, y: 430, w: 180, h: 30 },
      { x: 660, y: 0, w: 30, h: 240 },
      { x: 660, y: 360, w: 30, h: 240 }
    ],
    enemies: [
      { type: "TROOPER", x: 290, y: 110, startY: 90, endY: 240, dir: 1 },
      { type: "ENFORCER", x: 290, y: 480, startY: 370, endY: 510, dir: -1 },
      { type: "ENFORCER", x: 450, y: 300, startY: 230, endY: 370, dir: 1 },
      { type: "TROOPER", x: 590, y: 150, startY: 110, endY: 260, dir: 1 },
      { type: "ENFORCER", x: 770, y: 200, startY: 120, endY: 320, dir: 1 },
      { type: "TROOPER", x: 770, y: 450, startY: 360, endY: 520, dir: -1 }
    ],
    lasers: [
      { x: 310, y: 170, w: 8, h: 260, cycleOffset: 0 },
      { x: 580, y: 170, w: 8, h: 260, cycleOffset: Math.PI }
    ]
  },
  {
    name: "SECTOR 03: COMMAND CORE",
    playerStart: { x: 85, y: 300 },
    keyPos: { x: 610, y: 300 },
    destPos: { x: 825, y: 300 },
    walls: [
      { x: 210, y: 120, w: 30, h: 130 },
      { x: 210, y: 350, w: 30, h: 130 },
      { x: 390, y: 70, w: 30, h: 160 },
      { x: 390, y: 370, w: 30, h: 160 },
      { x: 530, y: 210, w: 150, h: 28 },
      { x: 530, y: 362, w: 150, h: 28 },
      { x: 735, y: 110, w: 30, h: 140 },
      { x: 735, y: 350, w: 30, h: 140 }
    ],
    enemies: [
      { type: "ENFORCER", x: 305, y: 160, startY: 100, endY: 250, dir: 1 },
      { type: "ENFORCER", x: 305, y: 440, startY: 350, endY: 500, dir: -1 },
      { type: "TROOPER", x: 465, y: 140, startY: 90, endY: 240, dir: 1 },
      { type: "TROOPER", x: 465, y: 460, startY: 360, endY: 510, dir: -1 },
      { type: "ENFORCER", x: 610, y: 300, startY: 270, endY: 330, dir: 1 },
      { type: "ENFORCER", x: 800, y: 160, startY: 110, endY: 240, dir: 1 },
      { type: "ENFORCER", x: 800, y: 440, startY: 360, endY: 490, dir: -1 }
    ],
    lasers: [
      { x: 480, y: 230, w: 8, h: 140, cycleOffset: 0 },
      { x: 705, y: 110, w: 8, h: 380, cycleOffset: Math.PI }
    ]
  }
];

// ==========================================
// 3. GAME STATE & INPUTS
// ==========================================
const keys = {};
const mouse = { x: canvas.width / 2, y: canvas.height / 2, down: false };

const DEPLOY_BTN_RECT = { x: canvas.width / 2 - 110, y: 430, w: 220, h: 48 };

let currentStageIndex = 0;
let isPaused = false;
let player;
let bullets = [];
let enemyBullets = [];
let particles = [];
let shellCasings = [];
let floatingTexts = [];
let pickups = [];
let enemies = [];
let walls = [];
let securityLasers = [];
let keyItem;
let destination;
let screenShake = 0;
let reticleSpread = 0;
let stageBannerTimer = 0;
let gameState = "BRIEFING"; // BRIEFING | COMBAT | KEY_SPAWNED | CARRYING_KEY | CAMPAIGN_WON | GAME_OVER

function initPlayerState() {
  player = {
    x: 85,
    y: 300,
    radius: 17,
    speed: 3.7,
    angle: 0,
    hp: 100,
    maxHp: 100,
    shield: 0,
    maxShield: 50,
    activeWeapon: 1,
    railgunAmmo: 6,
    maxRailgunAmmo: 30,
    overdriveCharge: 40,
    overdriveTimer: 0,
    fireCooldown: 0,
    maxFireCooldown: 11,
    muzzleFlash: 0,
    dashTimer: 0,
    dashCooldown: 0,
    maxDashCooldown: 46,
    dashVx: 0,
    dashVy: 0,
    invulnTimer: 0
  };
}

function startNewCampaign(showBriefing = false) {
  currentStageIndex = 0;
  isPaused = false;
  initPlayerState();
  loadStage(0, false);
  if (showBriefing) {
    gameState = "BRIEFING";
    updateHUD();
  }
}

function retryCurrentStage() {
  isPaused = false;
  player.hp = player.maxHp;
  player.shield = 0;
  player.activeWeapon = 1;
  player.railgunAmmo = Math.max(player.railgunAmmo, 6);
  player.overdriveTimer = 0;
  player.overdriveCharge = currentStageIndex > 0 ? 100 : 40;
  loadStage(currentStageIndex, true);
}

function loadStage(index, isRetry = false) {
  currentStageIndex = index;
  isPaused = false;
  const cfg = STAGES[index];
  gameState = "COMBAT";
  bullets = [];
  enemyBullets = [];
  particles = [];
  shellCasings = [];
  floatingTexts = [];
  pickups = [];
  screenShake = 0;
  stageBannerTimer = 110;

  player.x = cfg.playerStart.x;
  player.y = cfg.playerStart.y;
  player.dashTimer = 0;
  player.invulnTimer = 30;

  if (!isRetry && index > 0) {
    player.overdriveCharge = 100;
  }

  walls = cfg.walls.map((w) => ({ ...w }));
  securityLasers = cfg.lasers.map((l) => ({ ...l }));

  enemies = cfg.enemies.map((e, idx) => {
    const isEnforcer = e.type === "ENFORCER";
    return {
      type: e.type,
      x: e.x,
      y: e.y,
      startY: e.startY,
      endY: e.endY,
      dir: e.dir,
      speed: isEnforcer ? 0.95 : 1.45,
      radius: isEnforcer ? 21 : 17,
      hp: isEnforcer ? 6 : 3,
      maxHp: isEnforcer ? 6 : 3,
      shootTimer: 45 + idx * 14,
      muzzleFlash: 0
    };
  });

  keyItem = {
    x: cfg.keyPos.x,
    y: cfg.keyPos.y,
    radius: 12,
    spawnProgress: 0,
    collected: false
  };

  destination = {
    x: cfg.destPos.x,
    y: cfg.destPos.y,
    radius: 32
  };

  syncPauseButton();
  updateHUD();
}

function togglePause() {
  if (gameState === "BRIEFING" || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;
  isPaused = !isPaused;
  mouse.down = false;
  syncPauseButton();
}

function syncPauseButton() {
  if (isPaused) {
    pauseBtn.textContent = "RESUME";
    pauseBtn.classList.add("paused");
  } else {
    pauseBtn.textContent = "PAUSE";
    pauseBtn.classList.remove("paused");
  }
}

function switchWeapon(slot) {
  if (slot !== 1 && slot !== 2) return;
  if (player.activeWeapon === slot) return;
  player.activeWeapon = slot;
  SoundFX.switchGun();
  updateHUD();
}

// ==========================================
// 4. UI DASHBOARD & FLOATING TEXT SYNC
// ==========================================
function spawnFloatingText(x, y, text, color) {
  floatingTexts.push({
    x,
    y,
    text,
    color,
    vy: -1.1,
    life: 1,
    decay: 0.022
  });
}

function updateHUD() {
  stageNumEl.textContent = `0${currentStageIndex + 1} / 0${STAGES.length}`;

  // HP Meter
  const safeHp = Math.max(0, player.hp);
  hpTextEl.textContent = safeHp;
  hpFillEl.style.width = `${(safeHp / player.maxHp) * 100}%`;
  if (safeHp <= 35) {
    hpFillEl.classList.add("low");
  } else {
    hpFillEl.classList.remove("low");
  }

  // Shield Meter
  const safeShield = Math.max(0, player.shield);
  shieldTextEl.textContent = safeShield;
  shieldFillEl.style.width = `${(safeShield / player.maxShield) * 100}%`;

  // Bottom Weapon Dock
  if (player.activeWeapon === 1) {
    slot1El.classList.add("active");
    slot2El.classList.remove("active");
  } else {
    slot2El.classList.add("active");
    slot1El.classList.remove("active");
  }

  if (player.railgunAmmo > 0) {
    railgunAmmoTextEl.textContent = `MAG: ${player.railgunAmmo}`;
    railgunAmmoTextEl.classList.remove("zero");
    slot2El.classList.remove("empty");
  } else {
    railgunAmmoTextEl.textContent = "EMPTY";
    railgunAmmoTextEl.classList.add("zero");
    slot2El.classList.add("empty");
  }

  // Bottom Overdrive Gauge
  if (player.overdriveTimer > 0) {
    const pct = Math.ceil((player.overdriveTimer / 300) * 100);
    overdrivePctEl.textContent = "ACTIVE";
    overdriveFillEl.style.width = `${pct}%`;
    overdriveCardEl.classList.add("overdrive-ready");
  } else {
    const charge = Math.floor(player.overdriveCharge);
    overdrivePctEl.textContent = `${charge}%`;
    overdriveFillEl.style.width = `${charge}%`;
    if (charge >= 100) {
      overdriveCardEl.classList.add("overdrive-ready");
    } else {
      overdriveCardEl.classList.remove("overdrive-ready");
    }
  }

  // Top Objective Pill
  if (gameState === "BRIEFING") {
    objectiveTextEl.textContent = "AWAITING DEPLOYMENT";
    objectiveTextEl.style.color = "#38bdf8";
  } else if (gameState === "COMBAT") {
    objectiveTextEl.textContent = `ELIMINATE HOSTILES (${enemies.length} LEFT)`;
    objectiveTextEl.style.color = "#38bdf8";
  } else if (gameState === "KEY_SPAWNED") {
    objectiveTextEl.textContent = "KEY EMERGED — COLLECT KEY";
    objectiveTextEl.style.color = "#facc15";
  } else if (gameState === "CARRYING_KEY") {
    objectiveTextEl.textContent = "LOCKDOWN — DELIVER KEY TO EXTRACT";
    objectiveTextEl.style.color = "#f97316";
  } else if (gameState === "CAMPAIGN_WON") {
    objectiveTextEl.textContent = "ALL SECTORS SECURED";
    objectiveTextEl.style.color = "#4ade80";
  } else if (gameState === "GAME_OVER") {
    objectiveTextEl.textContent = `DOWN IN SECTOR 0${currentStageIndex + 1}`;
    objectiveTextEl.style.color = "#f43f5e";
  }
}

// ==========================================
// 5. EFFECTS, BALLISTICS & LOOT DROPS
// ==========================================
function triggerShake(amount) {
  screenShake = Math.max(screenShake, amount);
}

function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 4.2;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.035 + Math.random() * 0.03,
      size: 2 + Math.random() * 2.5,
      color
    });
  }
}

function spawnShellCasing(x, y, gunAngle) {
  const ejectAngle = gunAngle + Math.PI / 2 + (Math.random() - 0.5) * 0.5;
  const speed = 1.8 + Math.random() * 1.4;
  shellCasings.push({
    x,
    y,
    vx: Math.cos(ejectAngle) * speed,
    vy: Math.sin(ejectAngle) * speed,
    rot: Math.random() * Math.PI,
    vRot: (Math.random() - 0.5) * 0.4,
    life: 1
  });
}

function spawnLootDrop(x, y, isEnforcer) {
  if (isEnforcer) {
    pickups.push({ x: x - 14, y, type: "MAGAZINE", radius: 12, spawnProgress: 0 });
    pickups.push({ x: x + 14, y, type: Math.random() < 0.5 ? "SHIELD" : "HP", radius: 11, spawnProgress: 0 });
    return;
  }

  if (Math.random() > 0.65) return;
  const type = Math.random() < 0.5 ? "SHIELD" : "HP";
  pickups.push({ x, y, type, radius: 11, spawnProgress: 0 });
}

function activateOverdrive() {
  if (isPaused || gameState === "BRIEFING" || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;
  if (player.overdriveCharge < 100 || player.overdriveTimer > 0) return;

  player.overdriveCharge = 0;
  player.overdriveTimer = 300;
  triggerShake(8);
  spawnParticles(player.x, player.y, "#facc15", 28);
  spawnFloatingText(player.x, player.y - 24, "OVERDRIVE!", "#facc15");
  SoundFX.overdrive();
  updateHUD();
}

function firePlayerWeapon() {
  if (isPaused || gameState === "BRIEFING" || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;
  if (player.fireCooldown > 0) return;

  const isOD = player.overdriveTimer > 0;
  const usingRailgun = player.activeWeapon === 2;

  if (usingRailgun && player.railgunAmmo <= 0) {
    switchWeapon(1);
    return;
  }

  const gunLength = usingRailgun ? 31 : 27;
  const muzzleX = player.x + Math.cos(player.angle) * gunLength;
  const muzzleY = player.y + Math.sin(player.angle) * gunLength;

  if (usingRailgun) {
    player.railgunAmmo -= 1;
    player.maxFireCooldown = isOD ? 11 : 18;
    player.fireCooldown = player.maxFireCooldown;
    player.muzzleFlash = 5;
    reticleSpread = 12;

    const angles = isOD ? [-0.08, 0, 0.08] : [0];
    for (const offset of angles) {
      const a = player.angle + offset;
      bullets.push({
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(a) * 16.5,
        vy: Math.sin(a) * 16.5,
        angle: a,
        damage: 3.5,
        piercing: true,
        hitEnemyIds: new Set(),
        isRailgun: true,
        isOverdrive: isOD
      });
    }
    triggerShake(4.5);
    SoundFX.shoot(isOD, true);
    updateHUD();

    if (player.railgunAmmo <= 0) {
      setTimeout(() => {
        if (player.railgunAmmo <= 0) switchWeapon(1);
      }, 180);
    }
  } else {
    player.maxFireCooldown = isOD ? 6 : 11;
    player.fireCooldown = player.maxFireCooldown;
    player.muzzleFlash = 4;
    reticleSpread = 7;

    const receiverX = player.x + Math.cos(player.angle) * 12;
    const receiverY = player.y + Math.sin(player.angle) * 12;
    spawnShellCasing(receiverX, receiverY, player.angle);

    if (isOD) {
      const spreadAngles = [-0.14, 0, 0.14];
      for (const offset of spreadAngles) {
        const a = player.angle + offset;
        bullets.push({
          x: muzzleX,
          y: muzzleY,
          vx: Math.cos(a) * 13.5,
          vy: Math.sin(a) * 13.5,
          angle: a,
          damage: 1.5,
          piercing: false,
          isRailgun: false,
          isOverdrive: true
        });
      }
      triggerShake(3.2);
    } else {
      bullets.push({
        x: muzzleX,
        y: muzzleY,
        vx: Math.cos(player.angle) * 12,
        vy: Math.sin(player.angle) * 12,
        angle: player.angle,
        damage: 1,
        piercing: false,
        isRailgun: false,
        isOverdrive: false
      });
      triggerShake(1.8);
    }
    SoundFX.shoot(isOD, false);
  }
}

// ==========================================
// 6. COLLISIONS & MOVEMENT
// ==========================================
function circleRectCollision(cx, cy, cr, rect) {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function hasLineOfSight(x1, y1, x2, y2) {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const steps = Math.ceil(dist / 12);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    for (const w of walls) {
      if (px >= w.x && px <= w.x + w.w && py >= w.y && py <= w.y + w.h) {
        return false;
      }
    }
  }
  return true;
}

function moveWithCollisions(entity, dx, dy) {
  entity.x += dx;
  entity.x = Math.max(entity.radius, Math.min(canvas.width - entity.radius, entity.x));
  for (const wall of walls) {
    if (circleRectCollision(entity.x, entity.y, entity.radius, wall)) {
      entity.x -= dx;
      break;
    }
  }

  entity.y += dy;
  entity.y = Math.max(entity.radius, Math.min(canvas.height - entity.radius, entity.y));
  for (const wall of walls) {
    if (circleRectCollision(entity.x, entity.y, entity.radius, wall)) {
      entity.y -= dy;
      break;
    }
  }
}

function triggerDash() {
  if (isPaused || gameState === "BRIEFING" || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;
  if (player.dashCooldown > 0 || player.dashTimer > 0) return;

  let moveX = 0;
  let moveY = 0;
  if (keys["w"] || keys["arrowup"]) moveY -= 1;
  if (keys["s"] || keys["arrowdown"]) moveY += 1;
  if (keys["a"] || keys["arrowleft"]) moveX -= 1;
  if (keys["d"] || keys["arrowright"]) moveX += 1;

  if (moveX === 0 && moveY === 0) {
    moveX = Math.cos(player.angle);
    moveY = Math.sin(player.angle);
  } else {
    const inv = 1 / Math.hypot(moveX, moveY);
    moveX *= inv;
    moveY *= inv;
  }

  player.dashVx = moveX * 11;
  player.dashVy = moveY * 11;
  player.dashTimer = 9;
  player.dashCooldown = player.maxDashCooldown;
  player.invulnTimer = 15;
  spawnParticles(player.x, player.y, "#38bdf8", 10);
}

function damagePlayer(amount) {
  if (player.invulnTimer > 0 || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;

  let remaining = amount;
  if (player.shield > 0) {
    const absorbed = Math.min(player.shield, remaining);
    player.shield -= absorbed;
    remaining -= absorbed;
    spawnParticles(player.x, player.y, "#22d3ee", 12);
    spawnFloatingText(player.x, player.y - 22, `-${absorbed} SHIELD`, "#22d3ee");
    SoundFX.shieldBlock();
  }

  if (remaining > 0) {
    player.hp -= remaining;
    spawnParticles(player.x, player.y, "#f43f5e", 14);
    spawnFloatingText(player.x, player.y - 22, `-${remaining} HP`, "#f43f5e");
    SoundFX.hit();
  }

  player.invulnTimer = 28;
  triggerShake(6);
  updateHUD();

  if (player.hp <= 0) {
    gameState = "GAME_OVER";
    mouse.down = false;
    updateHUD();
  }
}

// ==========================================
// 7. MAIN UPDATE LOOP
// ==========================================
function update() {
  if (isPaused || gameState === "BRIEFING") return;

  if (screenShake > 0) screenShake = Math.max(0, screenShake - 0.6);
  if (reticleSpread > 0) reticleSpread = Math.max(0, reticleSpread - 0.65);
  if (stageBannerTimer > 0) stageBannerTimer--;

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.93;
    p.vy *= 0.93;
    p.life -= p.decay;
    if (p.life <= 0) particles.splice(i, 1);
  }

  // Floating Combat Text
  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const ft = floatingTexts[i];
    ft.y += ft.vy;
    ft.life -= ft.decay;
    if (ft.life <= 0) floatingTexts.splice(i, 1);
  }

  // Ejected Brass Casings
  for (let i = shellCasings.length - 1; i >= 0; i--) {
    const s = shellCasings[i];
    s.x += s.vx;
    s.y += s.vy;
    s.vx *= 0.88;
    s.vy *= 0.88;
    s.rot += s.vRot;
    s.life -= 0.02;
    if (s.life <= 0) shellCasings.splice(i, 1);
  }

  if (gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;

  // Player Timers & Bottom Dash Meter Sync
  if (player.dashCooldown > 0) {
    player.dashCooldown--;
    const dashPct = Math.round((1 - player.dashCooldown / player.maxDashCooldown) * 100);
    dashFillEl.style.width = `${dashPct}%`;
  } else {
    dashFillEl.style.width = "100%";
  }

  if (player.invulnTimer > 0) player.invulnTimer--;
  if (player.fireCooldown > 0) player.fireCooldown--;
  if (player.muzzleFlash > 0) player.muzzleFlash--;

  if (player.overdriveTimer > 0) {
    player.overdriveTimer--;
    updateHUD();
  }

  if (mouse.down) {
    firePlayerWeapon();
  }

  // Player Movement
  if (player.dashTimer > 0) {
    player.dashTimer--;
    moveWithCollisions(player, player.dashVx, player.dashVy);
    spawnParticles(player.x, player.y, "rgba(56, 189, 248, 0.45)", 1);
  } else {
    let moveX = 0;
    let moveY = 0;
    if (keys["w"] || keys["arrowup"]) moveY -= 1;
    if (keys["s"] || keys["arrowdown"]) moveY += 1;
    if (keys["a"] || keys["arrowleft"]) moveX -= 1;
    if (keys["d"] || keys["arrowright"]) moveX += 1;

    if (moveX !== 0 && moveY !== 0) {
      const inv = 1 / Math.sqrt(2);
      moveX *= inv;
      moveY *= inv;
    }
    moveWithCollisions(player, moveX * player.speed, moveY * player.speed);
  }

  player.angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

  // Enemy AI
  for (const e of enemies) {
    if (e.muzzleFlash > 0) e.muzzleFlash--;
    e.y += e.dir * e.speed;
    if (e.y >= e.endY) e.dir = -1;
    if (e.y <= e.startY) e.dir = 1;

    const distToPlayer = Math.hypot(player.x - e.x, player.y - e.y);
    if (distToPlayer < 490 && hasLineOfSight(e.x, e.y, player.x, player.y)) {
      e.shootTimer--;
      if (e.shootTimer <= 0) {
        const baseAngle = Math.atan2(player.y - e.y, player.x - e.x);
        const muzzleX = e.x + Math.cos(baseAngle) * (e.radius + 10);
        const muzzleY = e.y + Math.sin(baseAngle) * (e.radius + 10);
        e.muzzleFlash = 4;

        if (e.type === "ENFORCER") {
          for (const spread of [-0.18, 0, 0.18]) {
            const a = baseAngle + spread;
            enemyBullets.push({
              x: muzzleX,
              y: muzzleY,
              vx: Math.cos(a) * 5.0,
              vy: Math.sin(a) * 5.0,
              angle: a
            });
          }
          e.shootTimer = 105;
        } else {
          enemyBullets.push({
            x: muzzleX,
            y: muzzleY,
            vx: Math.cos(baseAngle) * 5.6,
            vy: Math.sin(baseAngle) * 5.6,
            angle: baseAngle
          });
          e.shootTimer = 80;
        }
        SoundFX.enemyShoot();
      }
    }
  }

  // Player Bullets
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += b.vx;
    b.y += b.vy;

    if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) {
      bullets.splice(i, 1);
      continue;
    }

    let hitWall = false;
    for (const wall of walls) {
      if (circleRectCollision(b.x, b.y, 4, wall)) {
        hitWall = true;
        spawnParticles(b.x, b.y, b.isRailgun ? "#facc15" : "#94a3b8", b.isRailgun ? 10 : 5);
        break;
      }
    }
    if (hitWall) {
      bullets.splice(i, 1);
      continue;
    }

    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      if (b.piercing && b.hitEnemyIds.has(e)) continue;

      const dist = Math.hypot(b.x - e.x, b.y - e.y);
      if (dist < e.radius + (b.isRailgun ? 8 : 5)) {
        e.hp -= b.damage;
        spawnParticles(b.x, b.y, b.isRailgun ? "#facc15" : "#fb7185", b.isRailgun ? 14 : 8);
        SoundFX.hit();
        triggerShake(b.isRailgun ? 4 : 2.5);

        if (b.piercing) {
          b.hitEnemyIds.add(e);
        } else {
          bullets.splice(i, 1);
        }

        if (e.hp <= 0) {
          const isEnforcer = e.type === "ENFORCER";
          spawnParticles(e.x, e.y, "#f43f5e", isEnforcer ? 30 : 20);
          triggerShake(isEnforcer ? 9 : 6);
          spawnLootDrop(e.x, e.y, isEnforcer);

          if (player.overdriveTimer === 0) {
            player.overdriveCharge = Math.min(100, player.overdriveCharge + (isEnforcer ? 35 : 25));
          }

          enemies.splice(j, 1);
          if (enemies.length === 0 && gameState === "COMBAT") {
            gameState = "KEY_SPAWNED";
            SoundFX.keySpawn();
          }
          updateHUD();
        }

        if (!b.piercing) break;
      }
    }
  }

  // Enemy Bullets (10 Damage per shot)
  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const eb = enemyBullets[i];
    eb.x += eb.vx;
    eb.y += eb.vy;

    if (eb.x < 0 || eb.x > canvas.width || eb.y < 0 || eb.y > canvas.height) {
      enemyBullets.splice(i, 1);
      continue;
    }

    let hitWall = false;
    for (const wall of walls) {
      if (circleRectCollision(eb.x, eb.y, 4, wall)) {
        hitWall = true;
        spawnParticles(eb.x, eb.y, "#fb923c", 4);
        break;
      }
    }
    if (hitWall) {
      enemyBullets.splice(i, 1);
      continue;
    }

    const distToPlayer = Math.hypot(eb.x - player.x, eb.y - player.y);
    if (distToPlayer < player.radius + 4) {
      enemyBullets.splice(i, 1);
      damagePlayer(10);
    }
  }

  // Ground Pickups (Railgun Magazine, Shield & HP)
  for (let i = pickups.length - 1; i >= 0; i--) {
    const item = pickups[i];
    if (item.spawnProgress < 1) {
      item.spawnProgress = Math.min(1, item.spawnProgress + 0.035);
    }

    const dist = Math.hypot(player.x - item.x, player.y - item.y);
    if (item.spawnProgress >= 0.75 && dist < player.radius + item.radius + 8) {
      if (item.type === "MAGAZINE" && player.railgunAmmo < player.maxRailgunAmmo) {
        const wasEmpty = player.railgunAmmo === 0;
        player.railgunAmmo = Math.min(player.maxRailgunAmmo, player.railgunAmmo + 8);
        if (wasEmpty) player.activeWeapon = 2;
        spawnParticles(item.x, item.y, "#facc15", 18);
        spawnFloatingText(item.x, item.y - 16, "+8 RAILGUN MAG", "#facc15");
        SoundFX.ammoReload();
        pickups.splice(i, 1);
        updateHUD();
      } else if (item.type === "SHIELD" && player.shield < player.maxShield) {
        player.shield = Math.min(player.maxShield, player.shield + 25);
        spawnParticles(item.x, item.y, "#22d3ee", 16);
        spawnFloatingText(item.x, item.y - 16, "+25 SHIELD", "#22d3ee");
        SoundFX.pickup();
        pickups.splice(i, 1);
        updateHUD();
      } else if (item.type === "HP" && player.hp < player.maxHp) {
        player.hp = Math.min(player.maxHp, player.hp + 20);
        spawnParticles(item.x, item.y, "#4ade80", 16);
        spawnFloatingText(item.x, item.y - 16, "+20 HP", "#4ade80");
        SoundFX.pickup();
        pickups.splice(i, 1);
        updateHUD();
      }
    }
  }

  // Key Emergence & Pickup
  if (gameState === "KEY_SPAWNED") {
    if (keyItem.spawnProgress < 1) {
      keyItem.spawnProgress = Math.min(1, keyItem.spawnProgress + 0.03);
    }
    const distToKey = Math.hypot(player.x - keyItem.x, player.y - keyItem.y);
    if (keyItem.spawnProgress >= 0.8 && distToKey < player.radius + keyItem.radius + 6) {
      keyItem.collected = true;
      gameState = "CARRYING_KEY";
      triggerShake(6);
      spawnParticles(keyItem.x, keyItem.y, "#facc15", 20);
      spawnFloatingText(keyItem.x, keyItem.y - 20, "KEY ACQUIRED!", "#facc15");
      SoundFX.pickup();
      updateHUD();
    }
  }

  // Carrying Key + Lasers + Stage Advance
  if (gameState === "CARRYING_KEY") {
    keyItem.x = player.x - Math.cos(player.angle) * 24;
    keyItem.y = player.y - Math.sin(player.angle) * 24;

    const time = performance.now() / 450;
    for (const laser of securityLasers) {
      const isOn = Math.sin(time + laser.cycleOffset) > 0;
      if (isOn && circleRectCollision(player.x, player.y, player.radius, laser)) {
        damagePlayer(15);
      }
    }

    const distToDest = Math.hypot(player.x - destination.x, player.y - destination.y);
    if (distToDest < player.radius + destination.radius - 8) {
      spawnParticles(destination.x, destination.y, "#4ade80", 35);
      SoundFX.stageClear();

      if (currentStageIndex < STAGES.length - 1) {
        loadStage(currentStageIndex + 1, false);
      } else {
        gameState = "CAMPAIGN_WON";
        updateHUD();
      }
    }
  }
}

// ==========================================
// 8. RENDERING (SOLDIERS, RETICLE & OVERLAYS)
// ==========================================
function drawSoldierSprite(x, y, angle, options) {
  const { armorColor, trimColor, visorColor, gunColor, isEnforcer, isRailgun, isInvuln, isOverdrive, muzzleFlash } = options;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  if (isOverdrive) {
    ctx.beginPath();
    ctx.arc(0, 0, 23, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(250, 204, 21, 0.22)";
    ctx.fill();
  }

  const shoulderW = isEnforcer ? 14 : 11;
  const shoulderH = isEnforcer ? 11 : 8;
  const shoulderOffset = isEnforcer ? 14 : 11;

  ctx.fillStyle = armorColor;
  ctx.strokeStyle = trimColor;
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.roundRect(-6, -shoulderOffset - shoulderH / 2, shoulderW, shoulderH, 3);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(-6, shoulderOffset - shoulderH / 2, shoulderW, shoulderH, 3);
  ctx.fill();
  ctx.stroke();

  if (isEnforcer) {
    ctx.fillStyle = "#334155";
    ctx.fillRect(6, -6, 22, 12);
    ctx.fillStyle = gunColor;
    ctx.fillRect(14, -5, 15, 3.5);
    ctx.fillRect(14, 1.5, 15, 3.5);
  } else if (isRailgun) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(2, -4, 20, 8);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(18, -3, 14, 2);
    ctx.fillRect(18, 1, 14, 2);
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(9, -1.5, 18, 3);
  } else {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(2, -2.5, 18, 5);
    ctx.fillStyle = gunColor;
    ctx.fillRect(18, -1.5, 10, 3);
    ctx.fillStyle = isOverdrive ? "#facc15" : "#38bdf8";
    ctx.fillRect(10, -1, 6, 2);
  }

  ctx.fillStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.arc(10, 4, 3, 0, Math.PI * 2);
  ctx.arc(17, -3, 3, 0, Math.PI * 2);
  ctx.fill();

  if (muzzleFlash > 0) {
    const tipX = isEnforcer ? 30 : isRailgun ? 33 : 29;
    ctx.fillStyle = isRailgun || isOverdrive ? "#fef08a" : "#fde047";
    ctx.beginPath();
    ctx.moveTo(tipX, 0);
    ctx.lineTo(tipX + (isRailgun ? 16 : 12), isRailgun ? -8 : -6);
    ctx.lineTo(tipX + 9, 0);
    ctx.lineTo(tipX + (isRailgun ? 16 : 12), isRailgun ? 8 : 6);
    ctx.closePath();
    ctx.fill();
  }

  const bodyRadius = isEnforcer ? 14 : 11.5;
  ctx.beginPath();
  ctx.arc(0, 0, bodyRadius, 0, Math.PI * 2);
  ctx.fillStyle = isInvuln && Math.floor(performance.now() / 50) % 2 === 0 ? "#ffffff" : armorColor;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = trimColor;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(4, 0, bodyRadius * 0.68, -0.75, 0.75);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = visorColor;
  ctx.stroke();

  ctx.restore();
}

function drawTracerBullet(b, color, glowColor, isRailgun = false) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(b.angle);

  if (isRailgun) {
    ctx.fillStyle = "rgba(250, 204, 21, 0.42)";
    ctx.fillRect(-24, -5, 30, 10);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-18, -2.5, 24, 5);
  } else {
    ctx.fillStyle = glowColor;
    ctx.fillRect(-14, -3, 18, 6);
    ctx.fillStyle = color;
    ctx.fillRect(-10, -1.5, 14, 3);
  }
  ctx.restore();
}

function drawDynamicReticle() {
  // Check if hovering over an enemy
  let hoveringEnemy = false;
  for (const e of enemies) {
    if (Math.hypot(mouse.x - e.x, mouse.y - e.y) <= e.radius + 6) {
      hoveringEnemy = true;
      break;
    }
  }

  const isRailgun = player.activeWeapon === 2;
  const color = hoveringEnemy ? "#f43f5e" : isRailgun ? "#facc15" : "#38bdf8";
  const gap = 6 + reticleSpread;
  const len = 7;

  ctx.save();
  ctx.translate(mouse.x, mouse.y);

  // Cooldown ring around crosshair
  if (player.fireCooldown > 0) {
    const ratio = 1 - player.fireCooldown / player.maxFireCooldown;
    ctx.beginPath();
    ctx.arc(0, 0, gap + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 4 Crosshair Ticks
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -gap);
  ctx.lineTo(0, -gap - len);
  ctx.moveTo(0, gap);
  ctx.lineTo(0, gap + len);
  ctx.moveTo(-gap, 0);
  ctx.lineTo(-gap - len, 0);
  ctx.moveTo(gap, 0);
  ctx.lineTo(gap + len, 0);
  ctx.stroke();

  // Center Precision Dot
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawGrid() {
  ctx.strokeStyle = "#141d2e";
  ctx.lineWidth = 1;
  const step = 45;
  for (let x = 0; x <= canvas.width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

function draw() {
  ctx.save();
  if (screenShake > 0) {
    const sx = (Math.random() - 0.5) * screenShake;
    const sy = (Math.random() - 0.5) * screenShake;
    ctx.translate(sx, sy);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  // 1. Extraction Destination Zone
  const destUnlocked = gameState === "CARRYING_KEY" || gameState === "CAMPAIGN_WON";
  ctx.save();
  ctx.beginPath();
  ctx.arc(destination.x, destination.y, destination.radius, 0, Math.PI * 2);
  ctx.fillStyle = destUnlocked ? "rgba(74, 222, 128, 0.16)" : "rgba(148, 163, 184, 0.08)";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = destUnlocked ? "#4ade80" : "#475569";
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = destUnlocked ? "#4ade80" : "#64748b";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(destUnlocked ? "EXTRACT" : "LOCKED", destination.x, destination.y + 4);

  // 2. Security Lasers
  if (gameState === "CARRYING_KEY") {
    const time = performance.now() / 450;
    for (const laser of securityLasers) {
      const isOn = Math.sin(time + laser.cycleOffset) > 0;
      ctx.fillStyle = isOn ? "rgba(244, 63, 94, 0.85)" : "rgba(244, 63, 94, 0.12)";
      ctx.fillRect(laser.x, laser.y, laser.w, laser.h);
    }
  }

  // 3. Cover Walls
  for (const wall of walls) {
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
  }

  // 4. Brass Shell Casings
  for (const s of shellCasings) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(-2.5, -1, 5, 2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // 5. Ground Pickups
  for (const item of pickups) {
    const scale = item.spawnProgress;
    const liftOffset = (1 - scale) * 16;
    const isMag = item.type === "MAGAZINE";
    const isShield = item.type === "SHIELD";
    const mainColor = isMag ? "#facc15" : isShield ? "#22d3ee" : "#4ade80";
    const glowColor = isMag
      ? "rgba(250, 204, 21, 0.25)"
      : isShield
      ? "rgba(34, 211, 238, 0.22)"
      : "rgba(74, 222, 128, 0.22)";

    ctx.save();
    ctx.translate(item.x, item.y + liftOffset);
    ctx.scale(scale, scale);

    ctx.beginPath();
    ctx.arc(0, 0, item.radius + 5, 0, Math.PI * 2);
    ctx.fillStyle = glowColor;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, item.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = mainColor;
    ctx.stroke();

    ctx.fillStyle = mainColor;
    if (isMag) {
      ctx.fillRect(-4, -5, 8, 10);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-2, -3, 4, 2);
      ctx.fillRect(-2, 1, 4, 2);
    } else if (isShield) {
      ctx.beginPath();
      ctx.moveTo(-4, -5);
      ctx.lineTo(4, -5);
      ctx.lineTo(4, 1);
      ctx.lineTo(0, 6);
      ctx.lineTo(-4, 1);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(-5, -2, 10, 4);
      ctx.fillRect(-2, -5, 4, 10);
    }
    ctx.restore();
  }

  // 6. Golden Extraction Key
  if (gameState !== "COMBAT" && gameState !== "BRIEFING") {
    const scale = keyItem.spawnProgress;
    const liftOffset = (1 - scale) * 18;

    ctx.save();
    ctx.translate(keyItem.x, keyItem.y + liftOffset);
    ctx.scale(scale, scale);

    ctx.beginPath();
    ctx.arc(0, 0, keyItem.radius + 6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(250, 204, 21, 0.25)";
    ctx.fill();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(-4, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(1, -2, 11, 4);
    ctx.fillRect(7, 2, 3, 4);
    ctx.fillRect(10, 2, 2, 3);
    ctx.restore();
  }

  // 7. Enemy Soldiers
  for (const e of enemies) {
    const aimAngle = Math.atan2(player.y - e.y, player.x - e.x);
    const isEnforcer = e.type === "ENFORCER";

    drawSoldierSprite(e.x, e.y, aimAngle, {
      armorColor: isEnforcer ? "#7f1d1d" : "#9f1239",
      trimColor: isEnforcer ? "#fbbf24" : "#fda4af",
      visorColor: isEnforcer ? "#facc15" : "#fb7185",
      gunColor: "#94a3b8",
      isEnforcer,
      isRailgun: false,
      isInvuln: false,
      isOverdrive: false,
      muzzleFlash: e.muzzleFlash
    });

    const barW = isEnforcer ? 36 : 28;
    const barH = 4;
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(e.x - barW / 2, e.y - e.radius - 12, barW, barH);
    ctx.fillStyle = isEnforcer ? "#facc15" : "#f43f5e";
    ctx.fillRect(e.x - barW / 2, e.y - e.radius - 12, barW * (e.hp / e.maxHp), barH);
  }

  // 8. Bullets
  for (const b of bullets) {
    if (b.isRailgun) {
      drawTracerBullet(b, "#ffffff", "rgba(250, 204, 21, 0.45)", true);
    } else if (b.isOverdrive) {
      drawTracerBullet(b, "#fef08a", "rgba(250, 204, 21, 0.35)", false);
    } else {
      drawTracerBullet(b, "#ffffff", "rgba(56, 189, 248, 0.45)", false);
    }
  }

  for (const eb of enemyBullets) {
    drawTracerBullet(eb, "#fed7aa", "rgba(249, 115, 22, 0.45)", false);
  }

  // 9. Particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 10. Player Soldier + Shield Aura
  if (player.shield > 0) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 7, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.85)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  drawSoldierSprite(player.x, player.y, player.angle, {
    armorColor: "#0284c7",
    trimColor: "#e0f2fe",
    visorColor: "#38bdf8",
    gunColor: "#cbd5e1",
    isEnforcer: false,
    isRailgun: player.activeWeapon === 2,
    isInvuln: player.invulnTimer > 0,
    isOverdrive: player.overdriveTimer > 0,
    muzzleFlash: player.muzzleFlash
  });

  if (player.overdriveTimer > 0) {
    const ratio = player.overdriveTimer / 300;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // 11. Floating Combat & Loot Popups
  for (const ft of floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, ft.life);
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#090c10";
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  // 12. Stage Intro Banner
  if (stageBannerTimer > 0 && gameState === "COMBAT" && !isPaused) {
    const alpha = Math.min(1, stageBannerTimer / 30);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(11, 14, 20, 0.78)";
    ctx.fillRect(canvas.width / 2 - 190, 24, 380, 36);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(canvas.width / 2 - 190, 24, 380, 36);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(STAGES[currentStageIndex].name, canvas.width / 2, 47);
    ctx.restore();
  }

  // 13. Mission Briefing Start Screen
  if (gameState === "BRIEFING") {
    ctx.fillStyle = "rgba(9, 12, 16, 0.88)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TACTICAL EXTRACTION OPERATION", canvas.width / 2, 135);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText("KEY EXTRACTION", canvas.width / 2, 178);

    // Briefing Cards
    const cards = [
      { title: "1. CLEAR SECTOR", desc: "Eliminate all Troopers & Enforcers", color: "#f43f5e" },
      { title: "2. COLLECT LOOT", desc: "Grab Shields, HP & Railgun Mags", color: "#22d3ee" },
      { title: "3. EXTRACT KEY", desc: "Carry golden key through lasers", color: "#facc15" }
    ];

    cards.forEach((c, idx) => {
      const cw = 230;
      const cx = 85 + idx * 250;
      const cy = 230;
      ctx.fillStyle = "#101622";
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cw, 115, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = c.color;
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(c.title, cx + cw / 2, cy + 42);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "12px sans-serif";
      ctx.fillText(c.desc, cx + cw / 2, cy + 72);
    });

    // Deploy Button
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.roundRect(DEPLOY_BTN_RECT.x, DEPLOY_BTN_RECT.y, DEPLOY_BTN_RECT.w, DEPLOY_BTN_RECT.h, 8);
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("DEPLOY AGENT", canvas.width / 2, DEPLOY_BTN_RECT.y + 30);
  }

  // 14. Pause Overlay
  if (isPaused) {
    ctx.fillStyle = "rgba(9, 12, 16, 0.78)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 36px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TACTICAL PAUSE", canvas.width / 2, canvas.height / 2 - 10);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "15px sans-serif";
    ctx.fillText("Click RESUME at the top or press P / Esc to continue.", canvas.width / 2, canvas.height / 2 + 24);
  }

  // 15. Victory / Stage Checkpoint Game Over Overlays
  if (gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") {
    ctx.fillStyle = "rgba(9, 12, 16, 0.85)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = gameState === "CAMPAIGN_WON" ? "#4ade80" : "#f43f5e";
    ctx.font = "bold 38px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      gameState === "CAMPAIGN_WON" ? "CAMPAIGN COMPLETE" : "MISSION FAILED",
      canvas.width / 2,
      canvas.height / 2 - 14
    );

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "16px sans-serif";
    ctx.fillText(
      gameState === "CAMPAIGN_WON"
        ? "All 3 sectors cleared! Click NEW GAME to play again."
        : `Fallen in ${STAGES[currentStageIndex].name}. Click RETRY STAGE to respawn here.`,
      canvas.width / 2,
      canvas.height / 2 + 24
    );
  }

  // 16. Custom Dynamic Crosshair Reticle (Always rendered on top)
  drawDynamicReticle();

  ctx.restore();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// ==========================================
// 9. EVENT LISTENERS
// ==========================================
window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;

  if (key === "p" || e.key === "Escape") {
    togglePause();
  }
  if (key === "1") {
    switchWeapon(1);
  }
  if (key === "2" && player.railgunAmmo > 0) {
    switchWeapon(2);
  }
  if (e.code === "Space") {
    e.preventDefault();
    triggerDash();
  }
  if (key === "e") {
    activateOverdrive();
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener("wheel", (e) => {
  e.preventDefault();
  if (player.activeWeapon === 1 && player.railgunAmmo > 0) {
    switchWeapon(2);
  } else {
    switchWeapon(1);
  }
}, { passive: false });

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

canvas.addEventListener("mousedown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;

  if (gameState === "BRIEFING" && e.button === 0) {
    if (
      clickX >= DEPLOY_BTN_RECT.x &&
      clickX <= DEPLOY_BTN_RECT.x + DEPLOY_BTN_RECT.w &&
      clickY >= DEPLOY_BTN_RECT.y &&
      clickY <= DEPLOY_BTN_RECT.y + DEPLOY_BTN_RECT.h
    ) {
      ensureAudio();
      loadStage(0, false);
    }
    return;
  }

  if (e.button === 0) {
    mouse.down = true;
    firePlayerWeapon();
  } else if (e.button === 2) {
    activateOverdrive();
  }
});

window.addEventListener("mouseup", (e) => {
  if (e.button === 0) mouse.down = false;
});

canvas.addEventListener("contextmenu", (e) => e.preventDefault());

// Bottom Weapon Card Click Switching
slot1El.addEventListener("click", () => switchWeapon(1));
slot2El.addEventListener("click", () => {
  if (player.railgunAmmo > 0) switchWeapon(2);
});

pauseBtn.addEventListener("click", togglePause);
retryBtn.addEventListener("click", retryCurrentStage);
restartBtn.addEventListener("click", () => startNewCampaign(false));

// Boot with Tactical Briefing Screen
startNewCampaign(true);
gameLoop();
