// Top HUD Elements
const stageBadgeEl = document.getElementById("stage-badge");
const hpLabelEl = document.getElementById("hp-label");
const hpTextEl = document.getElementById("hp-text");
const hpFillEl = document.getElementById("hp-fill");
const shieldGroupEl = document.getElementById("shield-group");
const shieldTextEl = document.getElementById("shield-text");
const shieldFillEl = document.getElementById("shield-fill");
const objectiveTextEl = document.getElementById("objective-text");
const camBtn = document.getElementById("cam-btn");
const pauseBtn = document.getElementById("pause-btn");
const retryBtn = document.getElementById("retry-btn");
const restartBtn = document.getElementById("restart-btn");

// Bottom Dashboards
const soldierHudEl = document.getElementById("soldier-hud");
const droneHudEl = document.getElementById("drone-hud");
const slot1El = document.getElementById("slot-1");
const slot2El = document.getElementById("slot-2");
const railgunAmmoTextEl = document.getElementById("railgun-ammo-text");
const dashFillEl = document.getElementById("dash-fill");
const overdriveCardEl = document.getElementById("overdrive-card");
const overdrivePctEl = document.getElementById("overdrive-pct");
const overdriveFillEl = document.getElementById("overdrive-fill");
const droneFireBadgeEl = document.getElementById("drone-fire-badge");
const droneSubHintEl = document.getElementById("drone-sub-hint");
const droneTargetLabelEl = document.getElementById("drone-target-label");
const droneDistTextEl = document.getElementById("drone-dist-text");
const droneProgressFillEl = document.getElementById("drone-progress-fill");

// Overlays
const floatingLayerEl = document.getElementById("floating-layer");
const stageBannerEl = document.getElementById("stage-banner");
const modalOverlayEl = document.getElementById("modal-overlay");
const modalTagEl = document.getElementById("modal-tag");
const modalTitleEl = document.getElementById("modal-title");
const modalSubtitleEl = document.getElementById("modal-subtitle");
const modalActionBtn = document.getElementById("modal-action-btn");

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
  shoot(isOverdrive, isDeagle) {
    if (isDeagle) {
      this.playTone(210, 42, 0.22, "sawtooth", 0.14);
      this.playTone(680, 90, 0.12, "square", 0.08);
    } else if (isOverdrive) {
      this.playTone(520, 95, 0.12, "sawtooth", 0.1);
    } else {
      this.playTone(340, 68, 0.09, "sawtooth", 0.075);
      this.playTone(180, 50, 0.08, "square", 0.05);
    }
  },
  droneCannon() {
    this.playTone(640, 140, 0.1, "sawtooth", 0.09);
  },
  enemyShoot() {
    this.playTone(260, 70, 0.1, "sawtooth", 0.045);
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
  portalRise() {
    this.playTone(140, 560, 0.65, "sine", 0.12);
    setTimeout(() => this.playTone(280, 840, 0.55, "triangle", 0.1), 150);
  },
  magicOrb() {
    this.playTone(587, 1174, 0.35, "sine", 0.12);
    setTimeout(() => this.playTone(880, 1760, 0.4, "triangle", 0.11), 120);
  },
  beaconIgnite() {
    this.playTone(180, 720, 0.85, "sine", 0.14);
    setTimeout(() => this.playTone(360, 1080, 0.9, "triangle", 0.12), 200);
  },
  stageClear() {
    this.playTone(440, 880, 0.25, "sine", 0.1);
    setTimeout(() => this.playTone(554, 1108, 0.35, "sine", 0.1), 120);
  }
};

// ==========================================
// 2. ACT 1 STAGE CONFIGURATIONS (3 SECTORS)
// ==========================================
const STAGES_3D = [
  {
    name: "SECTOR 01: 3D OUTPOST",
    playerStart: { x: -14.5, z: 0 },
    keyPos: { x: 0, z: 0 },
    destPos: { x: 14.5, z: 0 },
    walls: [
      { x: -8, z: -5.5, w: 1.2, d: 6.5 },
      { x: -8, z: 5.5, w: 1.2, d: 6.5 },
      { x: 0, z: -4.2, w: 5.5, d: 1.2 },
      { x: 0, z: 4.2, w: 5.5, d: 1.2 },
      { x: 7.5, z: 0, w: 1.2, d: 13.5 }
    ],
    enemies: [
      { type: "TROOPER", x: -3.8, z: -6.5, minZ: -8.5, maxZ: -3.5, dir: 1 },
      { type: "TROOPER", x: -3.8, z: 6.5, minZ: 3.5, maxZ: 8.5, dir: -1 },
      { type: "ENFORCER", x: 0, z: 0, minZ: -1.8, maxZ: 1.8, dir: 1 },
      { type: "TROOPER", x: 12.5, z: -5.5, minZ: -8.0, maxZ: -2.5, dir: 1 },
      { type: "TROOPER", x: 12.5, z: 5.5, minZ: 2.5, maxZ: 8.0, dir: -1 }
    ],
    lasers: [
      { x: 4.8, z: -6.2, w: 0.35, d: 8.5, cycleOffset: 0 },
      { x: 4.8, z: 6.2, w: 0.35, d: 8.5, cycleOffset: Math.PI }
    ]
  },
  {
    name: "SECTOR 02: SECURITY VAULT",
    playerStart: { x: -14.5, z: -7.5 },
    keyPos: { x: 0, z: 0 },
    destPos: { x: 14.5, z: 7.5 },
    walls: [
      { x: -9.5, z: -6.5, w: 1.2, d: 9.0 },
      { x: -9.5, z: 6.5, w: 1.2, d: 9.0 },
      { x: 0, z: -6.0, w: 7.5, d: 1.2 },
      { x: 0, z: 6.0, w: 7.5, d: 1.2 },
      { x: 9.0, z: -6.5, w: 1.2, d: 9.0 },
      { x: 9.0, z: 6.5, w: 1.2, d: 9.0 }
    ],
    enemies: [
      { type: "TROOPER", x: -5.5, z: -7.5, minZ: -9.5, maxZ: -3.0, dir: 1 },
      { type: "ENFORCER", x: -5.5, z: 7.5, minZ: 3.0, maxZ: 9.5, dir: -1 },
      { type: "ENFORCER", x: 0, z: 0, minZ: -3.2, maxZ: 3.2, dir: 1 },
      { type: "TROOPER", x: 5.2, z: -6.0, minZ: -9.0, maxZ: -2.0, dir: 1 },
      { type: "ENFORCER", x: 13.0, z: -4.0, minZ: -8.5, maxZ: 1.0, dir: 1 },
      { type: "TROOPER", x: 13.0, z: 6.0, minZ: 2.0, maxZ: 9.5, dir: -1 }
    ],
    lasers: [
      { x: -4.2, z: 0, w: 0.35, d: 10.5, cycleOffset: 0 },
      { x: 4.5, z: 0, w: 0.35, d: 10.5, cycleOffset: Math.PI }
    ]
  },
  {
    name: "SECTOR 03: COMMAND CORE",
    playerStart: { x: -14.5, z: 0 },
    keyPos: { x: 4.5, z: 0 },
    destPos: { x: 15.0, z: 0 },
    walls: [
      { x: -10.5, z: -5.5, w: 1.2, d: 5.5 },
      { x: -10.5, z: 5.5, w: 1.2, d: 5.5 },
      { x: -3.5, z: -6.5, w: 1.2, d: 6.5 },
      { x: -3.5, z: 6.5, w: 1.2, d: 6.5 },
      { x: 4.5, z: -3.8, w: 6.2, d: 1.1 },
      { x: 4.5, z: 3.8, w: 6.2, d: 1.1 },
      { x: 11.2, z: -5.8, w: 1.2, d: 5.8 },
      { x: 11.2, z: 5.8, w: 1.2, d: 5.8 }
    ],
    enemies: [
      { type: "ENFORCER", x: -7.0, z: -5.5, minZ: -8.5, maxZ: -2.5, dir: 1 },
      { type: "ENFORCER", x: -7.0, z: 5.5, minZ: 2.5, maxZ: 8.5, dir: -1 },
      { type: "TROOPER", x: 0, z: -6.0, minZ: -9.0, maxZ: -2.0, dir: 1 },
      { type: "TROOPER", x: 0, z: 6.0, minZ: 2.0, maxZ: 9.0, dir: -1 },
      { type: "ENFORCER", x: 4.5, z: 0, minZ: -1.6, maxZ: 1.6, dir: 1 },
      { type: "ENFORCER", x: 14.0, z: -5.5, minZ: -8.5, maxZ: -2.5, dir: 1 },
      { type: "ENFORCER", x: 14.0, z: 5.5, minZ: 2.5, maxZ: 8.5, dir: -1 }
    ],
    lasers: [
      { x: -0.5, z: 0, w: 0.35, d: 6.2, cycleOffset: 0 },
      { x: 9.5, z: 0, w: 0.35, d: 15.0, cycleOffset: Math.PI }
    ]
  }
];

// ==========================================
// 3. THREE.JS SCENE, CAMERA & LIGHTING
// ==========================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070a10);
scene.fog = new THREE.FogExp2(0x070a10, 0.012);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 450);
camera.position.set(0, 26, 20);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.85);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x1e293b, 0.25);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(14, 28, 16);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
dirLight.shadow.camera.near = 5;
dirLight.shadow.camera.far = 90;
const d = 24;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
rimLight.position.set(-18, 12, -16);
scene.add(rimLight);

function setIndoorAtmosphere() {
  scene.background = new THREE.Color(0x070a10);
  scene.fog = new THREE.FogExp2(0x070a10, 0.012);
  ambientLight.color.setHex(0x94a3b8);
  ambientLight.intensity = 0.85;
  hemiLight.intensity = 0.25;
  dirLight.color.setHex(0xffffff);
  dirLight.intensity = 1.5;
  dirLight.position.set(14, 28, 16);
}

function setBlueSkyAtmosphere() {
  scene.background = new THREE.Color(0x38bdf8);
  scene.fog = new THREE.FogExp2(0xbae6fd, 0.0042);
  ambientLight.color.setHex(0xe0f2fe);
  ambientLight.intensity = 0.75;
  hemiLight.color.setHex(0x7dd3fc);
  hemiLight.groundColor.setHex(0x3f6212);
  hemiLight.intensity = 0.85;
  dirLight.color.setHex(0xfffbeb);
  dirLight.intensity = 1.85;
  dirLight.position.set(35, 55, 25);
}

// Act 1 Arena Floor & Grid
const ARENA_W = 36;
const ARENA_D = 24;

const arenaGroup = new THREE.Group();
scene.add(arenaGroup);

const floorMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(ARENA_W, ARENA_D),
  new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.82, metalness: 0.25 })
);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.receiveShadow = true;
arenaGroup.add(floorMesh);

const gridHelper = new THREE.GridHelper(ARENA_W, 24, 0x1e293b, 0x162033);
gridHelper.position.y = 0.01;
arenaGroup.add(gridHelper);

const reticleMesh = new THREE.Mesh(
  new THREE.RingGeometry(0.32, 0.46, 24),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
);
reticleMesh.rotation.x = -Math.PI / 2;
reticleMesh.position.y = 0.04;
arenaGroup.add(reticleMesh);

// ==========================================
// 4. 3D MODELS (WEAPONS, SOLDIERS, PORTAL, DRONE, SKY, TEMPLE & TOWER)
// ==========================================
function createAK47Mesh() {
  const ak = new THREE.Group();
  const gunMetal = new THREE.MeshStandardMaterial({ color: 0x1e242b, metalness: 0.85, roughness: 0.28 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x0f1318, metalness: 0.9, roughness: 0.25 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c3f1d, metalness: 0.1, roughness: 0.65 });

  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.2, 0.45), woodMat);
  stock.position.set(0, -0.04, -0.35);
  stock.rotation.x = 0.14;
  ak.add(stock);

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.12), woodMat);
  grip.position.set(0, -0.14, -0.08);
  grip.rotation.x = -0.25;
  ak.add(grip);

  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.17, 0.56), gunMetal);
  receiver.position.set(0, 0.02, 0.12);
  ak.add(receiver);

  const magTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.16), darkSteel);
  magTop.position.set(0, -0.14, 0.22);
  magTop.rotation.x = 0.22;
  ak.add(magTop);

  const magBottom = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 0.15), darkSteel);
  magBottom.position.set(0, -0.32, 0.31);
  magBottom.rotation.x = 0.48;
  ak.add(magBottom);

  const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.14, 0.36), woodMat);
  handguard.position.set(0, 0.01, 0.56);
  ak.add(handguard);

  const gasTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 8), gunMetal);
  gasTube.rotation.x = Math.PI / 2;
  gasTube.position.set(0, 0.09, 0.56);
  ak.add(gasTube);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.52, 8), darkSteel);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.03, 0.96);
  ak.add(barrel);

  const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.05), darkSteel);
  frontSight.position.set(0, 0.09, 1.12);
  ak.add(frontSight);

  return ak;
}

function createDesertEagleMesh() {
  const deagle = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.15 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 });
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.2, roughness: 0.85 });

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.15), gripMat);
  grip.position.set(0, -0.12, 0.02);
  grip.rotation.x = -0.22;
  deagle.add(grip);

  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 0.58), chromeMat);
  slide.position.set(0, 0.05, 0.24);
  deagle.add(slide);

  const topRib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.56), goldTrim);
  topRib.position.set(0, 0.135, 0.25);
  deagle.add(topRib);

  return deagle;
}

function createRealisticSoldierMesh(primaryArmorHex, secondaryPlateHex, visorHex, isEnforcer = false) {
  const group = new THREE.Group();
  const scale = isEnforcer ? 1.24 : 1.0;

  const undersuitMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.1 });
  const armorMat = new THREE.MeshStandardMaterial({ color: primaryArmorHex, roughness: 0.35, metalness: 0.55 });
  const plateMat = new THREE.MeshStandardMaterial({ color: secondaryPlateHex, roughness: 0.3, metalness: 0.65 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: visorHex,
    emissive: visorHex,
    emissiveIntensity: 0.85,
    roughness: 0.1,
    metalness: 0.9
  });

  const makeLeg = (xOffset) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(xOffset, 0.52, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.48, 10), undersuitMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    legPivot.add(thigh);
    const kneePad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.16), plateMat);
    kneePad.position.set(0, -0.24, 0.09);
    legPivot.add(kneePad);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.3), armorMat);
    boot.position.set(0, -0.44, 0.05);
    boot.castShadow = true;
    legPivot.add(boot);
    return legPivot;
  };

  const leftLeg = makeLeg(-0.2);
  leftLeg.name = "leftLeg";
  group.add(leftLeg);

  const rightLeg = makeLeg(0.2);
  rightLeg.name = "rightLeg";
  group.add(rightLeg);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.72, 12), undersuitMat);
  core.position.y = 0.86;
  core.castShadow = true;
  group.add(core);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 12), plateMat);
  belt.position.y = 0.56;
  group.add(belt);

  const chestVest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.46), armorMat);
  chestVest.position.set(0, 0.94, 0);
  chestVest.castShadow = true;
  group.add(chestVest);

  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.08), plateMat);
  frontPlate.position.set(0, 0.96, 0.24);
  group.add(frontPlate);

  const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.22), plateMat);
  backpack.position.set(0, 0.96, -0.3);
  backpack.castShadow = true;
  group.add(backpack);

  const makeArm = (side) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.46, 1.12, 0);
    const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.34), plateMat);
    pauldron.rotation.z = -side * 0.22;
    pauldron.castShadow = true;
    armGroup.add(pauldron);
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.42), armorMat);
    forearm.position.set(side * -0.06, -0.22, 0.22);
    armGroup.add(forearm);
    return armGroup;
  };
  group.add(makeArm(-1), makeArm(1));

  const helmetGroup = new THREE.Group();
  helmetGroup.position.set(0, 1.44, 0);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 14), armorMat);
  dome.castShadow = true;
  helmetGroup.add(dome);
  const helmetCrest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.54), plateMat);
  helmetCrest.position.set(0, 0.26, -0.02);
  helmetGroup.add(helmetCrest);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.22), visorMat);
  visor.position.set(0, 0.02, 0.22);
  helmetGroup.add(visor);
  group.add(helmetGroup);

  const weaponSocket = new THREE.Group();
  weaponSocket.position.set(0.26, 0.88, 0.35);
  weaponSocket.name = "weaponSocket";

  const akMesh = createAK47Mesh();
  akMesh.name = "ak47Mesh";
  weaponSocket.add(akMesh);

  const deagleMesh = createDesertEagleMesh();
  deagleMesh.name = "deagleMesh";
  deagleMesh.visible = false;
  weaponSocket.add(deagleMesh);

  const flashGroup = new THREE.Group();
  flashGroup.name = "muzzleFlash";
  flashGroup.visible = false;
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 });
  const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 6), flashMat);
  cone1.rotation.x = Math.PI / 2;
  cone1.position.z = 0.25;
  flashGroup.add(cone1);
  flashGroup.position.set(0, 0.04, 1.32);
  weaponSocket.add(flashGroup);

  group.add(weaponSocket);
  group.scale.setScalar(scale);
  return group;
}

function createReal3DBulletMesh(isDeagle, isOverdrive, isEnemy) {
  const bulletGroup = new THREE.Group();
  const casingColor = isEnemy ? 0xf97316 : isDeagle ? 0xfacc15 : 0xfbbf24;
  const tipColor = isEnemy ? 0xef4444 : isDeagle ? 0xffffff : 0xd97706;
  const trailColor = isEnemy ? 0xf97316 : isDeagle || isOverdrive ? 0xfef08a : 0x38bdf8;
  const scale = isDeagle ? 1.45 : 1.0;

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055 * scale, 0.055 * scale, 0.28 * scale, 8),
    new THREE.MeshStandardMaterial({ color: casingColor, emissive: casingColor, emissiveIntensity: 0.45, metalness: 0.85, roughness: 0.2 })
  );
  body.rotation.x = Math.PI / 2;
  bulletGroup.add(body);

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(0.055 * scale, 0.18 * scale, 8),
    new THREE.MeshStandardMaterial({ color: tipColor, emissive: tipColor, emissiveIntensity: 0.6, metalness: 0.9, roughness: 0.15 })
  );
  tip.rotation.x = Math.PI / 2;
  tip.position.z = 0.23 * scale;
  bulletGroup.add(tip);

  const trail = new THREE.Mesh(
    new THREE.ConeGeometry(0.065 * scale, 1.15 * scale, 8),
    new THREE.MeshBasicMaterial({ color: trailColor, transparent: true, opacity: 0.48 })
  );
  trail.rotation.x = -Math.PI / 2;
  trail.position.z = -0.68 * scale;
  bulletGroup.add(trail);

  return bulletGroup;
}

function createKeyMesh() {
  const keyGroup = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.65,
    metalness: 0.85,
    roughness: 0.2
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 10, 20), goldMat);
  ring.position.y = 0.35;
  keyGroup.add(ring);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 0.12), goldMat);
  shaft.position.y = -0.22;
  keyGroup.add(shaft);
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.12), goldMat);
  tooth1.position.set(0.14, -0.35, 0);
  keyGroup.add(tooth1);
  keyGroup.add(new THREE.PointLight(0xfacc15, 2.2, 6));
  return keyGroup;
}

function createPickupMesh(type) {
  const group = new THREE.Group();
  const color = type === "MAGAZINE" ? 0xfacc15 : type === "SHIELD" ? 0x22d3ee : 0x4ade80;
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.65, metalness: 0.5, roughness: 0.25 });

  if (type === "MAGAZINE") {
    group.add(new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.55, 0.22), mat));
  } else if (type === "SHIELD") {
    group.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), mat));
  } else {
    group.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.18), mat), new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), mat));
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.55, 20), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -0.35;
  group.add(ring);
  return group;
}

function createSpecialBoxMesh() {
  const group = new THREE.Group();
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.25 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.8 });

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 1.3), crateMat);
  box.castShadow = true;
  group.add(box);

  const band1 = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 1.36), trimMat);
  const band2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.36, 1.36), trimMat);
  const band3 = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.36, 0.18), trimMat);
  group.add(band1, band2, band3);
  group.add(new THREE.PointLight(0xfacc15, 2.5, 7));
  return group;
}

function createPortalDoorMesh() {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.2 });
  const portalMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.82 });

  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.2, 0.45), frameMat);
  leftPillar.position.set(-1.1, 1.6, 0);
  const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.2, 0.45), frameMat);
  rightPillar.position.set(1.1, 1.6, 0);
  const topArch = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.36, 0.5), frameMat);
  topArch.position.set(0, 3.2, 0);

  const energyField = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.0), portalMat);
  energyField.position.set(0, 1.55, 0);

  group.add(leftPillar, rightPillar, topArch, energyField);
  group.add(new THREE.PointLight(0x38bdf8, 3.5, 10));
  return group;
}

// ==========================================
// 5. ACT 2 & 3 MODELS: DRONE, CLOUDS, MOUNTAINS, TEMPLE, TOWER & INTERCEPTORS
// ==========================================
function createTacticalDroneMesh() {
  const drone = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.75, roughness: 0.25 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.4 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const rearThrusterMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 1.5), bodyMat);
  hull.castShadow = true;
  drone.add(hull);

  const cannonGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.75, 8);
  const leftCannon = new THREE.Mesh(cannonGeo, carbonMat);
  leftCannon.rotation.x = Math.PI / 2;
  leftCannon.position.set(-0.32, -0.08, -0.85);
  const rightCannon = new THREE.Mesh(cannonGeo, carbonMat);
  rightCannon.rotation.x = Math.PI / 2;
  rightCannon.position.set(0.32, -0.08, -0.85);
  drone.add(leftCannon, rightCannon);

  const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.2, 12), rearThrusterMat);
  thruster.rotation.x = Math.PI / 2;
  thruster.position.set(0, 0, 0.8);
  drone.add(thruster);

  const armOffsets = [
    [-0.95, 0.1, -0.75],
    [0.95, 0.1, -0.75],
    [-0.95, 0.1, 0.75],
    [0.95, 0.1, 0.75]
  ];

  const rotors = [];
  armOffsets.forEach(([ax, ay, az]) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.12), carbonMat);
    arm.position.set(ax * 0.55, ay, az * 0.65);
    arm.rotation.y = ax * az > 0 ? 0.65 : -0.65;
    drone.add(arm);

    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 10), carbonMat);
    motor.position.set(ax, ay + 0.06, az);
    drone.add(motor);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.12), glowMat);
    blade.position.set(ax, ay + 0.18, az);
    drone.add(blade);
    rotors.push(blade);
  });

  drone.userData.rotors = rotors;
  return drone;
}

function createEnemyInterceptorMesh() {
  const enemyDrone = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x9f1239, metalness: 0.7, roughness: 0.3 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 1), hullMat);
  body.scale.set(1.3, 0.55, 1.5);
  enemyDrone.add(body);

  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), eyeMat);
  eye.position.set(0, 0, 0.85);
  enemyDrone.add(eye);

  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.45), hullMat);
  enemyDrone.add(wing);

  return enemyDrone;
}

function createCloudClusterMesh() {
  const cloud = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 0.25,
    roughness: 0.95,
    flatShading: true
  });

  const puffs = [
    [0, 0, 0, 2.4],
    [-2.0, -0.3, 0.4, 1.8],
    [2.1, -0.2, -0.3, 1.9],
    [0.6, 0.8, 0.2, 1.7],
    [-0.9, 0.6, -0.4, 1.6]
  ];
  puffs.forEach(([px, py, pz, r]) => {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), cloudMat);
    puff.position.set(px, py, pz);
    cloud.add(puff);
  });
  return cloud;
}

function createSnowMountainMesh(radius, height) {
  const group = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9, flatShading: true });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65, flatShading: true });

  const rockCone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 7), rockMat);
  rockCone.position.y = height / 2;
  rockCone.castShadow = true;
  rockCone.receiveShadow = true;
  group.add(rockCone);

  const snowHeight = height * 0.36;
  const snowRadius = radius * 0.36;
  const snowCap = new THREE.Mesh(new THREE.ConeGeometry(snowRadius, snowHeight, 7), snowMat);
  snowCap.position.y = height - snowHeight / 2 + 0.05;
  group.add(snowCap);

  return group;
}

function createTempleMesh() {
  const temple = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.8, metalness: 0.1 });
  const goldTrim = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 });

  const tiers = [
    { w: 14, h: 2.2, d: 14, y: 1.1 },
    { w: 10.5, h: 2.2, d: 10.5, y: 3.3 },
    { w: 7.0, h: 2.2, d: 7.0, y: 5.5 },
    { w: 3.8, h: 1.6, d: 3.8, y: 7.4 }
  ];
  tiers.forEach((t) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), stoneMat);
    mesh.position.y = t.y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    temple.add(mesh);
  });

  const altar = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 0.5, 16), goldTrim);
  altar.position.y = 8.45;
  temple.add(altar);

  return temple;
}

function createBeaconTowerMesh() {
  const tower = new THREE.Group();
  const towerMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.2 });
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 0.9 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.5, 10, 12), towerMat);
  base.position.y = 5;
  base.castShadow = true;
  tower.add(base);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 4, 12), towerMat);
  spire.position.y = 12;
  tower.add(spire);

  const socket = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.4, 0.5, 16), goldMat);
  socket.position.y = 14.25;
  tower.add(socket);

  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.16, 12, 24), beaconMat);
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.y = 14.5;
  tower.add(crownRing);

  const skyBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.6, 160, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide
    })
  );
  skyBeam.position.y = 94;
  skyBeam.visible = false;
  skyBeam.name = "skyBeam";
  tower.add(skyBeam);

  tower.add(new THREE.PointLight(0x4ade80, 4, 25));
  return tower;
}

// ==========================================
// 6. GAME STATE & ACT CONTROLLERS
// ==========================================
const activeCodes = new Set();
const raycaster = new THREE.Raycaster();
const mouseNDC = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const aimPoint = new THREE.Vector3(0, 0, 0);

let currentStageIndex = 0;
let cameraMode = "ISO";
let isPaused = false;
let screenShake = 0;
let stageBannerTimer = 0;
let lastTime = performance.now();
let gameState = "BRIEFING";

// Act 1 Entities
let player;
let shieldDomeMesh;
let wallData = [];
let wallMeshes = [];
let laserData = [];
let laserMeshes = [];
let enemies = [];
let bullets = [];
let enemyBullets = [];
let shellCasings = [];
let shockwaves = [];
let particles = [];
let pickups = [];
let floatingPopups = [];
let keyObj;
let destMesh;
let destRing;
let specialBoxObj = null;
let portalDoorObj = null;

// Act 2 & Act 3 Drone Flight Entities
const droneWorldGroup = new THREE.Group();
scene.add(droneWorldGroup);
let droneState = null;
let droneObstacles = [];
let droneClouds = [];
let droneBullets = [];
let enemyInterceptors = [];
let fallingBoulders = [];

function clearStageObjects() {
  wallMeshes.forEach((m) => arenaGroup.remove(m));
  laserMeshes.forEach((m) => arenaGroup.remove(m));
  enemies.forEach((e) => arenaGroup.remove(e.mesh));
  bullets.forEach((b) => scene.remove(b.mesh));
  enemyBullets.forEach((b) => scene.remove(b.mesh));
  shellCasings.forEach((s) => scene.remove(s.mesh));
  shockwaves.forEach((sw) => scene.remove(sw.mesh));
  particles.forEach((p) => scene.remove(p.mesh));
  pickups.forEach((p) => arenaGroup.remove(p.mesh));
  floatingPopups.forEach((fp) => fp.el.remove());

  if (keyObj && keyObj.mesh) arenaGroup.remove(keyObj.mesh);
  if (destMesh) arenaGroup.remove(destMesh);
  if (destRing) arenaGroup.remove(destRing);
  if (specialBoxObj && specialBoxObj.mesh) arenaGroup.remove(specialBoxObj.mesh);
  if (portalDoorObj && portalDoorObj.mesh) arenaGroup.remove(portalDoorObj.mesh);

  wallData = [];
  wallMeshes = [];
  laserData = [];
  laserMeshes = [];
  enemies = [];
  bullets = [];
  enemyBullets = [];
  shellCasings = [];
  shockwaves = [];
  particles = [];
  pickups = [];
  floatingPopups = [];
  specialBoxObj = null;
  portalDoorObj = null;
}

function clearDroneWorld() {
  while (droneWorldGroup.children.length > 0) {
    droneWorldGroup.remove(droneWorldGroup.children[0]);
  }
  droneBullets.forEach((b) => scene.remove(b.mesh));
  droneObstacles = [];
  droneClouds = [];
  droneBullets = [];
  enemyInterceptors = [];
  fallingBoulders = [];
  droneState = null;
}

function initPlayer() {
  if (player && player.mesh) arenaGroup.remove(player.mesh);

  const playerMesh = createRealisticSoldierMesh(0x0369a1, 0x94a3b8, 0x38bdf8, false);
  arenaGroup.add(playerMesh);

  shieldDomeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.25, 22, 16),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.22, wireframe: true })
  );
  shieldDomeMesh.position.y = 0.9;
  shieldDomeMesh.visible = false;
  playerMesh.add(shieldDomeMesh);

  player = {
    mesh: playerMesh,
    radius: 0.65,
    speed: 0.175,
    hp: 100,
    maxHp: 100,
    shield: 0,
    maxShield: 50,
    activeWeapon: 1,
    deagleAmmo: 7,
    maxDeagleAmmo: 28,
    overdriveCharge: 40,
    overdriveTimer: 0,
    angle: 0,
    walkCycle: 0,
    recoilKick: 0,
    flashTimer: 0,
    fireCooldown: 0,
    dashTimer: 0,
    dashCooldown: 0,
    maxDashCooldown: 42,
    dashVx: 0,
    dashVz: 0,
    invulnTimer: 0
  };
}

function startNewCampaign(showBriefing = false) {
  currentStageIndex = 0;
  isPaused = false;
  activeCodes.clear();
  clearDroneWorld();
  setIndoorAtmosphere();

  arenaGroup.visible = true;
  soldierHudEl.classList.remove("hidden");
  droneHudEl.classList.add("hidden");
  shieldGroupEl.classList.remove("hidden");
  camBtn.classList.remove("hidden");
  hpLabelEl.textContent = "ARMOR HP";

  initPlayer();
  loadStage(0, false);

  if (showBriefing) {
    gameState = "BRIEFING";
    showModal(
      "3D TACTICAL STORY MODE",
      "KEY EXTRACTION 3D",
      "Clear 3 sectors, enter the ground portal, place the Temple's Magic Ball atop the Beacon Tower, and blast your way out during the canyon collapse!",
      "DEPLOY AGENT"
    );
  } else {
    hideModal();
  }
  updateHUD();
}

function retryCurrentStage() {
  isPaused = false;
  activeCodes.clear();

  if (droneState) {
    hideModal();
    if (gameState === "DRONE_ESCAPE" || (gameState === "GAME_OVER" && droneState.isEscapePhase)) {
      startDroneAct(true);
    } else {
      startDroneAct(false);
    }
    return;
  }

  player.hp = player.maxHp;
  player.shield = 0;
  switchWeapon(1);
  player.deagleAmmo = Math.max(player.deagleAmmo, 7);
  player.overdriveTimer = 0;
  player.overdriveCharge = currentStageIndex > 0 ? 100 : 40;
  hideModal();
  loadStage(currentStageIndex, true);
}

function loadStage(index, isRetry = false) {
  clearStageObjects();
  clearDroneWorld();
  setIndoorAtmosphere();
  arenaGroup.visible = true;
  soldierHudEl.classList.remove("hidden");
  droneHudEl.classList.add("hidden");
  shieldGroupEl.classList.remove("hidden");
  camBtn.classList.remove("hidden");
  hpLabelEl.textContent = "ARMOR HP";

  currentStageIndex = index;
  isPaused = false;
  const cfg = STAGES_3D[index];
  gameState = "COMBAT";
  screenShake = 0;
  stageBannerTimer = 110;

  stageBannerEl.textContent = cfg.name;
  stageBannerEl.classList.remove("hidden");

  player.mesh.position.set(cfg.playerStart.x, 0, cfg.playerStart.z);
  player.dashTimer = 0;
  player.invulnTimer = 30;
  if (!isRetry && index > 0) {
    player.overdriveCharge = 100;
  }

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.45 });
  for (const w of cfg.walls) {
    wallData.push({ ...w });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w.w, 2.2, w.d), wallMat);
    mesh.position.set(w.x, 1.1, w.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    arenaGroup.add(mesh);
    wallMeshes.push(mesh);
  }

  const laserMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.78 });
  for (const l of cfg.lasers) {
    laserData.push({ ...l });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(l.w, 1.8, l.d), laserMat);
    mesh.position.set(l.x, 0.9, l.z);
    mesh.visible = false;
    arenaGroup.add(mesh);
    laserMeshes.push(mesh);
  }

  cfg.enemies.forEach((e, idx) => {
    const isEnforcer = e.type === "ENFORCER";
    const mesh = createRealisticSoldierMesh(
      isEnforcer ? 0x18181b : 0x881337,
      isEnforcer ? 0xd97706 : 0x334155,
      isEnforcer ? 0xfacc15 : 0xf43f5e,
      isEnforcer
    );
    mesh.position.set(e.x, 0, e.z);
    arenaGroup.add(mesh);

    enemies.push({
      type: e.type,
      mesh,
      radius: isEnforcer ? 0.8 : 0.65,
      minZ: e.minZ,
      maxZ: e.maxZ,
      dir: e.dir,
      speed: isEnforcer ? 0.042 : 0.06,
      hp: isEnforcer ? 6 : 3,
      maxHp: isEnforcer ? 6 : 3,
      walkCycle: idx * 1.4,
      flashTimer: 0,
      shootTimer: 50 + idx * 14
    });
  });

  const keyMesh = createKeyMesh();
  keyMesh.position.set(cfg.keyPos.x, -1.5, cfg.keyPos.z);
  keyMesh.visible = false;
  arenaGroup.add(keyMesh);

  keyObj = { mesh: keyMesh, x: cfg.keyPos.x, z: cfg.keyPos.z, spawnProgress: 0 };

  destMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, 0.12, 28),
    new THREE.MeshStandardMaterial({ color: 0x334155, emissive: 0x1e293b, emissiveIntensity: 0.4 })
  );
  destMesh.position.set(cfg.destPos.x, 0.06, cfg.destPos.z);
  destMesh.receiveShadow = true;
  arenaGroup.add(destMesh);

  destRing = new THREE.Mesh(
    new THREE.RingGeometry(1.65, 1.85, 32),
    new THREE.MeshBasicMaterial({ color: 0x475569, side: THREE.DoubleSide })
  );
  destRing.rotation.x = -Math.PI / 2;
  destRing.position.set(cfg.destPos.x, 0.08, cfg.destPos.z);
  arenaGroup.add(destRing);

  syncPauseButton();
  updateHUD();
}

// ==========================================
// 7. ACT 2 & ACT 3: REALISTIC BLUE-SKY CANYON + REVERSE ESCAPE
// ==========================================
function startDroneAct(startAtEscape = false) {
  clearStageObjects();
  clearDroneWorld();
  setBlueSkyAtmosphere();
  arenaGroup.visible = false;

  soldierHudEl.classList.add("hidden");
  droneHudEl.classList.remove("hidden");
  shieldGroupEl.classList.add("hidden");
  camBtn.classList.add("hidden");
  hpLabelEl.textContent = "DRONE HULL";

  const valleyFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 520),
    new THREE.MeshStandardMaterial({ color: 0x365314, roughness: 0.92 })
  );
  valleyFloor.rotation.x = -Math.PI / 2;
  valleyFloor.position.set(0, 0, -180);
  valleyFloor.receiveShadow = true;
  droneWorldGroup.add(valleyFloor);

  const riverMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 520),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2, metalness: 0.6 })
  );
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.set(0, 0.03, -180);
  droneWorldGroup.add(riverMesh);

  for (let c = 0; c < 26; c++) {
    const cloud = createCloudClusterMesh();
    const cx = (Math.random() - 0.5) * 90;
    const cy = 22 + Math.random() * 14;
    const cz = 20 - c * 16;
    cloud.position.set(cx, cy, cz);
    droneWorldGroup.add(cloud);
    droneClouds.push({ mesh: cloud, speed: 0.015 + Math.random() * 0.02 });
  }

  const droneMesh = createTacticalDroneMesh();
  droneWorldGroup.add(droneMesh);

  const templeMesh = createTempleMesh();
  templeMesh.position.set(0, 0, -75);
  droneWorldGroup.add(templeMesh);

  const escapeGateMesh = createPortalDoorMesh();
  escapeGateMesh.position.set(0, 8.0, -12);
  escapeGateMesh.scale.setScalar(2.4);
  escapeGateMesh.visible = false;
  droneWorldGroup.add(escapeGateMesh);

  const magicOrbGroup = new THREE.Group();
  const orbCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 20, 20),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 1.4,
      roughness: 0.1
    })
  );
  const orbHalo = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.06, 10, 24),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  magicOrbGroup.add(orbCore, orbHalo, new THREE.PointLight(0xfacc15, 4, 18));
  droneWorldGroup.add(magicOrbGroup);

  const towerMesh = createBeaconTowerMesh();
  towerMesh.position.set(0, 0, -340);
  droneWorldGroup.add(towerMesh);

  const ruinMat = new THREE.MeshStandardMaterial({ color: 0x78716c, metalness: 0.2, roughness: 0.75 });

  for (let z = -102; z >= -318; z -= 18) {
    [-21, 21].forEach((sideX) => {
      const ridge = createSnowMountainMesh(8.5, 28 + Math.random() * 8);
      ridge.position.set(sideX, 0, z + (Math.random() - 0.5) * 6);
      droneWorldGroup.add(ridge);
    });

    const laneChoices = [-8.5, -3.0, 3.0, 8.5];
    const safeLaneIndex = Math.floor(Math.random() * laneChoices.length);

    laneChoices.forEach((lx, idx) => {
      if (idx === safeLaneIndex || Math.random() < 0.35) return;

      const isMountain = Math.random() < 0.55;
      if (isMountain) {
        const height = 14 + Math.random() * 7;
        const radius = 2.7 + Math.random() * 0.7;
        const mMesh = createSnowMountainMesh(radius, height);
        mMesh.position.set(lx, 0, z);
        droneWorldGroup.add(mMesh);

        droneObstacles.push({ x: lx, z, radius: radius * 0.65, maxY: height * 0.85 });
      } else {
        const height = 13 + Math.random() * 6;
        const w = 2.4;
        const tMesh = new THREE.Mesh(new THREE.BoxGeometry(w, height, w), ruinMat);
        tMesh.position.set(lx, height / 2, z);
        tMesh.rotation.z = (Math.random() - 0.5) * 0.22;
        tMesh.castShadow = true;
        droneWorldGroup.add(tMesh);

        droneObstacles.push({ x: lx, z, radius: 1.55, maxY: height });
      }
    });
  }

  droneState = {
    mesh: droneMesh,
    towerMesh,
    escapeGateMesh,
    magicOrb: magicOrbGroup,
    orbHalo,
    hasMagicBall: false,
    isEscapePhase: startAtEscape,
    animTimer: 0,
    x: 0,
    y: 9.5,
    z: 0,
    vx: 0,
    vy: 0,
    tiltRoll: 0,
    tiltPitch: 0,
    hp: 100,
    maxHp: 100,
    invulnTimer: 0,
    fireCooldown: 0,
    boulderSpawnTimer: 0,
    interceptorSpawnTimer: 0,
    forwardSpeed: 0.42,
    towerZ: -340,
    escapeZ: -12
  };

  if (startAtEscape) {
    beginAct3ReverseEscape();
  } else {
    gameState = "DRONE_TO_TEMPLE";
    droneMesh.position.set(0, 9.5, 0);
    magicOrbGroup.position.set(0, 10.2, -75);
    stageBannerTimer = 120;
    stageBannerEl.textContent = "ACT 2: BLUE SKY FLIGHT — REACH THE TEMPLE SUMMIT";
    stageBannerEl.classList.remove("hidden");
  }

  updateHUD();
}

function beginAct3ReverseEscape() {
  const d = droneState;
  d.isEscapePhase = true;
  d.hasMagicBall = false;
  d.x = 0;
  d.y = 14.8;
  d.z = -332;
  d.vx = 0;
  d.vy = 0;
  d.hp = 100;
  d.forwardSpeed = 0.55;
  d.escapeGateMesh.visible = true;

  d.magicOrb.position.set(0, 14.9, d.towerZ);
  const beam = d.towerMesh.getObjectByName("skyBeam");
  if (beam) beam.visible = true;

  d.mesh.rotation.y = Math.PI;
  gameState = "DRONE_ESCAPE";

  stageBannerTimer = 140;
  stageBannerEl.textContent = "ACT 3: CANYON COLLAPSE! SHOOT BOULDERS & INTERCEPTORS TO ESCAPE!";
  stageBannerEl.classList.remove("hidden");
  updateHUD();
}

function fireDroneCannons() {
  if (!droneState || gameState !== "DRONE_ESCAPE" || isPaused) return;
  if (droneState.fireCooldown > 0) return;

  droneState.fireCooldown = 10;
  SoundFX.droneCannon();

  [-0.36, 0.36].forEach((offsetX) => {
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 1.1, 8),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(droneState.x + offsetX, droneState.y - 0.1, droneState.z + 1.2);
    scene.add(bolt);

    droneBullets.push({
      mesh: bolt,
      vz: 1.45
    });
  });
}

// ==========================================
// 8. UI, MODAL & FLOATING 3D POPUPS
// ==========================================
function showModal(tag, title, subtitle, btnLabel) {
  modalTagEl.textContent = tag;
  modalTitleEl.textContent = title;
  modalSubtitleEl.textContent = subtitle;
  modalActionBtn.textContent = btnLabel;
  modalOverlayEl.classList.remove("hidden");
}

function hideModal() {
  modalOverlayEl.classList.add("hidden");
}

function togglePause() {
  if (gameState === "BRIEFING" || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;
  isPaused = !isPaused;
  activeCodes.clear();
  syncPauseButton();

  if (isPaused) {
    showModal("SYSTEM HALTED", "TACTICAL PAUSE", "Simulation paused. Click RESUME or press P to continue.", "RESUME MISSION");
  } else {
    hideModal();
  }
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

function toggleCameraMode() {
  cameraMode = cameraMode === "ISO" ? "ACTION" : "ISO";
  camBtn.textContent = cameraMode === "ISO" ? "CAM: ISO [C]" : "CAM: ACTION [C]";
}

function switchWeapon(slot) {
  if (slot !== 1 && slot !== 2) return;
  player.activeWeapon = slot;

  const ak = player.mesh.getObjectByName("ak47Mesh");
  const deagle = player.mesh.getObjectByName("deagleMesh");
  const flash = player.mesh.getObjectByName("muzzleFlash");

  if (ak && deagle) {
    ak.visible = slot === 1;
    deagle.visible = slot === 2;
  }
  if (flash) {
    flash.position.z = slot === 2 ? 0.65 : 1.32;
  }

  SoundFX.switchGun();
  updateHUD();
}

function spawn3DFloatingText(worldPos, text, color) {
  const el = document.createElement("div");
  el.className = "float-label";
  el.textContent = text;
  el.style.color = color;
  floatingLayerEl.appendChild(el);

  floatingPopups.push({
    el,
    pos: worldPos.clone().add(new THREE.Vector3(0, 1.85, 0)),
    life: 1
  });
}

function updateFloatingPopups(dt) {
  for (let i = floatingPopups.length - 1; i >= 0; i--) {
    const fp = floatingPopups[i];
    fp.pos.y += 0.025 * dt;
    fp.life -= 0.022 * dt;

    if (fp.life <= 0) {
      fp.el.remove();
      floatingPopups.splice(i, 1);
      continue;
    }

    const projected = fp.pos.clone().project(camera);
    const sx = (projected.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-projected.y * 0.5 + 0.5) * window.innerHeight;
    fp.el.style.left = `${sx}px`;
    fp.el.style.top = `${sy}px`;
    fp.el.style.opacity = Math.max(0, fp.life);
  }
}

function updateHUD() {
  if (droneState) {
    const safeHp = Math.max(0, droneState.hp);
    hpTextEl.textContent = safeHp;
    hpFillEl.style.width = `${(safeHp / droneState.maxHp) * 100}%`;
    hpFillEl.classList.toggle("low", safeHp <= 35);

    if (gameState === "DRONE_ESCAPE") {
      stageBadgeEl.innerHTML = `ACT 3 • <span>CANYON ESCAPE</span>`;
      droneTargetLabelEl.textContent = "DISTANCE TO PORTAL";
      droneFireBadgeEl.textContent = "CLICK / F • NOSE CANNONS";
      droneSubHintEl.textContent = "BLAST FALLING BOULDERS & INTERCEPTOR DRONES!";

      const rem = Math.max(0, Math.round(Math.abs(droneState.escapeZ - droneState.z)));
      droneDistTextEl.textContent = `${rem}M`;
      const pct = Math.min(100, Math.max(0, ((328 - rem) / 328) * 100));
      droneProgressFillEl.style.width = `${pct}%`;

      objectiveTextEl.textContent = "ESCAPE THE COLLAPSING CANYON — SHOOT OBSTACLES!";
      objectiveTextEl.style.color = "#f97316";
    } else {
      stageBadgeEl.innerHTML = `ACT 2 • <span>SKY FLIGHT</span>`;
      droneTargetLabelEl.textContent = "DISTANCE TO TOWER";
      droneFireBadgeEl.textContent = "A / D • BANKING TILT";
      droneSubHintEl.textContent = "W / S ALTITUDE • WEAVE THROUGH CANYON PEAKS";

      const rem = Math.max(0, Math.round(Math.abs(droneState.towerZ - droneState.z)));
      droneDistTextEl.textContent = `${rem}M`;
      const pct = Math.min(100, Math.max(0, ((340 - rem) / 340) * 100));
      droneProgressFillEl.style.width = `${pct}%`;

      if (gameState === "DRONE_TO_TEMPLE") {
        objectiveTextEl.textContent = "FLY TO TEMPLE ROOF & GRAB SHINING MAGIC BALL";
        objectiveTextEl.style.color = "#facc15";
      } else if (gameState === "DRONE_TO_TOWER") {
        objectiveTextEl.textContent = "TILT LEFT/RIGHT THROUGH MOUNTAINS TO BEACON TOWER!";
        objectiveTextEl.style.color = "#4ade80";
      } else if (gameState === "DRONE_TOWER_ANIM") {
        objectiveTextEl.textContent = "SEATING MAGIC BALL ON BEACON TOWER...";
        objectiveTextEl.style.color = "#38bdf8";
      }
    }
    return;
  }

  stageBadgeEl.innerHTML = `ACT 1 • SECTOR <span id="stage-num">0${currentStageIndex + 1} / 0${STAGES_3D.length}</span>`;

  const safeHp = Math.max(0, player.hp);
  hpTextEl.textContent = safeHp;
  hpFillEl.style.width = `${(safeHp / player.maxHp) * 100}%`;
  hpFillEl.classList.toggle("low", safeHp <= 35);

  const safeShield = Math.max(0, player.shield);
  shieldTextEl.textContent = safeShield;
  shieldFillEl.style.width = `${(safeShield / player.maxShield) * 100}%`;
  shieldDomeMesh.visible = safeShield > 0;

  slot1El.classList.toggle("active", player.activeWeapon === 1);
  slot2El.classList.toggle("active", player.activeWeapon === 2);

  if (player.deagleAmmo > 0) {
    railgunAmmoTextEl.textContent = `MAG: ${player.deagleAmmo}`;
    railgunAmmoTextEl.classList.remove("zero");
    slot2El.classList.remove("empty");
  } else {
    railgunAmmoTextEl.textContent = "EMPTY";
    railgunAmmoTextEl.classList.add("zero");
    slot2El.classList.add("empty");
  }

  if (player.overdriveTimer > 0) {
    const pct = Math.ceil((player.overdriveTimer / 300) * 100);
    overdrivePctEl.textContent = "ACTIVE";
    overdriveFillEl.style.width = `${pct}%`;
    overdriveCardEl.classList.add("overdrive-ready");
  } else {
    const charge = Math.floor(player.overdriveCharge);
    overdrivePctEl.textContent = `${charge}%`;
    overdriveFillEl.style.width = `${charge}%`;
    overdriveCardEl.classList.toggle("overdrive-ready", charge >= 100);
  }

  if (gameState === "COMBAT") {
    objectiveTextEl.textContent = `ELIMINATE HOSTILES (${enemies.length} LEFT)`;
    objectiveTextEl.style.color = "#38bdf8";
  } else if (gameState === "KEY_SPAWNED") {
    objectiveTextEl.textContent = "KEY EMERGED — COLLECT GOLDEN KEY";
    objectiveTextEl.style.color = "#facc15";
  } else if (gameState === "CARRYING_KEY") {
    objectiveTextEl.textContent = "LOCKDOWN — DELIVER KEY TO EXTRACT";
    objectiveTextEl.style.color = "#f97316";
  } else if (gameState === "SPECIAL_BOX") {
    objectiveTextEl.textContent = "SPECIAL RELIC BOX SPAWNED — SHOOT THE BOX!";
    objectiveTextEl.style.color = "#facc15";
  } else if (gameState === "PORTAL_OPEN") {
    objectiveTextEl.textContent = "PORTAL DOOR OPENED — ENTER THE DOOR!";
    objectiveTextEl.style.color = "#38bdf8";
  }
}

// ==========================================
// 9. COMBAT, BURST EFFECTS & SHELL CASINGS
// ==========================================
function circleBoxCollision(cx, cz, cr, box) {
  const halfW = box.w / 2;
  const halfD = box.d / 2;
  const closestX = Math.max(box.x - halfW, Math.min(cx, box.x + halfW));
  const closestZ = Math.max(box.z - halfD, Math.min(cz, box.z + halfD));
  const dx = cx - closestX;
  const dz = cz - closestZ;
  return dx * dx + dz * dz < cr * cr;
}

function moveWithCollisions(mesh, radius, dx, dz) {
  const maxX = ARENA_W / 2 - radius;
  const maxZ = ARENA_D / 2 - radius;

  if (dx !== 0) {
    mesh.position.x = Math.max(-maxX, Math.min(maxX, mesh.position.x + dx));
    for (const w of wallData) {
      if (circleBoxCollision(mesh.position.x, mesh.position.z, radius, w)) {
        mesh.position.x -= dx;
        break;
      }
    }
  }

  if (dz !== 0) {
    mesh.position.z = Math.max(-maxZ, Math.min(maxZ, mesh.position.z + dz));
    for (const w of wallData) {
      if (circleBoxCollision(mesh.position.x, mesh.position.z, radius, w)) {
        mesh.position.z -= dz;
        break;
      }
    }
  }
}

function spawn3DBurstEffect(x, y, z, colorHex, sparkCount, scale = 1.0) {
  const sparkMat = new THREE.MeshBasicMaterial({ color: colorHex });
  const sparkGeo = new THREE.BoxGeometry(0.08 * scale, 0.08 * scale, 0.34 * scale);

  for (let i = 0; i < sparkCount; i++) {
    const mesh = new THREE.Mesh(sparkGeo, sparkMat);
    mesh.position.set(x, y, z);

    const yaw = Math.random() * Math.PI * 2;
    const pitch = (Math.random() - 0.35) * 1.1;
    const speed = (0.12 + Math.random() * 0.22) * scale;

    const vx = Math.cos(yaw) * Math.cos(pitch) * speed;
    const vy = Math.sin(pitch) * speed + 0.06;
    const vz = Math.sin(yaw) * Math.cos(pitch) * speed;

    mesh.lookAt(x + vx, y + vy, z + vz);
    scene.add(mesh);
    particles.push({ mesh, vx, vy, vz, life: 1 });
  }

  const ringMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.15 * scale, 0.32 * scale, 20),
    new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
  );
  ringMesh.position.set(x, y, z);
  ringMesh.lookAt(camera.position);
  scene.add(ringMesh);
  shockwaves.push({ mesh: ringMesh, scale: 1, growth: 0.24 * scale, life: 1 });
}

function spawn3DShellCasing(x, y, z, shooterAngle) {
  const casing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 })
  );
  casing.position.set(x, y, z);
  scene.add(casing);

  const rightAngle = shooterAngle - Math.PI / 2;
  const speed = 0.08 + Math.random() * 0.05;
  shellCasings.push({
    mesh: casing,
    vx: Math.sin(rightAngle) * speed,
    vy: 0.11 + Math.random() * 0.04,
    vz: Math.cos(rightAngle) * speed,
    rx: Math.random() * 0.4,
    rz: Math.random() * 0.4,
    life: 1
  });
}

function spawn3DLootDrop(x, z, isEnforcer) {
  const addDrop = (dx, type) => {
    const mesh = createPickupMesh(type);
    mesh.position.set(x + dx, -0.8, z);
    arenaGroup.add(mesh);
    pickups.push({ mesh, x: x + dx, z, type, spawnProgress: 0 });
  };

  if (isEnforcer) {
    addDrop(-0.65, "MAGAZINE");
    addDrop(0.65, Math.random() < 0.5 ? "SHIELD" : "HP");
    return;
  }

  if (Math.random() > 0.65) return;
  addDrop(0, Math.random() < 0.5 ? "SHIELD" : "HP");
}

function activateOverdrive() {
  if (droneState || isPaused || gameState === "BRIEFING" || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;
  if (player.overdriveCharge < 100 || player.overdriveTimer > 0) return;

  player.overdriveCharge = 0;
  player.overdriveTimer = 300;
  screenShake = 0.35;
  spawn3DBurstEffect(player.mesh.position.x, 1.0, player.mesh.position.z, 0xfacc15, 22, 1.5);
  spawn3DFloatingText(player.mesh.position, "OVERDRIVE!", "#facc15");
  SoundFX.overdrive();
  updateHUD();
}

function fireWeapon() {
  if (droneState) {
    fireDroneCannons();
    return;
  }
  if (isPaused || gameState === "BRIEFING" || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;
  if (player.fireCooldown > 0) return;

  const isOD = player.overdriveTimer > 0;
  const usingDeagle = player.activeWeapon === 2;

  if (usingDeagle && player.deagleAmmo <= 0) {
    switchWeapon(1);
    return;
  }

  player.flashTimer = 4;
  player.recoilKick = usingDeagle ? 0.24 : 0.12;
  const flash = player.mesh.getObjectByName("muzzleFlash");
  if (flash) {
    flash.visible = true;
    flash.rotation.z = Math.random() * Math.PI * 2;
    flash.scale.setScalar(usingDeagle ? 1.4 : 1.0);
  }

  const dirX = Math.sin(player.angle);
  const dirZ = Math.cos(player.angle);
  spawn3DShellCasing(
    player.mesh.position.x + dirX * 0.55,
    0.96,
    player.mesh.position.z + dirZ * 0.55,
    player.angle
  );

  const spawnRealBullet = (angleOffset, speed, damage, piercing) => {
    const a = player.angle + angleOffset;
    const bx = Math.sin(a);
    const bz = Math.cos(a);

    const mesh = createReal3DBulletMesh(usingDeagle, isOD, false);
    const muzzleDist = usingDeagle ? 1.05 : 1.55;
    mesh.position.set(
      player.mesh.position.x + bx * muzzleDist,
      0.92,
      player.mesh.position.z + bz * muzzleDist
    );
    mesh.rotation.y = a;
    scene.add(mesh);

    bullets.push({
      mesh,
      vx: bx * speed,
      vz: bz * speed,
      damage,
      piercing,
      hitSet: new Set(),
      isDeagle: usingDeagle
    });
  };

  if (usingDeagle) {
    player.deagleAmmo -= 1;
    player.fireCooldown = isOD ? 11 : 17;
    const angles = isOD ? [-0.1, 0, 0.1] : [0];
    angles.forEach((off) => spawnRealBullet(off, 0.78, 3.5, true));
    screenShake = 0.24;
    SoundFX.shoot(isOD, true);
    updateHUD();

    if (player.deagleAmmo <= 0) {
      setTimeout(() => {
        if (player.deagleAmmo <= 0) switchWeapon(1);
      }, 180);
    }
  } else {
    player.fireCooldown = isOD ? 6 : 10;
    if (isOD) {
      [-0.14, 0, 0.14].forEach((off) => spawnRealBullet(off, 0.65, 1.5, false));
      screenShake = 0.15;
    } else {
      spawnRealBullet(0, 0.6, 1, false);
      screenShake = 0.09;
    }
    SoundFX.shoot(isOD, false);
  }
}

function triggerDash() {
  if (droneState || isPaused || gameState === "BRIEFING" || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;
  if (player.dashCooldown > 0) return;

  let mx = 0;
  let mz = 0;
  if (activeCodes.has("KeyW") || activeCodes.has("ArrowUp")) mz -= 1;
  if (activeCodes.has("KeyS") || activeCodes.has("ArrowDown")) mz += 1;
  if (activeCodes.has("KeyA") || activeCodes.has("ArrowLeft")) mx -= 1;
  if (activeCodes.has("KeyD") || activeCodes.has("ArrowRight")) mx += 1;

  if (mx === 0 && mz === 0) {
    mx = Math.sin(player.angle);
    mz = Math.cos(player.angle);
  } else {
    const inv = 1 / Math.hypot(mx, mz);
    mx *= inv;
    mz *= inv;
  }

  player.dashVx = mx * 0.54;
  player.dashVz = mz * 0.54;
  player.dashTimer = 8;
  player.dashCooldown = player.maxDashCooldown;
  player.invulnTimer = 14;
  spawn3DBurstEffect(player.mesh.position.x, 0.6, player.mesh.position.z, 0x38bdf8, 8, 0.9);
}

function damagePlayer(amount) {
  if (player.invulnTimer > 0 || gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;

  let remaining = amount;
  if (player.shield > 0) {
    const absorbed = Math.min(player.shield, remaining);
    player.shield -= absorbed;
    remaining -= absorbed;
    spawn3DBurstEffect(player.mesh.position.x, 0.9, player.mesh.position.z, 0x22d3ee, 10, 1.1);
    spawn3DFloatingText(player.mesh.position, `-${absorbed} SHIELD`, "#22d3ee");
    SoundFX.shieldBlock();
  }

  if (remaining > 0) {
    player.hp -= remaining;
    spawn3DBurstEffect(player.mesh.position.x, 0.9, player.mesh.position.z, 0xf43f5e, 12, 1.1);
    spawn3DFloatingText(player.mesh.position, `-${remaining} HP`, "#f43f5e");
    SoundFX.hit();
  }

  player.invulnTimer = 26;
  screenShake = 0.25;
  updateHUD();

  if (player.hp <= 0) {
    gameState = "GAME_OVER";
    activeCodes.clear();
    updateHUD();
    showModal(
      "CASUALTY REPORT",
      "MISSION FAILED",
      `Your soldier fell in ${STAGES_3D[currentStageIndex].name}. Click RETRY STAGE to respawn at this sector.`,
      "RETRY STAGE"
    );
  }
}

// ==========================================
// 10. MAIN SIMULATION LOOP (ACT 1, ACT 2 & ACT 3)
// ==========================================
function animateSoldierLegs(soldierMesh, walkCycle, isMoving) {
  const leftLeg = soldierMesh.getObjectByName("leftLeg");
  const rightLeg = soldierMesh.getObjectByName("rightLeg");
  if (!leftLeg || !rightLeg) return;

  if (isMoving) {
    leftLeg.rotation.x = Math.sin(walkCycle) * 0.55;
    rightLeg.rotation.x = -Math.sin(walkCycle) * 0.55;
  } else {
    leftLeg.rotation.x *= 0.8;
    rightLeg.rotation.x *= 0.8;
  }
}

function damageDrone(amount, reasonText) {
  const d = droneState;
  if (!d || d.invulnTimer > 0) return;

  d.hp -= amount;
  d.invulnTimer = 35;
  screenShake = 0.45;
  spawn3DBurstEffect(d.x, d.y, d.z, 0xf43f5e, 18, 1.3);
  spawn3DFloatingText(d.mesh.position, reasonText, "#f43f5e");
  SoundFX.hit();
  updateHUD();

  if (d.hp <= 0) {
    gameState = "GAME_OVER";
    activeCodes.clear();
    showModal(
      "DRONE HULL CRITICAL",
      "FLIGHT FAILED",
      d.isEscapePhase
        ? "Your drone was destroyed during the canyon collapse. Click RETRY STAGE to relaunch from the Beacon Tower!"
        : "Your drone crashed into the canyon peaks. Click RETRY STAGE to relaunch!",
      "RETRY FLIGHT"
    );
  }
}

function updateDroneFlight(dt) {
  const d = droneState;
  if (!d) return;

  if (d.invulnTimer > 0) d.invulnTimer = Math.max(0, d.invulnTimer - dt);
  if (d.fireCooldown > 0) d.fireCooldown = Math.max(0, d.fireCooldown - dt);

  droneClouds.forEach((c) => {
    c.mesh.position.x += c.speed * dt;
    if (c.mesh.position.x > 55) c.mesh.position.x = -55;
  });

  d.mesh.userData.rotors.forEach((r, idx) => {
    r.rotation.y += (idx % 2 === 0 ? 0.55 : -0.55) * dt;
  });

  if (gameState === "DRONE_TOWER_ANIM") {
    d.animTimer += dt;
    const progress = Math.min(1, d.animTimer / 150);

    d.x += (0 - d.x) * 0.08 * dt;
    d.y += (16.5 - d.y) * 0.08 * dt;
    d.z += ((d.towerZ + 1.8) - d.z) * 0.08 * dt;
    d.mesh.position.set(d.x, d.y, d.z);
    d.mesh.rotation.z *= 0.85;
    d.mesh.rotation.x *= 0.85;

    const orbStartY = d.y + 0.5;
    const orbEndY = 14.85;
    d.magicOrb.position.set(0, orbStartY + (orbEndY - orbStartY) * progress, d.towerZ);
    d.orbHalo.rotation.y += 0.14 * dt;

    const orbitAngle = progress * Math.PI * 1.15;
    camera.position.set(Math.sin(orbitAngle) * 11, 16.5, d.towerZ + Math.cos(orbitAngle) * 11);
    camera.lookAt(0, 14.8, d.towerZ);

    const beam = d.towerMesh.getObjectByName("skyBeam");
    if (progress >= 0.72 && beam && !beam.visible) {
      beam.visible = true;
      screenShake = 0.5;
      spawn3DBurstEffect(0, 14.9, d.towerZ, 0x4ade80, 42, 2.4);
      spawn3DFloatingText(d.magicOrb.position, "BEACON IGNITED — CANYON COLLAPSING!", "#4ade80");
      SoundFX.beaconIgnite();
    }

    if (d.animTimer >= 165) {
      beginAct3ReverseEscape();
    }
    updateHUD();
    return;
  }

  let tiltInput = 0;
  if (activeCodes.has("KeyA") || activeCodes.has("ArrowLeft")) tiltInput -= 1;
  if (activeCodes.has("KeyD") || activeCodes.has("ArrowRight")) tiltInput += 1;

  let altInput = 0;
  if (activeCodes.has("KeyW") || activeCodes.has("ArrowUp")) altInput += 1;
  if (activeCodes.has("KeyS") || activeCodes.has("ArrowDown")) altInput -= 1;

  d.vx += (tiltInput * 0.36 - d.vx) * 0.14 * dt;
  d.vy += (altInput * 0.24 - d.vy) * 0.14 * dt;

  d.x = Math.max(-13.5, Math.min(13.5, d.x + d.vx * dt));
  d.y = Math.max(3.5, Math.min(15.5, d.y + d.vy * dt));

  if (gameState === "DRONE_ESCAPE") {
    d.z += d.forwardSpeed * dt;
    d.mesh.rotation.y = Math.PI;
    d.mesh.rotation.z = d.vx * 1.45;
    d.mesh.rotation.x = 0.18 + d.vy * 0.35;

    if (activeCodes.has("MouseLeft") || activeCodes.has("KeyF")) {
      fireDroneCannons();
    }

    const shakeX = (Math.random() - 0.5) * screenShake;
    const shakeY = (Math.random() - 0.5) * screenShake;
    camera.position.set(d.x * 0.88 + shakeX, d.y + 2.8 + shakeY, d.z - 8.5);
    camera.lookAt(d.x * 0.95, d.y - 0.4, d.z + 18);
  } else {
    d.z -= d.forwardSpeed * dt;
    d.mesh.rotation.y = 0;
    d.mesh.rotation.z = -d.vx * 1.45;
    d.mesh.rotation.x = -0.18 - d.vy * 0.35;

    if (!d.hasMagicBall) {
      d.magicOrb.position.y = 10.2 + Math.sin(performance.now() / 220) * 0.35;
      d.orbHalo.rotation.y += 0.04 * dt;
    } else {
      d.magicOrb.position.set(d.x, d.y + 0.85, d.z);
      d.orbHalo.rotation.y += 0.08 * dt;
    }

    const shakeX = (Math.random() - 0.5) * screenShake;
    const shakeY = (Math.random() - 0.5) * screenShake;
    camera.position.set(d.x * 0.88 + shakeX, d.y + 2.8 + shakeY, d.z + 8.5);
    camera.lookAt(d.x * 0.95, d.y - 0.4, d.z - 18);
  }

  d.mesh.position.set(d.x, d.y, d.z);

  if (gameState === "DRONE_TO_TEMPLE") {
    const distToOrb = Math.hypot(d.x - 0, d.z - -75);
    if (distToOrb < 3.8) {
      d.hasMagicBall = true;
      gameState = "DRONE_TO_TOWER";
      d.forwardSpeed = 0.52;
      spawn3DBurstEffect(d.x, d.y + 0.8, d.z, 0xfacc15, 24, 1.5);
      spawn3DFloatingText(d.mesh.position, "MAGIC BALL ACQUIRED! DODGE OBSTACLES!", "#facc15");
      SoundFX.magicOrb();
      stageBannerTimer = 110;
      stageBannerEl.textContent = "TILT LEFT / RIGHT THROUGH MOUNTAINS TO BEACON TOWER!";
      stageBannerEl.classList.remove("hidden");
    }
  }

  if (gameState === "DRONE_TO_TOWER") {
    for (const obs of droneObstacles) {
      if (Math.abs(d.z - obs.z) < 1.35 && d.y <= obs.maxY + 0.4) {
        if (Math.abs(d.x - obs.x) < obs.radius + 0.75) {
          d.vx = d.x >= obs.x ? 0.38 : -0.38;
          d.x += d.vx * 2;
          damageDrone(25, "-25 HULL IMPACT!");
          if (gameState === "GAME_OVER") return;
        }
      }
    }

    if (d.z <= d.towerZ + 4.5 && Math.abs(d.x) < 5.0) {
      gameState = "DRONE_TOWER_ANIM";
      d.animTimer = 0;
      d.hasMagicBall = false;
      updateHUD();
      return;
    }
  }

  if (gameState === "DRONE_ESCAPE") {
    d.boulderSpawnTimer -= dt;
    if (d.boulderSpawnTimer <= 0 && d.z < -45) {
      d.boulderSpawnTimer = 28;
      const bx = (Math.random() - 0.5) * 20;
      const bz = d.z + 48 + Math.random() * 14;
      const bMesh = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.35, 0),
        new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.9, flatShading: true })
      );
      bMesh.position.set(bx, 24, bz);
      droneWorldGroup.add(bMesh);
      fallingBoulders.push({ mesh: bMesh, x: bx, y: 24, z: bz, vy: -0.26, hp: 2 });
    }

    d.interceptorSpawnTimer -= dt;
    if (d.interceptorSpawnTimer <= 0 && d.z < -55) {
      d.interceptorSpawnTimer = 52;
      const ix = (Math.random() - 0.5) * 18;
      const iy = 6 + Math.random() * 7;
      const iz = d.z + 55;
      const iMesh = createEnemyInterceptorMesh();
      iMesh.position.set(ix, iy, iz);
      iMesh.rotation.y = Math.PI;
      droneWorldGroup.add(iMesh);
      enemyInterceptors.push({ mesh: iMesh, x: ix, y: iy, z: iz, phase: Math.random() * 6, hp: 2 });
    }

    for (let i = droneBullets.length - 1; i >= 0; i--) {
      const b = droneBullets[i];
      b.mesh.position.z += b.vz * dt;

      if (b.mesh.position.z > d.z + 75) {
        scene.remove(b.mesh);
        droneBullets.splice(i, 1);
        continue;
      }

      let consumed = false;

      for (let j = fallingBoulders.length - 1; j >= 0; j--) {
        const fb = fallingBoulders[j];
        if (Math.hypot(b.mesh.position.x - fb.x, b.mesh.position.y - fb.y, b.mesh.position.z - fb.z) < 1.8) {
          fb.hp -= 1;
          consumed = true;
          spawn3DBurstEffect(fb.x, fb.y, fb.z, 0xfacc15, 10, 1.1);
          SoundFX.hit();
          if (fb.hp <= 0) {
            spawn3DBurstEffect(fb.x, fb.y, fb.z, 0xa8a29e, 20, 1.5);
            droneWorldGroup.remove(fb.mesh);
            fallingBoulders.splice(j, 1);
          }
          break;
        }
      }

      if (!consumed) {
        for (let k = enemyInterceptors.length - 1; k >= 0; k--) {
          const ei = enemyInterceptors[k];
          if (Math.hypot(b.mesh.position.x - ei.x, b.mesh.position.y - ei.y, b.mesh.position.z - ei.z) < 1.6) {
            ei.hp -= 1;
            consumed = true;
            spawn3DBurstEffect(ei.x, ei.y, ei.z, 0xf43f5e, 12, 1.2);
            SoundFX.hit();
            if (ei.hp <= 0) {
              spawn3DBurstEffect(ei.x, ei.y, ei.z, 0xf97316, 24, 1.6);
              spawn3DFloatingText(ei.mesh.position, "INTERCEPTOR DOWN!", "#facc15");
              droneWorldGroup.remove(ei.mesh);
              enemyInterceptors.splice(k, 1);
            }
            break;
          }
        }
      }

      if (consumed) {
        scene.remove(b.mesh);
        droneBullets.splice(i, 1);
      }
    }

    for (let i = fallingBoulders.length - 1; i >= 0; i--) {
      const fb = fallingBoulders[i];
      fb.y = Math.max(1.3, fb.y + fb.vy * dt);
      fb.mesh.position.y = fb.y;
      fb.mesh.rotation.x += 0.04 * dt;
      fb.mesh.rotation.z += 0.03 * dt;

      if (Math.hypot(d.x - fb.x, d.y - fb.y, d.z - fb.z) < 2.1) {
        droneWorldGroup.remove(fb.mesh);
        fallingBoulders.splice(i, 1);
        damageDrone(25, "-25 BOULDER HIT!");
        if (gameState === "GAME_OVER") return;
      } else if (fb.z < d.z - 15) {
        droneWorldGroup.remove(fb.mesh);
        fallingBoulders.splice(i, 1);
      }
    }

    for (let i = enemyInterceptors.length - 1; i >= 0; i--) {
      const ei = enemyInterceptors[i];
      ei.phase += 0.05 * dt;
      ei.x += Math.sin(ei.phase) * 0.14 * dt;
      ei.z -= 0.22 * dt;
      ei.mesh.position.set(ei.x, ei.y, ei.z);

      if (Math.hypot(d.x - ei.x, d.y - ei.y, d.z - ei.z) < 1.9) {
        droneWorldGroup.remove(ei.mesh);
        enemyInterceptors.splice(i, 1);
        damageDrone(25, "-25 INTERCEPTOR COLLISION!");
        if (gameState === "GAME_OVER") return;
      } else if (ei.z < d.z - 15) {
        droneWorldGroup.remove(ei.mesh);
        enemyInterceptors.splice(i, 1);
      }
    }

    for (const obs of droneObstacles) {
      if (Math.abs(d.z - obs.z) < 1.35 && d.y <= obs.maxY + 0.4) {
        if (Math.abs(d.x - obs.x) < obs.radius + 0.75) {
          d.vx = d.x >= obs.x ? 0.38 : -0.38;
          d.x += d.vx * 2;
          damageDrone(25, "-25 CANYON IMPACT!");
          if (gameState === "GAME_OVER") return;
        }
      }
    }

    if (d.z >= d.escapeZ - 2.5) {
      gameState = "CAMPAIGN_WON";
      activeCodes.clear();
      spawn3DBurstEffect(d.x, d.y, d.z, 0x38bdf8, 40, 2.2);
      SoundFX.stageClear();
      updateHUD();
      showModal(
        "ALL 3 ACTS COMPLETE",
        "LEGENDARY EXTRACTION",
        "You conquered all 3 tactical sectors, seated the Magic Ball atop the Beacon Tower under blue skies, and blasted through the collapsing canyon!",
        "PLAY AGAIN"
      );
    }
  }

  updateHUD();
}

function update(dt) {
  if (isPaused || gameState === "BRIEFING") return;

  if (screenShake > 0) screenShake = Math.max(0, screenShake - 0.025 * dt);
  if (stageBannerTimer > 0) {
    stageBannerTimer -= dt;
    if (stageBannerTimer <= 0) stageBannerEl.classList.add("hidden");
  }

  updateFloatingPopups(dt);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    p.vy -= 0.01 * dt;
    p.life -= 0.045 * dt;
    p.mesh.scale.setScalar(Math.max(0.01, p.life));
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }

  for (let i = shockwaves.length - 1; i >= 0; i--) {
    const sw = shockwaves[i];
    sw.scale += sw.growth * dt;
    sw.life -= 0.065 * dt;
    sw.mesh.scale.setScalar(sw.scale);
    sw.mesh.material.opacity = Math.max(0, sw.life);
    if (sw.life <= 0) {
      scene.remove(sw.mesh);
      shockwaves.splice(i, 1);
    }
  }

  for (let i = shellCasings.length - 1; i >= 0; i--) {
    const s = shellCasings[i];
    s.mesh.position.x += s.vx * dt;
    s.mesh.position.y += s.vy * dt;
    s.mesh.position.z += s.vz * dt;
    s.vy -= 0.012 * dt;
    if (s.mesh.position.y <= 0.04) {
      s.mesh.position.y = 0.04;
      s.vy = Math.abs(s.vy) * 0.35;
      s.vx *= 0.7;
      s.vz *= 0.7;
    }
    s.mesh.rotation.x += s.rx * dt;
    s.mesh.rotation.z += s.rz * dt;
    s.life -= 0.02 * dt;
    if (s.life <= 0) {
      scene.remove(s.mesh);
      shellCasings.splice(i, 1);
    }
  }

  if (gameState === "CAMPAIGN_WON" || gameState === "GAME_OVER") return;

  if (droneState) {
    updateDroneFlight(dt);
    return;
  }

  // ==========================================
  // ACT 1: SOLDIER GROUND COMBAT & PORTAL
  // ==========================================
  raycaster.setFromCamera(mouseNDC, camera);
  if (raycaster.ray.intersectPlane(groundPlane, aimPoint)) {
    reticleMesh.position.set(aimPoint.x, 0.04, aimPoint.z);
    player.angle = Math.atan2(
      aimPoint.x - player.mesh.position.x,
      aimPoint.z - player.mesh.position.z
    );
    player.mesh.rotation.y = player.angle;
  }

  if (player.recoilKick > 0) {
    player.recoilKick = Math.max(0, player.recoilKick - 0.025 * dt);
    const sock = player.mesh.getObjectByName("weaponSocket");
    if (sock) sock.position.z = 0.35 - player.recoilKick;
  }
  if (player.flashTimer > 0) {
    player.flashTimer -= dt;
    if (player.flashTimer <= 0) {
      const flash = player.mesh.getObjectByName("muzzleFlash");
      if (flash) flash.visible = false;
    }
  }

  if (player.fireCooldown > 0) player.fireCooldown = Math.max(0, player.fireCooldown - dt);
  if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);

  if (player.dashCooldown > 0) {
    player.dashCooldown = Math.max(0, player.dashCooldown - dt);
    dashFillEl.style.width = `${Math.round((1 - player.dashCooldown / player.maxDashCooldown) * 100)}%`;
  } else {
    dashFillEl.style.width = "100%";
  }

  if (player.overdriveTimer > 0) {
    player.overdriveTimer = Math.max(0, player.overdriveTimer - dt);
    updateHUD();
  }

  if (activeCodes.has("MouseLeft") || activeCodes.has("KeyF")) {
    fireWeapon();
  }

  let isPlayerMoving = false;
  if (player.dashTimer > 0) {
    player.dashTimer = Math.max(0, player.dashTimer - dt);
    moveWithCollisions(player.mesh, player.radius, player.dashVx * dt, player.dashVz * dt);
    isPlayerMoving = true;
  } else {
    let mx = 0;
    let mz = 0;
    if (activeCodes.has("KeyW") || activeCodes.has("ArrowUp")) mz -= 1;
    if (activeCodes.has("KeyS") || activeCodes.has("ArrowDown")) mz += 1;
    if (activeCodes.has("KeyA") || activeCodes.has("ArrowLeft")) mx -= 1;
    if (activeCodes.has("KeyD") || activeCodes.has("ArrowRight")) mx += 1;

    if (mx !== 0 || mz !== 0) {
      isPlayerMoving = true;
      if (mx !== 0 && mz !== 0) {
        const inv = 1 / Math.sqrt(2);
        mx *= inv;
        mz *= inv;
      }
      moveWithCollisions(player.mesh, player.radius, mx * player.speed * dt, mz * player.speed * dt);
    }
  }

  if (isPlayerMoving) player.walkCycle += 0.28 * dt;
  animateSoldierLegs(player.mesh, player.walkCycle, isPlayerMoving);

  const shakeX = (Math.random() - 0.5) * screenShake;
  const shakeY = (Math.random() - 0.5) * screenShake;

  if (cameraMode === "ISO") {
    const targetX = player.mesh.position.x * 0.45 + shakeX;
    camera.position.x += (targetX - camera.position.x) * 0.08;
    camera.position.y += (26 + shakeY - camera.position.y) * 0.08;
    camera.position.z += (20 - camera.position.z) * 0.08;
    camera.lookAt(player.mesh.position.x * 0.45, 0, 1.5);
  } else {
    const targetX = player.mesh.position.x * 0.75 + shakeX;
    const targetZ = player.mesh.position.z + 11.5;
    camera.position.x += (targetX - camera.position.x) * 0.1;
    camera.position.y += (12.5 + shakeY - camera.position.y) * 0.1;
    camera.position.z += (targetZ - camera.position.z) * 0.1;
    camera.lookAt(player.mesh.position.x, 0.8, player.mesh.position.z - 1.5);
  }

  for (const e of enemies) {
    e.mesh.position.z += e.dir * e.speed * dt;
    if (e.mesh.position.z >= e.maxZ) e.dir = -1;
    if (e.mesh.position.z <= e.minZ) e.dir = 1;

    e.walkCycle += 0.2 * dt;
    animateSoldierLegs(e.mesh, e.walkCycle, true);

    if (e.flashTimer > 0) {
      e.flashTimer -= dt;
      if (e.flashTimer <= 0) {
        const flash = e.mesh.getObjectByName("muzzleFlash");
        if (flash) flash.visible = false;
      }
    }

    const eAngle = Math.atan2(
      player.mesh.position.x - e.mesh.position.x,
      player.mesh.position.z - e.mesh.position.z
    );
    e.mesh.rotation.y = eAngle;

    e.shootTimer -= dt;
    if (e.shootTimer <= 0) {
      const isEnforcer = e.type === "ENFORCER";
      e.shootTimer = isEnforcer ? 115 : 90;
      e.flashTimer = 4;
      const flash = e.mesh.getObjectByName("muzzleFlash");
      if (flash) flash.visible = true;

      const spreads = isEnforcer ? [-0.18, 0, 0.18] : [0];
      for (const sp of spreads) {
        const a = eAngle + sp;
        const ebMesh = createReal3DBulletMesh(false, false, true);
        ebMesh.position.set(
          e.mesh.position.x + Math.sin(a) * 1.45,
          0.92,
          e.mesh.position.z + Math.cos(a) * 1.45
        );
        ebMesh.rotation.y = a;
        scene.add(ebMesh);
        enemyBullets.push({ mesh: ebMesh, vx: Math.sin(a) * 0.24, vz: Math.cos(a) * 0.24 });
      }
      SoundFX.enemyShoot();
    }
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.mesh.position.x += b.vx * dt;
    b.mesh.position.z += b.vz * dt;

    if (Math.abs(b.mesh.position.x) > ARENA_W / 2 || Math.abs(b.mesh.position.z) > ARENA_D / 2) {
      scene.remove(b.mesh);
      bullets.splice(i, 1);
      continue;
    }

    if (gameState === "SPECIAL_BOX" && specialBoxObj) {
      const distBox = Math.hypot(b.mesh.position.x - specialBoxObj.x, b.mesh.position.z - specialBoxObj.z);
      if (distBox < 1.05) {
        scene.remove(b.mesh);
        bullets.splice(i, 1);
        specialBoxObj.hp -= b.damage;
        spawn3DBurstEffect(specialBoxObj.x, 1.0, specialBoxObj.z, 0xfacc15, 16, 1.3);
        SoundFX.hit();

        if (specialBoxObj.hp <= 0) {
          spawn3DBurstEffect(specialBoxObj.x, 1.0, specialBoxObj.z, 0x38bdf8, 32, 1.8);
          arenaGroup.remove(specialBoxObj.mesh);
          specialBoxObj = null;

          const portalMesh = createPortalDoorMesh();
          portalMesh.position.set(0, -3.4, 0);
          arenaGroup.add(portalMesh);
          portalDoorObj = { mesh: portalMesh, x: 0, z: 0, riseProgress: 0 };

          gameState = "PORTAL_OPEN";
          SoundFX.portalRise();
          spawn3DFloatingText(new THREE.Vector3(0, 1.5, 0), "PORTAL DOOR RISING — WALK INSIDE!", "#38bdf8");
          updateHUD();
        }
        continue;
      }
    }

    let hitWall = false;
    for (const w of wallData) {
      if (circleBoxCollision(b.mesh.position.x, b.mesh.position.z, 0.16, w)) {
        hitWall = true;
        spawn3DBurstEffect(b.mesh.position.x, 0.9, b.mesh.position.z, b.isDeagle ? 0xfacc15 : 0x94a3b8, 6, 0.8);
        break;
      }
    }
    if (hitWall) {
      scene.remove(b.mesh);
      bullets.splice(i, 1);
      continue;
    }

    for (let j = enemies.length - 1; j >= 0; j--) {
      const e = enemies[j];
      if (b.piercing && b.hitSet.has(e)) continue;

      const dist = Math.hypot(b.mesh.position.x - e.mesh.position.x, b.mesh.position.z - e.mesh.position.z);
      if (dist < e.radius + 0.25) {
        e.hp -= b.damage;
        spawn3DBurstEffect(b.mesh.position.x, 0.95, b.mesh.position.z, b.isDeagle ? 0xfacc15 : 0xf43f5e, 10, 1.0);
        SoundFX.hit();

        if (b.piercing) {
          b.hitSet.add(e);
        } else {
          scene.remove(b.mesh);
          bullets.splice(i, 1);
        }

        if (e.hp <= 0) {
          const isEnforcer = e.type === "ENFORCER";
          spawn3DBurstEffect(e.mesh.position.x, 0.9, e.mesh.position.z, 0xf43f5e, isEnforcer ? 26 : 18, isEnforcer ? 1.65 : 1.25);
          spawn3DLootDrop(e.mesh.position.x, e.mesh.position.z, isEnforcer);

          if (player.overdriveTimer === 0) {
            player.overdriveCharge = Math.min(100, player.overdriveCharge + (isEnforcer ? 35 : 25));
          }

          arenaGroup.remove(e.mesh);
          enemies.splice(j, 1);

          if (enemies.length === 0 && gameState === "COMBAT") {
            gameState = "KEY_SPAWNED";
            keyObj.mesh.visible = true;
            SoundFX.keySpawn();
          }
          updateHUD();
        }

        if (!b.piercing) break;
      }
    }
  }

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    const eb = enemyBullets[i];
    eb.mesh.position.x += eb.vx * dt;
    eb.mesh.position.z += eb.vz * dt;

    if (Math.abs(eb.mesh.position.x) > ARENA_W / 2 || Math.abs(eb.mesh.position.z) > ARENA_D / 2) {
      scene.remove(eb.mesh);
      enemyBullets.splice(i, 1);
      continue;
    }

    let hitWall = false;
    for (const w of wallData) {
      if (circleBoxCollision(eb.mesh.position.x, eb.mesh.position.z, 0.16, w)) {
        hitWall = true;
        spawn3DBurstEffect(eb.mesh.position.x, 0.9, eb.mesh.position.z, 0xf97316, 5, 0.7);
        break;
      }
    }
    if (hitWall) {
      scene.remove(eb.mesh);
      enemyBullets.splice(i, 1);
      continue;
    }

    const distToPlayer = Math.hypot(eb.mesh.position.x - player.mesh.position.x, eb.mesh.position.z - player.mesh.position.z);
    if (distToPlayer < player.radius + 0.2) {
      scene.remove(eb.mesh);
      enemyBullets.splice(i, 1);
      damagePlayer(10);
    }
  }

  for (let i = pickups.length - 1; i >= 0; i--) {
    const item = pickups[i];
    if (item.spawnProgress < 1) {
      item.spawnProgress = Math.min(1, item.spawnProgress + 0.035 * dt);
      item.mesh.position.y = -0.6 + item.spawnProgress * 1.25;
    }
    item.mesh.rotation.y += 0.04 * dt;

    const dist = Math.hypot(player.mesh.position.x - item.x, player.mesh.position.z - item.z);
    if (item.spawnProgress >= 0.75 && dist < 1.25) {
      if (item.type === "MAGAZINE" && player.deagleAmmo < player.maxDeagleAmmo) {
        const wasEmpty = player.deagleAmmo === 0;
        player.deagleAmmo = Math.min(player.maxDeagleAmmo, player.deagleAmmo + 7);
        if (wasEmpty) switchWeapon(2);
        spawn3DBurstEffect(item.x, 0.8, item.z, 0xfacc15, 14, 1.0);
        spawn3DFloatingText(item.mesh.position, "+7 DEAGLE MAG", "#facc15");
        SoundFX.ammoReload();
        arenaGroup.remove(item.mesh);
        pickups.splice(i, 1);
        updateHUD();
      } else if (item.type === "SHIELD" && player.shield < player.maxShield) {
        player.shield = Math.min(player.maxShield, player.shield + 25);
        spawn3DBurstEffect(item.x, 0.8, item.z, 0x22d3ee, 14, 1.0);
        spawn3DFloatingText(item.mesh.position, "+25 SHIELD", "#22d3ee");
        SoundFX.pickup();
        arenaGroup.remove(item.mesh);
        pickups.splice(i, 1);
        updateHUD();
      } else if (item.type === "HP" && player.hp < player.maxHp) {
        player.hp = Math.min(player.maxHp, player.hp + 20);
        spawn3DBurstEffect(item.x, 0.8, item.z, 0x4ade80, 14, 1.0);
        spawn3DFloatingText(item.mesh.position, "+20 HP", "#4ade80");
        SoundFX.pickup();
        arenaGroup.remove(item.mesh);
        pickups.splice(i, 1);
        updateHUD();
      }
    }
  }

  if (gameState === "KEY_SPAWNED") {
    keyObj.spawnProgress = Math.min(1, keyObj.spawnProgress + 0.025 * dt);
    keyObj.mesh.position.y = -1.2 + keyObj.spawnProgress * 2.4;
    keyObj.mesh.rotation.y += 0.05 * dt;

    const dist = Math.hypot(player.mesh.position.x - keyObj.x, player.mesh.position.z - keyObj.z);
    if (keyObj.spawnProgress >= 0.8 && dist < 1.35) {
      gameState = "CARRYING_KEY";
      destMesh.material.color.setHex(0x22c55e);
      destMesh.material.emissive.setHex(0x16a34a);
      destRing.material.color.setHex(0x4ade80);
      laserMeshes.forEach((m) => (m.visible = true));
      spawn3DBurstEffect(keyObj.x, 1.2, keyObj.z, 0xfacc15, 18, 1.3);
      spawn3DFloatingText(keyObj.mesh.position, "KEY ACQUIRED!", "#facc15");
      SoundFX.pickup();
      updateHUD();
    }
  }

  if (gameState === "CARRYING_KEY") {
    keyObj.mesh.rotation.y += 0.06 * dt;
    keyObj.mesh.position.x = player.mesh.position.x - Math.sin(player.angle) * 1.1;
    keyObj.mesh.position.z = player.mesh.position.z - Math.cos(player.angle) * 1.1;
    keyObj.mesh.position.y = 1.25 + Math.sin(performance.now() / 220) * 0.15;

    const time = performance.now() / 450;
    laserData.forEach((l, idx) => {
      const isOn = Math.sin(time + l.cycleOffset) > 0;
      laserMeshes[idx].visible = isOn;
      if (isOn && circleBoxCollision(player.mesh.position.x, player.mesh.position.z, player.radius, l)) {
        damagePlayer(15);
      }
    });

    const distToDest = Math.hypot(player.mesh.position.x - destMesh.position.x, player.mesh.position.z - destMesh.position.z);
    if (distToDest < 1.8) {
      spawn3DBurstEffect(destMesh.position.x, 1.0, destMesh.position.z, 0x4ade80, 30, 1.8);
      SoundFX.stageClear();

      if (currentStageIndex < STAGES_3D.length - 1) {
        loadStage(currentStageIndex + 1, false);
      } else {
        keyObj.mesh.visible = false;
        laserMeshes.forEach((m) => (m.visible = false));
        const boxMesh = createSpecialBoxMesh();
        boxMesh.position.set(0, -1.0, 0);
        arenaGroup.add(boxMesh);
        specialBoxObj = { mesh: boxMesh, x: 0, z: 0, hp: 3, riseProgress: 0 };

        gameState = "SPECIAL_BOX";
        spawn3DFloatingText(new THREE.Vector3(0, 1.5, 0), "SHOOT THE SPECIAL BOX!", "#facc15");
        updateHUD();
      }
    }
  }

  if (gameState === "SPECIAL_BOX" && specialBoxObj) {
    if (specialBoxObj.riseProgress < 1) {
      specialBoxObj.riseProgress = Math.min(1, specialBoxObj.riseProgress + 0.03 * dt);
      specialBoxObj.mesh.position.y = -1.0 + specialBoxObj.riseProgress * 1.75;
    }
    specialBoxObj.mesh.rotation.y += 0.025 * dt;
  }

  if (gameState === "PORTAL_OPEN" && portalDoorObj) {
    if (portalDoorObj.riseProgress < 1) {
      portalDoorObj.riseProgress = Math.min(1, portalDoorObj.riseProgress + 0.025 * dt);
      portalDoorObj.mesh.position.y = -3.4 + portalDoorObj.riseProgress * 3.4;
    }

    const distToDoor = Math.hypot(player.mesh.position.x - portalDoorObj.x, player.mesh.position.z - portalDoorObj.z);
    if (portalDoorObj.riseProgress >= 0.8 && distToDoor < 1.65) {
      SoundFX.magicOrb();
      startDroneAct(false);
    }
  }
}

function animate(now) {
  const dt = Math.min(2.5, Math.max(0.5, (now - lastTime) / 16.667));
  lastTime = now;

  update(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

// ==========================================
// 11. INPUT & UI EVENT LISTENERS
// ==========================================
window.addEventListener("keydown", (e) => {
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
    e.preventDefault();
  }
  activeCodes.add(e.code);

  // --- DEVELOPER DEBUG STAGE / ACT SHORTCUTS ---
  if (e.code === "F1") { hideModal(); loadStage(0, false); }
  if (e.code === "F2") { hideModal(); loadStage(1, false); }
  if (e.code === "F3") { hideModal(); loadStage(2, false); }
  if (e.code === "F4") { hideModal(); startDroneAct(false); }
  if (e.code === "F5") { e.preventDefault(); hideModal(); startDroneAct(true); }
  // ---------------------------------------------

  if (e.code === "KeyP" || e.code === "Escape") togglePause();
  if (!droneState) {
    if (e.code === "KeyC") toggleCameraMode();
    if (e.code === "Digit1") switchWeapon(1);
    if (e.code === "Digit2" && player.deagleAmmo > 0) switchWeapon(2);
    if (e.code === "Space") triggerDash();
    if (e.code === "KeyE") activateOverdrive();
  }
});

window.addEventListener("keyup", (e) => {
  activeCodes.delete(e.code);
});

window.addEventListener("blur", () => {
  activeCodes.clear();
});

window.addEventListener("wheel", (e) => {
  if (droneState) return;
  if (player.activeWeapon === 1 && player.deagleAmmo > 0) switchWeapon(2);
  else switchWeapon(1);
}, { passive: true });

window.addEventListener("mousemove", (e) => {
  mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener("mousedown", (e) => {
  if (e.target.closest("button") || e.target.closest(".weapon-card") || !modalOverlayEl.classList.contains("hidden")) {
    return;
  }
  if (e.button === 0) {
    activeCodes.add("MouseLeft");
    fireWeapon();
  } else if (e.button === 2 && !droneState) {
    activateOverdrive();
  }
});

window.addEventListener("mouseup", (e) => {
  if (e.button === 0) activeCodes.delete("MouseLeft");
});

window.addEventListener("contextmenu", (e) => e.preventDefault());

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

slot1El.addEventListener("click", () => {
  switchWeapon(1);
  slot1El.blur();
});
slot2El.addEventListener("click", () => {
  if (player.deagleAmmo > 0) switchWeapon(2);
  slot2El.blur();
});

camBtn.addEventListener("click", () => {
  toggleCameraMode();
  camBtn.blur();
});
pauseBtn.addEventListener("click", () => {
  togglePause();
  pauseBtn.blur();
});
retryBtn.addEventListener("click", () => {
  retryCurrentStage();
  retryBtn.blur();
});
restartBtn.addEventListener("click", () => {
  startNewCampaign(false);
  restartBtn.blur();
});

modalActionBtn.addEventListener("click", () => {
  ensureAudio();
  if (gameState === "BRIEFING") {
    hideModal();
    loadStage(0, false);
  } else if (isPaused) {
    togglePause();
  } else if (gameState === "GAME_OVER") {
    retryCurrentStage();
  } else if (gameState === "CAMPAIGN_WON") {
    startNewCampaign(false);
  }
  modalActionBtn.blur();
});

// Boot Full 3-Act 3D Story Edition
startNewCampaign(true);
requestAnimationFrame(animate);
