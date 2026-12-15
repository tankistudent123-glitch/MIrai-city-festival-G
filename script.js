import { createScene } from "./scene3d.js";

const canvas = document.querySelector("#gameCanvas");
const startScreen = document.querySelector("#startScreen");
const endScreen = document.querySelector("#endScreen");
const startButton = document.querySelector("#startButton");
const playAgainButton = document.querySelector("#playAgainButton");
const pauseButton = document.querySelector("#pauseButton");
const soundButton = document.querySelector("#soundButton");
const cameraViewButton = document.querySelector("#cameraViewButton");
const weatherButton = document.querySelector("#weatherButton");
const gamePauseControl = document.querySelector("#gamePauseControl");
const pauseOverlay = document.querySelector("#pauseOverlay");
const interactionPrompt = document.querySelector("#interactionPrompt");
const touchInteract = document.querySelector("#touchInteract");
const locationModal = document.querySelector("#locationModal");
const scene3D = createScene(canvas, document.querySelector("#heroPreview"));
const worldWidth = 4100;
const endlessSpawnSpacing = 1450;
const groundY = 470;
const player = { x: 115, z: 0, y: groundY - 66, width: 38, height: 66, velocityX: 0, velocityZ: 0, velocityY: 0, heading: Math.PI, running: false, health: 100, invulnerable: 0, attackTime: 0, attackCooldown: 0, combo: 0, comboTimer: 0, dashTime: 0, dashCooldown: 0, parryTime: 0, parryCooldown: 0, onGround: true };
const playerTwo = { x: 115, z: 2, y: groundY - 66, width: 38, height: 66, velocityX: 0, velocityZ: 0, velocityY: 0, heading: Math.PI, running: false, health: 100, invulnerable: 0, attackTime: 0, attackCooldown: 0, combo: 0, comboTimer: 0, dashTime: 0, dashCooldown: 0, parryTime: 0, parryCooldown: 0, onGround: true };
const shardSpots = [390, 720, 1060, 1450, 1810, 2160, 2540, 2910, 3290, 3650];
const enemySpots = [600, 1240, 2280, 3230, 1840, 2320];
const finalChallenge = {
  villainState: "IDLE",
  points: [
    { id: 1, x: 14, z: -16.5, interactionRadius: 2.8, activated: false },
    { id: 2, x: 14, z: -7, interactionRadius: 2.8, activated: false },
    { id: 3, x: 8, z: -7.7, interactionRadius: 2.8, activated: false }
  ],
  waves: [],
  barriers: [],
  nextWaveId: 1,
  nextBarrierId: 1,
  elapsed: 0,
  nextWaveAt: 0,
  nextBarrierAt: 0,
  nextTeleportAt: 0,
  hitCooldown: 0,
  reactionUntil: 0,
  playerEnergy: 100,
  lastSafePosition: { x: 115, z: 0 },
  villainPosition: { x: 14, z: -16.2 },
  villainHealth: 100,
  bossPhase: 1,
  introStartedAt: 0,
  restorationProgress: 0,
  restorationStartProgress: 0,
  restorationElapsed: 0
};
const input = { forward: false, backward: false, left: false, right: false, run: false };
const inputTwo = { forward: false, backward: false, left: false, right: false };
const mainQuests = [
  { id: 1, title: "Mysterious Signal", description: "A strange energy is stirring somewhere in Nagoya.", objective: "Investigate the strange signal in the city.", targetLocation: null, story: "Something strange is happening in the city...", completed: false, state: "NOT_STARTED" },
  { id: 2, title: "Visit the Temple", description: "The old wooden hall may know more about the energy.", objective: "Go to the ancient temple and investigate the mysterious energy.", targetLocation: "temple", story: "The temple is reacting to an unknown energy.", completed: false, state: "NOT_STARTED" },
  { id: 3, title: "Search the Shrine", description: "A faint clue is hidden beyond the old torii.", objective: "Search the old shrine for a clue.", targetLocation: "shrine", story: "Someone has been watching the city from the shadows.", completed: false, state: "NOT_STARTED" },
  { id: 4, title: "Ask Along the Shopping Street", description: "The shopkeepers have watched the signal move through town.", objective: "Find information about the strange signal.", targetLocation: "shopping", story: "A shopkeeper whispers: “The signal drifted toward the park.”", completed: false, state: "NOT_STARTED" },
  { id: 5, title: "Explore the Park", description: "Look beneath the blossoms for the source of the energy.", objective: "Search the cherry blossom park for the hidden energy source.", targetLocation: "park", story: "A hidden pulse points toward the Future District.", completed: false, state: "NOT_STARTED" },
  { id: 6, title: "Follow the Signal", description: "The signal grows stronger among the blue-lit towers.", objective: "Follow the mysterious signal to the Future District.", targetLocation: "modern", story: "The signal carries the villain's mark. It leads to the castle.", completed: false, state: "NOT_STARTED" },
  { id: 7, title: "Reach the Castle", description: "The source of the signal waits near the old castle.", objective: "Go to the castle and prepare for the final challenge.", targetLocation: "castle", story: "The mystery leads to the castle...", completed: false, state: "NOT_STARTED" }
];
let shards = [];
let enemies = [];
let running = false;
let paused = false;
let ended = false;
let lastFrame = 0;
let cameraX = 0;
let collectedShards = 0;
let defeatedEnemies = 0;
let questKills = 0;
let questWaveCooldown = 0;
let questElapsedMs = 0;
let questEnemiesSpawned = 0;
let questArrivalMs = 1400;
let enemyHitCount = 0;
let ultimateCharge = 0;
let victoryCelebration = false;
let gameAudioContext = null;
let gameMusicTimer = null;
let gameMusicStep = 0;
let soundEnabled = true;
let currentMusicKind = "game";
let experience = 0;
let level = 1;
let score = 0;
let gameMode = "single";
let onlinePeer = null;
let onlineConnection = null;
let onlineRole = null;
let roomCode = "";
let playerNames = ["Player 1", "Player 2"];
let lastRoomSync = 0;
let inputTwoCameraOrbit = 0;
let onlineConnected = false;
let hostPlayerReady = false;
let guestPlayerReady = false;
let onlineLatency = 0;
let lastRoomSnapshotSeq = -1;

function twoPlayersEnabled() { return gameMode !== "single"; }
function getCharacterStats() {
  const characterStats = {
    ren: { speed: 1, damage: 1, maxHealth: 100 },
    akira: { speed: 1.12, damage: 0.92, maxHealth: 90 },
    yumi: { speed: 0.94, damage: 1.08, maxHealth: 120 }
  };
  return characterStats[activeCharacter] || characterStats.ren;
}
let toastTimer;
let cameraOrbit = 0;
let cameraPitch = 0;
let cameraView = "TPP";
const weatherModes = [
  { id: "sakura", label: "SAKURA", icon: "✿", name: "Sakura Bloom" },
  { id: "snow", label: "SNOW", icon: "❄", name: "Snowfall" },
  { id: "rain", label: "NEON RAIN", icon: "〰", name: "Neon Rain" }
];
const WEATHER_SAVE_KEY = "miraiQuestWeatherV1";
let weatherMode = (() => {
  try {
    const savedMode = localStorage.getItem(WEATHER_SAVE_KEY);
    return weatherModes.some((mode) => mode.id === savedMode) ? savedMode : "sakura";
  } catch {
    return "sakura";
  }
})();
let cameraDragPointer = null;
let lastCameraPointerX = 0;
let lastCameraPointerY = 0;
let nearbyLocation = null;
let nearbyEnergyPoint = null;
let locationModalOpen = false;
let lastQuestStory = "Explore the city to trace the signal.";
let lastRestorationDisplayedPercent = -1;
let gameState = "CITY_EXPLORATION";
let nextEndlessSpawnX = worldWidth + 200;
let selectedQuestLevel = 1;
let guardianAccent = "cyan";
let activeCharacter = "ren";
let activeChapter = 1;
let chapterUnlocked = 1;
const SAVE_KEY = "miraiQuestProfileV1";
const RUN_SAVE_KEY = "miraiQuestRunV1";
const PROFILE_VERSION = 2;
const RUN_VERSION = 2;
const defaultProfile = { xp: 0, level: 1, bestScore: 0, unlockedLevel: 1, accent: "cyan", credits: 0, character: "ren", chapterUnlocked: 1, activeChapter: 1, achievements: [], upgrades: { blade: 1, armor: 1, dash: 1, parry: 1, ultimate: 1 } };
let playerProfile = loadPlayerProfile();

guardianAccent = playerProfile.accent || "cyan";
activeCharacter = playerProfile.character || "ren";
activeChapter = Math.max(1, playerProfile.activeChapter || 1);
chapterUnlocked = Math.max(1, Math.min(3, playerProfile.chapterUnlocked || 1));
selectedQuestLevel = Math.max(1, playerProfile.unlockedLevel || 1);

function clampNumber(value, minimum, maximum, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, number)) : fallback;
}

function clampInteger(value, minimum, maximum, fallback) {
  return Math.round(clampNumber(value, minimum, maximum, fallback));
}

function normalizeProfile(stored) {
  const source = stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
  const achievements = Array.isArray(source.achievements)
    ? source.achievements.filter((achievement) => ["first_shard", "shadow_hunter", "city_guardian", "city_restored"].includes(achievement))
    : [];
  const upgrades = {};
  for (const key of ["blade", "armor", "dash", "parry", "ultimate"]) {
    upgrades[key] = clampInteger(source.upgrades?.[key], 1, 5, defaultProfile.upgrades[key]);
  }
  return {
    ...defaultProfile,
    achievements,
    upgrades,
    version: PROFILE_VERSION,
    xp: clampInteger(source.xp, 0, 100000000, 0),
    level: clampInteger(source.level, 1, 1000, 1),
    bestScore: clampInteger(source.bestScore, 0, 999999999, 0),
    unlockedLevel: clampInteger(source.unlockedLevel, 1, 7, 1),
    credits: clampInteger(source.credits, 0, 100000000, 0),
    accent: ["cyan", "pink", "gold"].includes(source.accent) ? source.accent : "cyan",
    character: ["ren", "akira", "yumi"].includes(source.character) ? source.character : "ren",
    activeChapter: clampInteger(source.activeChapter, 1, 3, 1),
    chapterUnlocked: clampInteger(source.chapterUnlocked, 1, 3, 1)
  };
}

function loadPlayerProfile() {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVE_KEY));
    return normalizeProfile(stored);
  } catch {
    const fallback = normalizeProfile(defaultProfile);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(fallback));
    } catch {
      // Storage restrictions should not block game startup.
    }
    return fallback;
  }
}

function savePlayerProfile() {
  playerProfile = normalizeProfile(playerProfile);
  playerProfile.xp = Math.max(playerProfile.xp, experience);
  playerProfile.level = Math.max(playerProfile.level, level);
  playerProfile.bestScore = Math.max(playerProfile.bestScore, score);
  playerProfile.unlockedLevel = Math.max(playerProfile.unlockedLevel, selectedQuestLevel);
  playerProfile.accent = guardianAccent;
  playerProfile.character = activeCharacter;
  playerProfile.activeChapter = activeChapter;
  playerProfile.chapterUnlocked = chapterUnlocked;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(playerProfile));
  } catch {
    showToast("Progress could not be saved");
  }
  updateProfileModal();
}

function saveRunProgress() {
  if (!running) return;
  const snapshot = {
    version: RUN_VERSION,
    savedAt: Date.now(),
    player: { x: player.x, z: player.z, y: player.y, heading: player.heading, health: player.health, combo: player.combo, comboTimer: player.comboTimer, dashTime: player.dashTime, dashCooldown: player.dashCooldown, parryTime: player.parryTime, parryCooldown: player.parryCooldown },
    playerTwo: { x: playerTwo.x, z: playerTwo.z, y: playerTwo.y, heading: playerTwo.heading, health: playerTwo.health, combo: playerTwo.combo, comboTimer: playerTwo.comboTimer, dashTime: playerTwo.dashTime, dashCooldown: playerTwo.dashCooldown, parryTime: playerTwo.parryTime, parryCooldown: playerTwo.parryCooldown },
    gameMode,
    selectedQuestLevel,
    guardianAccent,
    activeCharacter,
    activeChapter,
    chapterUnlocked,
    experience,
    level,
    score,
    collectedShards,
    defeatedEnemies,
    enemyHitCount,
    ultimateCharge,
    questKills,
    questElapsedMs,
    questEnemiesSpawned,
    questArrivalMs,
    questWaveCooldown,
    gameState,
    quests: mainQuests.map(({ id, title, description, objective, targetLocation, story, completed, state }) => ({
      id, title, description, objective, targetLocation, story, completed, state
    })),
    shards,
    enemies,
    challenge: {
      ...finalChallenge,
      points: finalChallenge.points.map((point) => ({ ...point })),
      waves: finalChallenge.waves.map((wave) => ({ ...wave })),
      barriers: finalChallenge.barriers.map((barrier) => ({ ...barrier }))
    }
  };
  try {
    localStorage.setItem(RUN_SAVE_KEY, JSON.stringify(snapshot));
  } catch {
    showToast("Run progress could not be saved");
  }
}

function loadRunProgress() {
  try {
    const snapshot = JSON.parse(localStorage.getItem(RUN_SAVE_KEY));
    if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) return null;
    if (snapshot.version !== RUN_VERSION) {
      clearRunProgress();
      return null;
    }
    const savedAt = Number(snapshot.savedAt);
    if (!Number.isFinite(savedAt) || savedAt > Date.now() + 5 * 60 * 1000 || Date.now() - savedAt > 30 * 24 * 60 * 60 * 1000) {
      clearRunProgress();
      return null;
    }
    if (!snapshot.player || typeof snapshot.player !== "object" || Array.isArray(snapshot.player)) {
      clearRunProgress();
      return null;
    }
    if (!snapshot.playerTwo || typeof snapshot.playerTwo !== "object" || Array.isArray(snapshot.playerTwo)) {
      clearRunProgress();
      return null;
    }
    if (!Array.isArray(snapshot.shards) || !Array.isArray(snapshot.enemies) || !Array.isArray(snapshot.quests) || !snapshot.challenge || typeof snapshot.challenge !== "object") {
      clearRunProgress();
      return null;
    }
    return snapshot;
  } catch {
    clearRunProgress();
    return null;
  }
}

function clearRunProgress() {
  try {
    localStorage.removeItem(RUN_SAVE_KEY);
  } catch {
    // Storage restrictions should not block gameplay.
  }
}

function hasRunSave() {
  return Boolean(loadRunProgress());
}

function restoreRunProgress() {
  const snapshot = loadRunProgress();
  if (!snapshot) {
    showToast("No saved run found");
    return false;
  }

  resetQuest();
  const restoredPlayer = {};
  for (const [key, fallback] of Object.entries({ x: 115, z: 0, y: groundY - 66, heading: Math.PI, health: 100, invulnerable: 0, attackTime: 0, attackCooldown: 0, combo: 0, comboTimer: 0, dashTime: 0, dashCooldown: 0, parryTime: 0, parryCooldown: 0 })) {
    const limit = key === "health" ? 120 : key === "heading" ? 1000 : 100000;
    restoredPlayer[key] = clampNumber(snapshot.player[key] ?? fallback, -limit, limit, fallback);
  }
  Object.assign(player, restoredPlayer);
  const restoredPlayerTwo = {};
  for (const [key, fallback] of Object.entries({ x: 115, z: 2, y: groundY - 66, heading: Math.PI, health: 100, invulnerable: 0, attackTime: 0, attackCooldown: 0, combo: 0, comboTimer: 0, dashTime: 0, dashCooldown: 0, parryTime: 0, parryCooldown: 0 })) {
    const limit = key === "health" ? 120 : key === "heading" ? 1000 : 100000;
    restoredPlayerTwo[key] = clampNumber(snapshot.playerTwo[key] ?? fallback, -limit, limit, fallback);
  }
  Object.assign(playerTwo, restoredPlayerTwo);
  gameMode = ["single", "online"].includes(snapshot.gameMode) ? snapshot.gameMode : "single";
  selectedQuestLevel = clampInteger(snapshot.selectedQuestLevel, 1, 7, 1);
  guardianAccent = ["cyan", "pink", "gold"].includes(snapshot.guardianAccent) ? snapshot.guardianAccent : playerProfile.accent;
  activeCharacter = ["ren", "akira", "yumi"].includes(snapshot.activeCharacter) ? snapshot.activeCharacter : playerProfile.character;
  activeChapter = clampInteger(snapshot.activeChapter, 1, 3, 1);
  chapterUnlocked = clampInteger(snapshot.chapterUnlocked, 1, 3, playerProfile.chapterUnlocked);
  experience = clampInteger(snapshot.experience, 0, 100000000, 0);
  level = clampInteger(snapshot.level, 1, 1000, 1);
  score = clampInteger(snapshot.score, 0, 999999999, 0);
  collectedShards = clampInteger(snapshot.collectedShards, 0, 100000, 0);
  defeatedEnemies = clampInteger(snapshot.defeatedEnemies, 0, 100000, 0);
  enemyHitCount = clampInteger(snapshot.enemyHitCount, 0, 5, 0);
  ultimateCharge = clampInteger(snapshot.ultimateCharge, 0, 100, 0);
  questKills = clampInteger(snapshot.questKills, 0, 1000, 0);
  questElapsedMs = clampInteger(snapshot.questElapsedMs, 0, 3600000, 0);
  questEnemiesSpawned = clampInteger(snapshot.questEnemiesSpawned, 0, 1000, 0);
  questArrivalMs = clampInteger(snapshot.questArrivalMs, 0, 120000, 1400);
  questWaveCooldown = clampInteger(snapshot.questWaveCooldown, 0, 120000, 0);
  const validGameStates = ["CITY_EXPLORATION", "QUEST_ACTIVE", "FINAL_CHALLENGE_READY", "FINAL_CHALLENGE_ACTIVE", "CITY_RESTORED"];
  gameState = validGameStates.includes(snapshot.gameState) ? snapshot.gameState : "CITY_EXPLORATION";
  window.miraiGameState = gameState;
  shards = snapshot.shards.filter((shard) => shard && typeof shard === "object" && !Array.isArray(shard)).map((shard) => ({
    ...shard,
    x: clampNumber(shard.x, -100000, 100000, player.x),
    z: clampNumber(shard.z, -100, 100, 0),
    y: clampNumber(shard.y, 0, 1000, groundY - 62),
    taken: Boolean(shard.taken),
    phase: clampNumber(shard.phase, -1000, 1000, 0)
  }));
  enemies = snapshot.enemies.filter((enemy) => enemy && typeof enemy === "object" && !Array.isArray(enemy)).map((enemy) => ({
    ...enemy,
    x: clampNumber(enemy.x, -100000, 100000, player.x),
    z: clampNumber(enemy.z, -100, 100, 0),
    y: clampNumber(enemy.y, 0, 1000, groundY - 58),
    health: clampInteger(enemy.health, 0, 2, 1),
    phase: clampNumber(enemy.phase, -1000, 1000, 0),
    enemyType: ["shadow", "brute", "dasher"].includes(enemy.enemyType) ? enemy.enemyType : "shadow",
    alive: enemy.alive !== false,
    hitFlash: clampInteger(enemy.hitFlash, 0, 1000, 0)
  }));

  if (Array.isArray(snapshot.quests)) {
    snapshot.quests.forEach((savedQuest, index) => {
      if (mainQuests[index] && savedQuest && typeof savedQuest === "object" && !Array.isArray(savedQuest)) {
        mainQuests[index].completed = savedQuest.completed === true;
        mainQuests[index].state = ["NOT_STARTED", "ACTIVE", "COMPLETED"].includes(savedQuest.state) ? savedQuest.state : "NOT_STARTED";
      }
    });
  }
  if (snapshot.challenge && typeof snapshot.challenge === "object") {
    const validVillainStates = ["IDLE", "INTRO", "CHALLENGE", "DEFEATED", "ENDING"];
    finalChallenge.villainState = validVillainStates.includes(snapshot.challenge.villainState) ? snapshot.challenge.villainState : "IDLE";
    finalChallenge.villainHealth = clampInteger(snapshot.challenge.villainHealth, 0, 100, 70);
    finalChallenge.playerEnergy = clampInteger(snapshot.challenge.playerEnergy, 0, 100, 100);
    finalChallenge.restorationProgress = clampNumber(snapshot.challenge.restorationProgress, 0, 1, finalChallenge.restorationProgress);
    if (Array.isArray(snapshot.challenge.points)) {
      finalChallenge.points = snapshot.challenge.points.filter((point) => point && typeof point === "object").map((point, index) => ({
        id: clampInteger(point.id, 1, 5, index + 1),
        x: clampNumber(point.x, -100, 100, finalChallenge.points[index]?.x || 14),
        z: clampNumber(point.z, -100, 100, finalChallenge.points[index]?.z || -16),
        interactionRadius: clampNumber(point.interactionRadius, 0.5, 10, 2.8),
        activated: point.activated === true
      }));
      if (finalChallenge.points.length === 0) finalChallenge.points = [{ id: 1, x: 14, z: -16.5, interactionRadius: 2.8, activated: false }];
    }
  }
  document.body.dataset.accent = guardianAccent;
  document.querySelectorAll(".accent-choice").forEach((choice) => {
    const selected = choice.dataset.accent === guardianAccent;
    choice.classList.toggle("selected", selected);
    choice.setAttribute("aria-pressed", String(selected));
  });
  scene3D.syncObjects(shards, enemies);
  updateHud();
  startQuest();
  showToast("Saved run loaded", `Level ${selectedQuestLevel}`);
  return true;
}

function unlockAchievement(id) {
  if (playerProfile.achievements.includes(id)) return;
  playerProfile.achievements.push(id);
  savePlayerProfile();
  const labels = {
    first_shard: "ACHIEVEMENT · First Pulse",
    shadow_hunter: "ACHIEVEMENT · Shadow Hunter",
    city_guardian: "ACHIEVEMENT · City Guardian",
    city_restored: "ACHIEVEMENT · Future of Nagoya"
  };
  showToast(labels[id] || "ACHIEVEMENT UNLOCKED");
}

function updateProfileModal() {
  document.querySelector("#profileLevel").textContent = String(playerProfile.level).padStart(2, "0");
  document.querySelector("#profileXp").textContent = String(playerProfile.xp);
  document.querySelector("#profileScore").textContent = String(playerProfile.bestScore).padStart(6, "0");
  document.querySelector("#profileCredits").textContent = `${Math.max(0, playerProfile.credits || 0)} ¢`;
  document.querySelectorAll("[data-character]").forEach((button) => {
    const selected = button.dataset.character === activeCharacter;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  document.querySelectorAll("[data-upgrade]").forEach((button) => {
    const upgrade = button.dataset.upgrade;
    const level = playerProfile.upgrades?.[upgrade] || 1;
    button.querySelector("i").textContent = level;
    const baseCost = Number(button.dataset.cost);
    const nextCost = Math.round(baseCost * (1 + (level - 1) * 0.75));
    button.querySelector("small").textContent = level >= 5 ? "MAXED" : `${nextCost} ¢`;
    button.disabled = level >= 5 || (playerProfile.credits || 0) < nextCost;
  });
  document.querySelectorAll("[data-achievement]").forEach((item) => {
    item.classList.toggle("unlocked", playerProfile.achievements.includes(item.dataset.achievement));
  });
}

function openProfileModal() {
  updateProfileModal();
  const modal = document.querySelector("#profileModal");
  modal.hidden = false;
  document.querySelector("#closeProfile").focus();
}

function closeProfileModal() {
  document.querySelector("#profileModal").hidden = true;
  document.querySelector("#profileButton").focus();
}

const chapters = [
  { id: 1, title: "SIGNAL AWAKENING", district: "SAKURA DISTRICT", levels: [1, 2, 3] },
  { id: 2, title: "HIDDEN CURRENT", district: "PARK & FUTURE DISTRICT", levels: [4, 5] },
  { id: 3, title: "FINAL GUARDIAN", district: "CASTLE WARD", levels: [6, 7] }
];

function updateChapterUi() {
  document.querySelectorAll("#chapterButtons button").forEach((button) => {
    const chapterNumber = Number(button.dataset.chapter);
    const unlocked = chapterNumber <= chapterUnlocked;
    button.disabled = !unlocked;
    button.classList.toggle("selected", chapterNumber === activeChapter);
    button.setAttribute("aria-pressed", String(chapterNumber === activeChapter));
  });
  updateLevelButtonsUi();
  document.querySelector("#chapterUnlockCount").textContent = `${chapterUnlocked} / ${chapters.length}`;
  const chapter = chapters[activeChapter - 1];
  if (chapter) {
    document.querySelector("#chapterMeta").textContent = `CHAPTER ${String(activeChapter).padStart(2, "0")} · ${chapter.title}`;
  }
}

function updateLevelButtonsUi() {
  document.querySelectorAll("#levelButtons button, .compact-level-strip button").forEach((button) => {
    const levelNumber = Number(button.dataset.level);
    button.disabled = false;
    button.classList.toggle("selected", levelNumber === selectedQuestLevel);
    button.setAttribute("aria-pressed", String(levelNumber === selectedQuestLevel));
  });
}

function selectChapter(chapterNumber) {
  if (chapterNumber < 1 || chapterNumber > chapterUnlocked) return;
  activeChapter = chapterNumber;
  const chapter = chapters[chapterNumber - 1];
  const level = chapter.levels[0];
  savePlayerProfile();
  updateChapterUi();
  document.querySelectorAll("#levelButtons button").forEach((button) => {
    const levelNumber = Number(button.dataset.level);
    button.classList.toggle("selected", levelNumber === level);
    button.setAttribute("aria-pressed", String(levelNumber === level));
  });
  showToast(`CHAPTER ${chapterNumber}`, `${chapter.title} · ${chapter.district}`);
  startAtQuestLevel(level);
}

function unlockNextChapter(completedLevel) {
  let nextChapter = chapterUnlocked;
  if (completedLevel >= 3 && chapterUnlocked < 2) nextChapter = 2;
  if (completedLevel >= 5 && chapterUnlocked < 3) nextChapter = 3;
  if (nextChapter !== chapterUnlocked) {
    chapterUnlocked = nextChapter;
    savePlayerProfile();
    showToast(`CHAPTER ${chapterUnlocked} UNLOCKED`, chapters[chapterUnlocked - 1].title);
  }
  updateChapterUi();
}

function questKillGoal(levelNumber = selectedQuestLevel) { return 10 + (levelNumber - 1) * 5; }

function spawnQuestEnemies(amount, phaseOffset = questKills) {
  const heading = player.heading ?? Math.PI;
  const forwardX = Math.sin(heading);
  const forwardZ = Math.cos(heading);
  const sideX = Math.cos(heading);
  const sideZ = -Math.sin(heading);
  for (let index = 0; index < amount; index += 1) {
    const sideOffset = index === 0 ? -14 : 14;
    const distance = 7 + index * 0.4;
    const x = player.x + player.width / 2 + forwardX * distance / 0.025 + sideX * sideOffset;
    const z = player.z + forwardZ * distance + sideZ * sideOffset * 0.025;
    const typeRoll = (questKills + phaseOffset + index) % 5;
    const enemyType = typeRoll === 0 ? "brute" : typeRoll === 2 ? "dasher" : "shadow";
    enemies.push({ x, z, homeX: x, y: groundY - 58, health: enemyType === "brute" ? 2 : 1, enemyType, phase: phaseOffset + index, alive: true, hitFlash: 0 });
    questEnemiesSpawned += 1;
  }
  scene3D.syncObjects(shards, enemies);
  updateHud();
}

function playGameTone(frequency, duration = 0.16, type = "square", volume = 0.035) {
  if (!soundEnabled || !gameAudioContext || gameAudioContext.state === "closed") return;
  const now = gameAudioContext.currentTime;
  const oscillator = gameAudioContext.createOscillator();
  const gain = gameAudioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain).connect(gameAudioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function startGameMusic(kind = "game") {
  currentMusicKind = kind;
  clearInterval(gameMusicTimer);
  if (!soundEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    gameAudioContext ||= new AudioContextClass();
    const resumePromise = gameAudioContext.resume?.();
    resumePromise?.catch(() => {});
  } catch {
    gameAudioContext = null;
    return;
  }
  gameMusicStep = 0;
  if (kind === "sad") {
    [440, 392, 330, 261].forEach((note, index) => setTimeout(() => playGameTone(note, 0.42, "triangle", 0.055), index * 330));
    return;
  }
  const tune = kind === "win"
    ? [523, 659, 784, 880, 784, 659, 784, 1047, 988, 784, 659, 523]
    : [523, 587, 659, 784, 659, 587, 440, 523];
  const interval = kind === "win" ? 190 : 340;
  gameMusicTimer = setInterval(() => {
    const note = tune[gameMusicStep % tune.length];
    playGameTone(note, kind === "win" ? 0.24 : 0.3, "triangle", kind === "win" ? 0.03 : 0.022);
    if (gameMusicStep % 2 === 0) playGameTone(note / 2, kind === "win" ? 0.34 : 0.42, "sine", 0.025);
    if (gameMusicStep % 4 === 0) playGameTone(note * 1.5, kind === "win" ? 0.3 : 0.38, "sine", 0.009);
    gameMusicStep += 1;
  }, interval);
}

function getQuestDifficulty(levelNumber = selectedQuestLevel) {
  const index = Math.max(0, Math.min(6, levelNumber - 1));
  return {
    enemyDamage: [5, 8, 11, 14, 16, 18, 20][index],
    enemySpeed: [0.42, 0.55, 0.68, 0.82, 0.9, 0.98, 1.05][index],
    invulnerabilityMs: [2200, 1900, 1650, 1400, 1250, 1100, 1000][index],
    startingEnemyCount: [2, 3, 4, 5, 5, 6, 6][index],
    nearbyEnemyCount: [1, 1, 2, 2, 3, 3, 4][index],
    waveEnemyCount: [1, 2, 2, 3, 3, 4, 4][index],
    waveShardCount: [9, 8, 8, 7, 7, 6, 6][index]
  };
}
window.miraiGameState = gameState;
window.miraiQuests = mainQuests;
window.miraiFinalChallenge = finalChallenge;

function resetQuest() {
  player.x = 115;
  player.z = 0;
  player.y = groundY - player.height;
  player.velocityX = 0;
  player.velocityZ = 0;
  player.velocityY = 0;
  player.heading = Math.PI;
  player.running = false;
  const characterStats = getCharacterStats();
  const armorLevel = playerProfile.upgrades?.armor || 1;
  player.health = Math.min(120, characterStats.maxHealth + (armorLevel - 1) * 10);
  player.invulnerable = 0;
  player.attackTime = 0;
  player.attackCooldown = 0;
  player.combo = 0;
  player.comboTimer = 0;
  player.dashTime = 0;
  player.dashCooldown = 0;
  player.parryTime = 0;
  player.parryCooldown = 0;
  player.onGround = true;
  Object.assign(playerTwo, { x: 115, z: 2, y: groundY - playerTwo.height, velocityX: 0, velocityZ: 0, velocityY: 0, heading: Math.PI, running: false, health: 100, invulnerable: 0, attackTime: 0, attackCooldown: 0, combo: 0, comboTimer: 0, dashTime: 0, dashCooldown: 0, parryTime: 0, parryCooldown: 0, onGround: true });
  Object.keys(input).forEach((key) => { input[key] = false; });
  Object.keys(inputTwo).forEach((key) => { inputTwo[key] = false; });
  const startingShardSpots = twoPlayersEnabled() ? [...shardSpots, 520, 1570, 2670, 3480] : shardSpots;
  shards = startingShardSpots.map((x, index) => ({ x, z: index % 3 === 0 ? -0.35 : 0.25, y: groundY - 62 - (index % 2) * 30, taken: false, phase: index * 1.6 }));
  shards.push(
    { x: 1980, z: 55, y: groundY - 62, taken: false, phase: 17 },
    { x: 2240, z: 56, y: groundY - 92, taken: false, phase: 19 }
  );
  const difficulty = getQuestDifficulty();
  const enemyLanes = [-12, 14, -35, 35, 53, 56];
  const startingEnemySpots = twoPlayersEnabled() ? [...enemySpots, 920, 2740] : enemySpots;
  enemies = startingEnemySpots.slice(0, difficulty.startingEnemyCount + (twoPlayersEnabled() ? 2 : 0)).map((x, index) => {
    const enemyType = index === 0 ? "brute" : index === 2 ? "dasher" : "shadow";
    return { x, z: enemyLanes[index % enemyLanes.length], homeX: x, y: groundY - 58, health: enemyType === "brute" ? 2 : 1, enemyType, phase: index * 2.2, alive: true, hitFlash: 0 };
  });
  nextEndlessSpawnX = worldWidth + 200;
  running = false;
  paused = false;
  ended = false;
  cameraX = 0;
  cameraOrbit = 0;
  cameraPitch = 0;
  setCameraView("TPP");
  cameraViewButton.hidden = true;
  nearbyLocation = null;
  nearbyEnergyPoint = null;
  locationModalOpen = false;
  locationModal.hidden = true;
  locationModal.classList.remove("open");
  locationModal.classList.remove("villain-intro");
  document.querySelector("#challengeStartButton").hidden = true;
  pauseOverlay.hidden = true;
  pauseButton.hidden = true;
  gamePauseControl.hidden = true;
  cameraViewButton.hidden = true;
  document.querySelector("#pauseQuestSummary").hidden = true;
  mainQuests.forEach((quest) => {
    quest.completed = false;
    quest.state = "NOT_STARTED";
  });
  finalChallenge.villainState = "IDLE";
  if (!twoPlayersEnabled()) finalChallenge.points.splice(3);
  finalChallenge.points.forEach((point) => { point.activated = false; });
  finalChallenge.waves.length = 0;
  finalChallenge.barriers.length = 0;
  finalChallenge.nextWaveId = 1;
  finalChallenge.nextBarrierId = 1;
  finalChallenge.elapsed = 0;
  finalChallenge.nextWaveAt = 0;
  finalChallenge.nextBarrierAt = 0;
  finalChallenge.nextTeleportAt = 0;
  finalChallenge.hitCooldown = 0;
  finalChallenge.reactionUntil = 0;
  finalChallenge.playerEnergy = 100;
  finalChallenge.lastSafePosition = { x: 115, z: 0 };
  finalChallenge.villainPosition = { x: 14, z: -16.2 };
  finalChallenge.villainHealth = 70;
  finalChallenge.bossPhase = 1;
  finalChallenge.introStartedAt = 0;
  finalChallenge.restorationProgress = 0;
  finalChallenge.restorationStartProgress = 0;
  finalChallenge.restorationElapsed = 0;
  finalChallenge.endingProgress = 0;
  lastQuestStory = "Explore the city to trace the signal.";
  gameState = "CITY_EXPLORATION";
  window.miraiGameState = gameState;
  collectedShards = 0;
  defeatedEnemies = 0;
  questKills = 0;
  questElapsedMs = 0;
  questEnemiesSpawned = 0;
  questArrivalMs = 1400;
  questWaveCooldown = 0;
  enemyHitCount = 0;
  ultimateCharge = 0;
  victoryCelebration = false;
  scene3D.setCelebration(false);
  experience = 0;
  level = 1;
  score = 0;
  startScreen.hidden = false;
  endScreen.hidden = true;
  document.querySelector("#endEyebrow").textContent = "QUEST COMPLETE";
  document.querySelector("#endTitle").innerHTML = "NAGOYA<br><em>IS YOURS.</em>";
  document.querySelector("#endMessage").textContent = "The sakura gate is open again.";
  playAgainButton.querySelector("span").textContent = "PLAY AGAIN";
  endScreen.classList.remove("celebration");
  document.querySelector("#gameStatus").textContent = "READY TO PLAY";
  updateInteractionPrompt();
  updateHud();
  scene3D.syncObjects(shards, enemies);
  scene3D.render({ time: 0, delta: 16, cameraX, cameraOrbit, cameraPitch, cameraView, weatherMode, player, playerTwo, gameMode, shards, enemies, challenge: finalChallenge, nearbyLocation });
}

function resizeCanvas() {
  scene3D.resize();
  scene3D.render({ time: performance.now(), delta: 16, cameraX, cameraOrbit, cameraPitch, cameraView, weatherMode, player, playerTwo, gameMode, shards, enemies, challenge: finalChallenge, nearbyLocation });
}

function updateTouchControlsVisibility() {
  const touchControlsVisible = Boolean(running && !ended && !paused);
  document.querySelectorAll(".touch-controls, .action-controls").forEach((controls) => {
    controls.hidden = !touchControlsVisible;
  });
  gamePauseControl.hidden = !touchControlsVisible;
}

function updateHud() {
  updateTouchControlsVisibility();
  document.querySelector("#shardCount").textContent = String(collectedShards).padStart(2, "0");
  document.querySelector("#enemyCount").textContent = String(enemies.filter((enemy) => enemy.alive).length).padStart(2, "0");
  document.querySelector("#hitCountDisplay").textContent = `${String(enemyHitCount).padStart(2, "0")} / 05`;
  const elapsedSeconds = Math.floor(questElapsedMs / 1000);
  document.querySelector("#questTimer").textContent = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(elapsedSeconds % 60).padStart(2, "0")}`;
  document.querySelector("#healthFill").style.width = `${player.health}%`;
  document.querySelector("#healthValue").textContent = player.health;
  const charge = clampInteger(ultimateCharge, 0, 100, 0);
  const ultimateFill = document.querySelector("#ultimateFill");
  ultimateFill.style.width = `${charge}%`;
  ultimateFill.parentElement.setAttribute("aria-valuenow", String(charge));
  document.querySelector("#ultimateButton").disabled = charge < 100;
  document.querySelector("#missionText").textContent = `Find the gate · ${collectedShards} / 5 shards`;
  document.querySelector("#locationName").textContent = getLocationName();
  document.querySelector("#xpValue").textContent = `${experience % 100} / 100`;
  document.querySelector("#scoreValue").textContent = String(score).padStart(6, "0");
  document.querySelector("#xpFill").style.width = `${experience % 100}%`;
  document.querySelector("#levelValue").textContent = String(level).padStart(2, "0");
  const combatStatus = document.querySelector("#combatStatus");
  combatStatus.hidden = !running || ended;
  document.querySelector("#comboValue").textContent = player.combo > 1 ? `${player.combo} HIT COMBO` : "COMBAT READY";
  document.querySelector("#combatHint").textContent = player.dashCooldown > 0 ? `DASH ${Math.ceil(player.dashCooldown / 100) / 10}s`
    : player.parryCooldown > 0 ? `PARRY ${Math.ceil(player.parryCooldown / 100) / 10}s`
    : "X ATK · C DASH · Q PARRY · R BURST";
  updateQuestHud();
  savePlayerProfile();
}

function updateQuestHud() {
  const activeQuest = mainQuests.find((quest) => quest.state === "ACTIVE");
  const nextQuest = activeQuest || mainQuests.find((quest) => quest.state === "NOT_STARTED");
  const completedCount = mainQuests.filter((quest) => quest.completed).length;
  const activatedPoints = finalChallenge.points.filter((point) => point.activated).length;
  const challengeActive = gameState === "FINAL_CHALLENGE_ACTIVE";
  const cityRestored = gameState === "CITY_RESTORED";
  const challengeVisible = challengeActive || cityRestored;
  const energyMode = challengeVisible;
  const displayedStep = activeQuest?.id ?? completedCount;
  const questTitle = challengeActive ? "Final Challenge" : cityRestored ? "City Restored" : nextQuest?.title || "Final Challenge Ready";
  const killGoal = questKillGoal();
  const questObjective = challengeActive ? "Restore the 3 city energy points." : cityRestored ? "The future of the city has changed." : activeQuest ? `Defeat shadows: ${questKills} / ${killGoal}` : nextQuest?.objective || "The city is ready for its final challenge.";
  document.querySelector("#missionText").textContent = challengeActive ? `Energy Points · ${activatedPoints} / 3` : cityRestored ? "City Restored" : activeQuest ? `Shadows ${questKills} / ${killGoal}` : nextQuest?.title || "Final Challenge Ready";
  document.querySelector("#questTitle").textContent = questTitle;
  document.querySelector("#questObjective").textContent = questObjective;
  document.querySelector("#questProgressText").textContent = challengeVisible ? `${activatedPoints} / 3` : activeQuest ? `${questKills} / ${killGoal}` : `${displayedStep} / ${mainQuests.length}`;
  document.querySelector("#questProgressFill").style.width = `${challengeVisible ? activatedPoints / 3 * 100 : activeQuest ? Math.min(100, questKills / killGoal * 100) : completedCount / mainQuests.length * 100}%`;
  document.querySelector("#questLocation").textContent = nearbyLocation?.name || getLocationName();
  document.querySelector("#questStory").textContent = cityRestored ? "The future of the city has changed." : lastQuestStory;
  document.querySelector("#questFinalState").hidden = gameState !== "FINAL_CHALLENGE_READY";
  document.querySelector("#challengePanel").hidden = !challengeVisible;
  document.querySelector(".challenge-heading").textContent = cityRestored ? "CITY RESTORED" : "FINAL CHALLENGE";
  document.querySelector("#challengeObjective").textContent = cityRestored ? "The city energy has been restored." : "Restore the 3 city energy points.";
  document.querySelector("#energyPointsProgress").textContent = `${activatedPoints} / 3`;
  document.querySelector("#energyPointsFill").style.width = `${activatedPoints / 3 * 100}%`;
  document.querySelector("#bossHealthValue").textContent = `${Math.ceil(finalChallenge.villainHealth)}%`;
  document.querySelector("#bossHealthFill").style.width = `${finalChallenge.villainHealth}%`;
  document.querySelector("#playerEnergyValue").textContent = `${Math.round(finalChallenge.playerEnergy)}%`;
  document.querySelector("#playerEnergyFill").style.width = `${finalChallenge.playerEnergy}%`;
  document.querySelector("#challengeHint").textContent = cityRestored ? "The energy waves have faded." : finalChallenge.villainState === "DEFEATED" ? "Signal Keeper defeated. Step onto the remaining energy points." : "Step onto each energy point to activate it. Attack when the Signal Keeper is close.";
  const playerStatus = energyMode
    ? finalChallenge.playerEnergy
    : twoPlayersEnabled()
      ? Math.round((player.health + playerTwo.health) / 2)
      : player.health;
  document.querySelector("#healthLabel").textContent = energyMode ? "ENERGY" : twoPlayersEnabled() ? "TEAM HP" : "HP";
  document.querySelector(".health-display").dataset.status = energyMode ? "energy" : "health";
  document.querySelector(".health-display").setAttribute("aria-label", energyMode ? "Player energy" : "Player health");
  document.querySelector("#healthFill").style.width = `${playerStatus}%`;
  document.querySelector("#healthValue").textContent = Math.round(playerStatus);
  updateQuestChecklist();
  updatePauseQuestSummary();
  updateRestorationHud();
  const stateLabel = document.querySelector("#questStateLabel");
  const stateName = challengeActive ? "CHALLENGE" : cityRestored ? "RESTORED" : gameState === "FINAL_CHALLENGE_READY" ? "READY" : activeQuest ? "ACTIVE" : completedCount ? "COMPLETE" : "NOT STARTED";
  stateLabel.lastChild.textContent = ` ${stateName}`;
  const energyGoal = finalChallenge.points.length;
  if (challengeVisible) {
    document.querySelector("#missionText").textContent = `Energy Points · ${activatedPoints} / ${energyGoal}`;
    document.querySelector("#questProgressText").textContent = `${activatedPoints} / ${energyGoal}`;
    document.querySelector("#questProgressFill").style.width = `${activatedPoints / energyGoal * 100}%`;
    document.querySelector("#energyPointsProgress").textContent = `${activatedPoints} / ${energyGoal}`;
    document.querySelector("#energyPointsFill").style.width = `${activatedPoints / energyGoal * 100}%`;
    document.querySelector("#challengeObjective").textContent = cityRestored ? "The city energy has been restored." : `Restore all ${energyGoal} energy points together.`;
  }
  if (gameState === "FINAL_CHALLENGE_READY") document.querySelector("#locationObjective").textContent = `FINAL CHALLENGE · Restore all ${energyGoal} city energy points.`;
}

function updateQuestChecklist() {
  const objectives = {
    city: { complete: mainQuests[0].completed, label: "Explore the city" },
    temple: { complete: mainQuests[1].completed, label: "Visit the temple" },
    source: { complete: gameState === "CITY_RESTORED", label: "Find the energy source" }
  };
  document.querySelectorAll("#questChecklist [data-objective]").forEach((item) => {
    const objective = objectives[item.dataset.objective];
    if (!objective) return;
    item.classList.toggle("is-complete", objective.complete);
    item.setAttribute("aria-label", `${objective.label}, ${objective.complete ? "complete" : "not complete"}`);
    item.querySelector("span").textContent = objective.complete ? "✓" : "○";
  });
}

function updatePauseQuestSummary() {
  const activeQuest = mainQuests.find((quest) => quest.state === "ACTIVE");
  const completedCount = mainQuests.filter((quest) => quest.completed).length;
  const activatedPoints = finalChallenge.points.filter((point) => point.activated).length;
  const challengeActive = gameState === "FINAL_CHALLENGE_ACTIVE";
  const cityRestored = gameState === "CITY_RESTORED";
  document.querySelector("#pauseQuestTitle").textContent = challengeActive ? "Final Challenge" : cityRestored ? "City Restored" : activeQuest?.title || "Final Challenge Ready";
  document.querySelector("#pauseQuestObjective").textContent = challengeActive ? "Restore the 3 city energy points." : cityRestored ? "The future of the city has changed." : activeQuest?.objective || "The city is ready for its final challenge.";
  document.querySelector("#pauseQuestProgress").textContent = challengeActive ? `${activatedPoints} / 3 ENERGY POINTS` : `${completedCount} / ${mainQuests.length} QUESTS COMPLETE`;
  if (challengeActive) {
    document.querySelector("#pauseQuestObjective").textContent = `Restore all ${finalChallenge.points.length} city energy points.`;
    document.querySelector("#pauseQuestProgress").textContent = `${activatedPoints} / ${finalChallenge.points.length} ENERGY POINTS`;
  }
}

function setPaused(nextPaused, broadcast = true) {
  if (!running || ended || locationModalOpen) return;
  paused = nextPaused;
  updateHud();
  if (broadcast && onlineRole === "host") onlineSend({ type: "pause", paused });
  if (broadcast && onlineRole === "guest") onlineSend({ type: "action", action: "pause-request", paused });
  Object.keys(input).forEach((key) => { input[key] = false; });
  Object.keys(inputTwo).forEach((key) => { inputTwo[key] = false; });
  pauseOverlay.hidden = !paused;
  pauseButton.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
  pauseButton.title = paused ? "Resume game" : "Pause game";
  gamePauseControl.textContent = paused ? "RESUME" : "PAUSE";
  gamePauseControl.setAttribute("aria-label", paused ? "Resume game" : "Pause game");
  gamePauseControl.title = paused ? "Resume game" : "Pause game";
  if (paused) {
    updatePauseQuestSummary();
    document.querySelector("#pauseQuestSummary").hidden = true;
    document.querySelector("#resumeButton").focus();
  } else {
    pauseButton.focus();
  }
}

function updatePauseMenuQuestView() {
  updatePauseQuestSummary();
  const summary = document.querySelector("#pauseQuestSummary");
  summary.hidden = !summary.hidden;
  if (!summary.hidden) document.querySelector("#continueButton").focus();
  else document.querySelector("#questsButton").focus();
}

function updateRestorationHud() {
  const restorationPercent = Math.round(finalChallenge.restorationProgress * 100);
  if (restorationPercent === lastRestorationDisplayedPercent) return;
  lastRestorationDisplayedPercent = restorationPercent;
  const restorationStage = restorationPercent >= 100 ? 4 : restorationPercent <= 33 ? 1 : restorationPercent <= 66 ? 2 : 3;
  const stageLabels = ["", "SIGNAL AWAKENING", "OLD DISTRICT LIGHTS", "CITY ENERGY RETURNING", "CITY RESTORED"];
  document.querySelector("#restorationProgressValue").textContent = `${restorationPercent}%`;
  document.querySelector("#restorationProgressFill").style.width = `${restorationPercent}%`;
  document.querySelector(".restoration-track").setAttribute("aria-valuenow", String(restorationPercent));
  document.querySelector(".restoration-meter").dataset.stage = String(restorationStage);
  document.querySelector("#restorationStageLabel").textContent = `STAGE ${restorationStage} · ${stageLabels[restorationStage]}`;
  window.miraiRestorationProgress = restorationPercent;
  window.miraiRestorationStage = restorationStage;
}

function updateRestorationProgress(completedCount) {
  if (gameState === "CITY_RESTORED") return;
  finalChallenge.restorationProgress = Math.min(0.9, completedCount / mainQuests.length * 0.9);
  window.dispatchEvent(new CustomEvent("mirai:restoration-progress", {
    detail: { progress: finalChallenge.restorationProgress, completedQuests: completedCount, totalQuests: mainQuests.length }
  }));
}

function getLocationName() {
  if (nearbyLocation) return nearbyLocation.name.toUpperCase();
  const x = player.x * 0.025;
  if (player.z > 11) return "BLOSSOM PARK";
  if (player.z > 6.5) return "RIVERSIDE BRIDGE";
  if (player.z > 4.5) return "PARK APPROACH";
  if (player.z < -21) return "MODERN DISTRICT";
  if (player.z < -12 && x < 15) return "CASTLE WARD";
  if (player.z < -17 || (x > 16 && player.z < -7)) return "MODERN DISTRICT";
  if (Math.abs(x - 11) < 4 && player.z < -5) return "TEMPLE GROUNDS";
  if (player.z < -3) return "SHOPPING STREET";
  return "SAKURA STREET";
}

function showToast(message, detail = "") {
  const toast = document.querySelector("#toast");
  if (detail) {
    const title = document.createElement("strong");
    const description = document.createElement("span");
    title.textContent = message;
    description.textContent = detail;
    toast.replaceChildren(title, description);
    toast.classList.add("toast-quest");
  } else {
    toast.classList.remove("toast-quest");
    toast.textContent = message;
  }
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), detail ? 2400 : 1800);
}

function updateInteractionPrompt() {
  const challengeActive = gameState === "FINAL_CHALLENGE_ACTIVE";
  const hasTarget = challengeActive ? nearbyEnergyPoint : nearbyLocation;
  const visible = Boolean(running && !paused && !ended && hasTarget && !locationModalOpen && !challengeActive);
  interactionPrompt.hidden = !visible;
  touchInteract.hidden = !visible;
  if (!visible) return;
  const mobile = window.matchMedia("(max-width: 950px)").matches;
  document.querySelector("#interactionKey").hidden = true;
  document.querySelector("#interactionText").textContent = challengeActive
    ? mobile ? "Tap to activate point" : "Press E to activate point"
    : mobile ? "Tap to interact" : "Press E to interact";
  document.querySelector("#touchInteractText").textContent = challengeActive ? "Activate point" : "Tap to interact";
}

function openLocationPanel(location = nearbyLocation) {
  if (!location || !running || paused || ended || gameState === "FINAL_CHALLENGE_ACTIVE") return;
  nearbyLocation = location;
  locationModalOpen = true;
  locationModal.classList.remove("villain-intro");
  document.querySelector("#challengeStartButton").hidden = true;
  document.querySelector("#locationTitle").textContent = location.name;
  document.querySelector("#locationDescription").textContent = location.description;
  document.querySelector("#locationObjective").textContent = location.objective;
  document.querySelector("#locationDistrict").textContent = `${getLocationName()} / FIELD GUIDE`;
  document.querySelector("#locationMarker").textContent = location.id === "park" ? "桜" : location.id === "castle" ? "城" : location.id === "temple" ? "寺" : location.id === "shrine" ? "鳥居" : location.id === "modern" ? "光" : "灯";
  locationModal.hidden = false;
  updateInteractionPrompt();
  requestAnimationFrame(() => {
    locationModal.classList.add("open");
    document.querySelector("#closeLocation").focus();
  });
  window.dispatchEvent(new CustomEvent("mirai:location-interact", { detail: { ...location } }));
}

function closeLocationPanel() {
  if (!locationModalOpen) return;
  if (finalChallenge.villainState === "INTRO") {
    beginFinalChallenge();
    return;
  }
  locationModalOpen = false;
  locationModal.classList.remove("open");
  setTimeout(() => {
    if (!locationModalOpen) locationModal.hidden = true;
  }, 220);
  updateInteractionPrompt();
  if (gameState === "FINAL_CHALLENGE_ACTIVE") {
    const focusTarget = window.matchMedia("(max-width: 950px)").matches ? touchInteract : interactionPrompt;
    if (nearbyEnergyPoint && !focusTarget.hidden) focusTarget.focus();
    else document.activeElement?.blur();
  } else if (nearbyLocation) {
    const focusTarget = window.matchMedia("(max-width: 950px)").matches ? touchInteract : interactionPrompt;
    focusTarget.focus();
  }
}

function interactWithNearbyLocation() {
  if (paused) return;
  if (gameState === "FINAL_CHALLENGE_ACTIVE") {
    activateNearbyEnergyPoint();
    return;
  }
  const activeQuest = mainQuests.find((quest) => quest.state === "ACTIVE");
  if (activeQuest && questKills < questKillGoal()) {
    showToast(`Defeat shadows: ${questKills} / ${questKillGoal()}`);
    return;
  }
  if (nearbyLocation && !locationModalOpen) {
    if (gameMode === "online" && onlineRole === "guest") onlineSend({ type: "action", action: "interact" });
    openLocationPanel(nearbyLocation);
  }
}

function handleMainQuestInteraction(event) {
  const location = event.detail;
  const activeQuest = mainQuests.find((quest) => quest.state === "ACTIVE");
  if (!activeQuest) return;

  if (questKills < questKillGoal()) {
    showToast(`Defeat shadows: ${questKills} / ${questKillGoal()}`);
    return;
  }

  if (activeQuest.targetLocation && activeQuest.targetLocation !== location.id) {
    const target = scene3D.getLocationById(activeQuest.targetLocation);
    document.querySelector("#locationDistrict").textContent = `CURRENT TARGET · ${target?.name.toUpperCase() || "UNKNOWN"}`;
    document.querySelector("#locationObjective").textContent = `Current quest: ${activeQuest.objective}`;
    showToast(`Current quest: ${activeQuest.title}`);
    return;
  }

  activeQuest.state = "COMPLETED";
  activeQuest.completed = true;
  lastQuestStory = activeQuest.story;
  scene3D.spawnBurst(player.x + player.width / 2, groundY - 42, "#64f3ed", 16);
  scene3D.spawnBurst(player.x + player.width / 2, groundY - 42, "#ff8bcd", 9);

  const nextQuest = mainQuests.find((quest) => quest.state === "NOT_STARTED");
  if (nextQuest) {
    nextQuest.state = "ACTIVE";
    selectedQuestLevel = nextQuest.id;
    questKills = 0;
    questElapsedMs = 0;
    questEnemiesSpawned = 0;
    questArrivalMs = 1400;
    questWaveCooldown = 2000;
    enemies = [];
    scene3D.syncObjects(shards, enemies);
    updateHud();
  } else {
    gameState = "FINAL_CHALLENGE_READY";
    window.miraiGameState = gameState;
    window.dispatchEvent(new CustomEvent("mirai:game-state-change", { detail: { gameState } }));
  }

  const completedCount = mainQuests.filter((quest) => quest.completed).length;
  updateRestorationProgress(completedCount);
  document.querySelector("#locationDistrict").textContent = `QUEST COMPLETE · ${completedCount} / ${mainQuests.length}`;
  document.querySelector("#locationDescription").textContent = activeQuest.story;
  document.querySelector("#locationObjective").textContent = nextQuest
    ? `NEXT OBJECTIVE · ${nextQuest.objective}`
    : "FINAL CHALLENGE UNLOCKED · The mystery leads to the castle...";
  const questCard = document.querySelector(".quest-card");
  questCard.classList.remove("quest-complete");
  void questCard.offsetWidth;
  questCard.classList.add("quest-complete");
  setTimeout(() => questCard.classList.remove("quest-complete"), 850);
  updateQuestHud();
  showToast("QUEST COMPLETE!", `City restoration increased to ${window.miraiRestorationProgress}% · ${activeQuest.title}`);
  window.dispatchEvent(new CustomEvent("mirai:quest-complete", {
    detail: { quest: { ...activeQuest }, nextQuest: nextQuest ? { ...nextQuest } : null, gameState }
  }));
  if (gameState === "FINAL_CHALLENGE_READY") startVillainIntroduction();
}

function startVillainIntroduction() {
  if (gameState !== "FINAL_CHALLENGE_READY" || finalChallenge.villainState !== "IDLE") return;
  if (twoPlayersEnabled() && finalChallenge.points.length === 3) {
    finalChallenge.points.push(
      { id: 4, x: 18, z: -13, interactionRadius: 2.8, activated: false },
      { id: 5, x: 10, z: -24, interactionRadius: 2.8, activated: false }
    );
  }
  finalChallenge.villainState = "INTRO";
  finalChallenge.introStartedAt = performance.now();
  finalChallenge.villainPosition = { x: 14, z: -16.2 };
  locationModal.classList.add("villain-intro");
  document.querySelector("#locationDistrict").textContent = "SIGNAL SOURCE / CASTLE WARD";
  document.querySelector("#locationMarker").textContent = "影";
  document.querySelector("#locationTitle").textContent = "The Signal Keeper";
  document.querySelector("#locationDescription").textContent = "At last... you found the source of the signal.\n\nThe city has forgotten its true power.\n\nOnly someone who understands the city can restore it.";
  document.querySelector("#locationObjective").textContent = "FINAL CHALLENGE UNLOCKED · Restore the 3 city energy points.";
  document.querySelector("#challengeStartButton").hidden = false;
  document.querySelector("#closeLocation").setAttribute("aria-label", "Close dialogue and begin final challenge");
  scene3D.spawnBurst(finalChallenge.villainPosition.x / 0.025, groundY - 24, "#8b53ff", 30);
  updateQuestHud();
  window.dispatchEvent(new CustomEvent("mirai:villain-intro", { detail: { gameState } }));
}

function beginFinalChallenge() {
  if (gameState !== "FINAL_CHALLENGE_READY" || finalChallenge.villainState !== "INTRO") return;
  finalChallenge.villainState = "CHALLENGE";
  finalChallenge.elapsed = 0;
  finalChallenge.nextWaveAt = 5200;
  finalChallenge.nextBarrierAt = 12000;
  finalChallenge.nextTeleportAt = 15000;
  finalChallenge.hitCooldown = 0;
  finalChallenge.playerEnergy = 100;
  finalChallenge.villainHealth = 70;
  finalChallenge.bossPhase = 1;
  finalChallenge.lastSafePosition = { x: player.x, z: player.z };
  gameState = "FINAL_CHALLENGE_ACTIVE";
  window.miraiGameState = gameState;
  document.querySelector("#challengeStartButton").hidden = true;
  document.querySelector("#closeLocation").setAttribute("aria-label", "Close location details");
  locationModal.classList.remove("villain-intro");
  closeLocationPanel();
  updateHud();
  updateInteractionPrompt();
  document.querySelector("#gameStatus").textContent = "FINAL CHALLENGE · RESTORE 3 ENERGY POINTS";
  showToast("Final challenge started · find an energy point");
  window.dispatchEvent(new CustomEvent("mirai:game-state-change", { detail: { gameState } }));
}

function activateNearbyEnergyPoint() {
  if (gameState !== "FINAL_CHALLENGE_ACTIVE" || !nearbyEnergyPoint) return;
  const point = finalChallenge.points.find((entry) => entry.id === nearbyEnergyPoint.id && !entry.activated);
  if (!point) return;
  point.activated = true;
  finalChallenge.reactionUntil = performance.now() + 900;
  finalChallenge.lastSafePosition = { x: player.x, z: player.z };
  finalChallenge.playerEnergy = Math.min(100, finalChallenge.playerEnergy + 12);
  scene3D.spawnBurst(point.x / 0.025, groundY - 18, "#61fff0", 24);
  const activatedCount = finalChallenge.points.filter((entry) => entry.activated).length;
  lastQuestStory = `Energy point ${activatedCount} of 3 restored.`;
  updateHud();
  showToast(`ENERGY POINT ${activatedCount} / 3 RESTORED`);
  if (activatedCount === finalChallenge.points.length) restoreCity();
}

function restoreCity() {
  if (gameState !== "FINAL_CHALLENGE_ACTIVE") return;
  unlockAchievement("city_restored");
  clearRunProgress();
  finalChallenge.villainState = "DEFEATED";
  finalChallenge.waves.length = 0;
  finalChallenge.barriers.length = 0;
  finalChallenge.playerEnergy = 100;
  finalChallenge.restorationStartProgress = finalChallenge.restorationProgress;
  finalChallenge.restorationElapsed = 0;
  finalChallenge.endingProgress = 0;
  gameState = "CITY_RESTORED";
  window.miraiGameState = gameState;
  nearbyEnergyPoint = null;
  lastQuestStory = "The future of the city has changed.";
  ended = false;
  running = true;
  paused = false;
  updateTouchControlsVisibility();
  cameraViewButton.hidden = false;
  pauseOverlay.hidden = true;
  pauseButton.hidden = false;
  gamePauseControl.hidden = false;
  endScreen.hidden = true;
  document.querySelector("#gameStatus").textContent = "CITY RESTORED";
  document.querySelector("#endEyebrow").textContent = "CITY RESTORED";
  document.querySelector("#endTitle").innerHTML = "CITY<br><em>RESTORED.</em>";
  document.querySelector("#endMessage").textContent = "「未来の街がよみがえった！」\nThe city of the future has been restored.";
  updateInteractionPrompt();
  for (let index = 0; index < 6; index += 1) {
    const x = worldWidth / 5 * index;
    scene3D.spawnBurst(x, groundY - 18, "#75f4ff", 18);
  }
  updateHud();
  showToast("CITY RESTORED!", "未来の街がよみがえった！ · The city of the future has been restored.");
  window.dispatchEvent(new CustomEvent("mirai:game-state-change", { detail: { gameState } }));
  window.dispatchEvent(new CustomEvent("mirai:city-restored", { detail: { gameState } }));
}

function updateFinalChallenge(step) {
  finalChallenge.elapsed += step;
  finalChallenge.hitCooldown = Math.max(0, finalChallenge.hitCooldown - step);
  finalChallenge.playerEnergy = Math.min(100, finalChallenge.playerEnergy + step * 0.01);
  if (finalChallenge.villainHealth <= 35 && finalChallenge.bossPhase < 2) {
    finalChallenge.bossPhase = 2;
    finalChallenge.nextTeleportAt = finalChallenge.elapsed + 3000;
    finalChallenge.nextWaveAt = finalChallenge.elapsed + 2200;
    showToast("BOSS PHASE 2", "The Signal Keeper became faster.");
  }
  finalChallenge.villainPosition = {
    x: 14 + Math.sin(finalChallenge.elapsed / 2100) * 2.2,
    z: -16.2 + Math.cos(finalChallenge.elapsed / 2600) * 1.15
  };

  if (finalChallenge.villainState === "CHALLENGE" && finalChallenge.elapsed >= finalChallenge.nextTeleportAt) {
    const oldPosition = finalChallenge.villainPosition;
    const destinations = [{ x: 10.3, z: -17 }, { x: 17, z: -15.6 }, { x: 13.2, z: -12.3 }];
    const destination = destinations[Math.floor(finalChallenge.elapsed / 10500) % destinations.length];
    finalChallenge.villainPosition = { ...destination };
    finalChallenge.nextTeleportAt = finalChallenge.elapsed + 15000;
    scene3D.spawnBurst(oldPosition.x / 0.025, groundY - 22, "#8957ff", 14);
    scene3D.spawnBurst(destination.x / 0.025, groundY - 22, "#8957ff", 18);
    showToast("The Signal Keeper teleported");
  }

  if (finalChallenge.villainState === "CHALLENGE" && finalChallenge.elapsed >= finalChallenge.nextWaveAt && finalChallenge.waves.length < 1) {
    const { x, z } = finalChallenge.villainPosition;
    finalChallenge.waves.push({ id: finalChallenge.nextWaveId++, x, z, radius: 0.15, warning: 1800, hit: false });
    finalChallenge.nextWaveAt = finalChallenge.elapsed + 7600;
  }

  if (finalChallenge.villainState === "CHALLENGE" && finalChallenge.elapsed >= finalChallenge.nextBarrierAt && finalChallenge.barriers.length === 0) {
    finalChallenge.barriers.push({
      id: finalChallenge.nextBarrierId++,
      x: finalChallenge.villainPosition.x,
      z: finalChallenge.villainPosition.z + 1.8,
      life: 4600,
      hit: false
    });
    finalChallenge.nextBarrierAt = finalChallenge.elapsed + 15000;
  }

  for (let index = finalChallenge.waves.length - 1; index >= 0; index -= 1) {
    const wave = finalChallenge.waves[index];
    if (wave.warning > 0) {
      wave.warning = Math.max(0, wave.warning - step);
      continue;
    }
    wave.radius += step * (finalChallenge.bossPhase >= 2 ? 0.0033 : 0.0024);
    const distance = Math.hypot(player.x * 0.025 - wave.x, player.z - wave.z);
    if (!wave.hit && finalChallenge.hitCooldown <= 0 && Math.abs(distance - wave.radius) < 0.34) {
      wave.hit = true;
      finalChallenge.hitCooldown = 1600;
      finalChallenge.playerEnergy = Math.max(0, finalChallenge.playerEnergy - 8);
      const directionX = player.x * 0.025 - wave.x;
      const directionZ = player.z - wave.z;
      const distanceSafe = Math.max(0.01, Math.hypot(directionX, directionZ));
      scene3D.resolveMovement(player, directionX / distanceSafe * 0.48, directionZ / distanceSafe * 0.48);
      scene3D.spawnBurst(player.x + player.width / 2, groundY - 30, "#ff9cc9", 10);
      showToast("Energy wave! Your shield absorbed the pulse.");
      if (finalChallenge.playerEnergy <= 0) {
        player.x = finalChallenge.lastSafePosition.x;
        player.z = finalChallenge.lastSafePosition.z;
        player.velocityX = 0;
        player.velocityZ = 0;
        finalChallenge.playerEnergy = 60;
        finalChallenge.hitCooldown = 1600;
        finalChallenge.waves.length = 0;
        showToast("Shield restored at the last safe point.");
        break;
      }
    }
    if (wave.radius > 10.5) finalChallenge.waves.splice(index, 1);
  }
  for (let index = finalChallenge.barriers.length - 1; index >= 0; index -= 1) {
    const barrier = finalChallenge.barriers[index];
    barrier.life -= step;
    const distance = Math.hypot(player.x * 0.025 - barrier.x, player.z - barrier.z);
    if (!barrier.hit && finalChallenge.hitCooldown <= 0 && distance < 1.35) {
      barrier.hit = true;
      barrier.life = 0;
      finalChallenge.playerEnergy = Math.max(0, finalChallenge.playerEnergy - 5);
      finalChallenge.hitCooldown = 1200;
      const directionX = player.x * 0.025 - barrier.x;
      const directionZ = player.z - barrier.z;
      const distanceSafe = Math.max(0.01, Math.hypot(directionX, directionZ));
      scene3D.resolveMovement(player, directionX / distanceSafe * 0.42, directionZ / distanceSafe * 0.42);
      scene3D.spawnBurst(player.x + player.width / 2, groundY - 30, "#b58aff", 8);
      showToast("Barrier pulse! Move around the gate.");
      if (finalChallenge.playerEnergy <= 0) {
        player.x = finalChallenge.lastSafePosition.x;
        player.z = finalChallenge.lastSafePosition.z;
        player.velocityX = 0;
        player.velocityZ = 0;
        finalChallenge.playerEnergy = 60;
        finalChallenge.hitCooldown = 1600;
        finalChallenge.waves.length = 0;
        finalChallenge.barriers.length = 0;
        showToast("Shield restored at the last safe point.");
        break;
      }
    }
    if (barrier.life <= 0) finalChallenge.barriers.splice(index, 1);
  }
  updateQuestHud();
}

function addBurst(x, y, color, amount) {
  scene3D.spawnBurst(x, y, color, amount);
}

function dash(attacker = player) {
  if (!running || paused || ended || attacker.dashCooldown > 0) return;
  attacker.dashTime = 180;
  const dashLevel = playerProfile.upgrades?.dash || 1;
  attacker.dashCooldown = Math.max(350, 850 - (dashLevel - 1) * 100);
  attacker.invulnerable = Math.max(attacker.invulnerable, 180);
  const directionX = Math.sin(attacker.heading);
  const directionZ = Math.cos(attacker.heading);
  scene3D.resolveMovement(attacker, directionX * 1.8, directionZ * 1.8);
  scene3D.spawnBurst(attacker.x + attacker.width / 2, groundY - 28, "#65efff", 12);
  playGameTone(180, 0.12, "triangle", 0.025);
  showToast("DASH");
  if (attacker === playerTwo) onlineSend({ type: "action", action: "dash" });
}

function addUltimateCharge(amount) {
  const upgradeLevel = playerProfile.upgrades?.ultimate || 1;
  const wasReady = ultimateCharge >= 100;
  ultimateCharge = Math.min(100, ultimateCharge + amount * (1 + (upgradeLevel - 1) * 0.12));
  if (!wasReady && ultimateCharge >= 100) showToast("ULTIMATE READY", "Press R or tap the burst button.");
}

function activateUltimate(attacker = player) {
  if (!running || paused || ended || locationModalOpen) return;
  if (ultimateCharge < 100) {
    showToast("ULTIMATE CHARGING", `${Math.floor(ultimateCharge)}%`);
    return;
  }

  const upgradeLevel = playerProfile.upgrades?.ultimate || 1;
  const playerCenter = attacker.x + attacker.width / 2;
  const radius = 8.5 + (upgradeLevel - 1) * 0.35;
  const targets = enemies.filter((enemy) => enemy.alive
    && Math.hypot((enemy.x - playerCenter) * 0.025, enemy.z - attacker.z) <= radius);
  const bossInRange = gameState === "FINAL_CHALLENGE_ACTIVE"
    && finalChallenge.villainState === "CHALLENGE"
    && Math.hypot(finalChallenge.villainPosition.x - playerCenter * 0.025, finalChallenge.villainPosition.z - attacker.z) <= radius;
  if (targets.length === 0 && !bossInRange) {
    showToast("NO TARGET IN RANGE", "Move closer to a shadow or the Signal Keeper.");
    return;
  }

  ultimateCharge = 0;
  const damage = 1 + Math.floor((upgradeLevel + 1) / 2);
  let defeatedByBurst = 0;
  for (const enemy of targets) {
    enemy.health = Math.max(0, (enemy.health || 1) - damage);
    enemy.hitAt = performance.now();
    enemy.hitDirectionX = Math.sin(attacker.heading);
    enemy.hitDirectionZ = Math.cos(attacker.heading);
    if (enemy.health === 0) {
      enemy.alive = false;
      defeatedEnemies += 1;
      questKills += 1;
      experience += 20;
      score += 250;
      playerProfile.credits = (playerProfile.credits || 0) + 15;
      defeatedByBurst += 1;
      addBurst(enemy.x, groundY - 38, "#70f8ff", 16);
      if (defeatedEnemies >= 10) unlockAchievement("shadow_hunter");
    } else {
      enemy.hitFlash = 340;
      scene3D.resolveMovement(enemy, Math.sin(attacker.heading) * 0.85, Math.cos(attacker.heading) * 0.85);
    }
  }

  if (bossInRange) {
    const bossDamage = Math.min(60, 24 + upgradeLevel * 8);
    finalChallenge.villainHealth = Math.max(0, finalChallenge.villainHealth - bossDamage);
    finalChallenge.reactionUntil = performance.now() + 520;
    score += 300;
    scene3D.spawnBurst(finalChallenge.villainPosition.x / 0.025, groundY - 36, "#70f8ff", 28);
    if (finalChallenge.villainHealth === 0) {
      finalChallenge.villainState = "DEFEATED";
      finalChallenge.waves.length = 0;
      finalChallenge.barriers.length = 0;
    }
  }

  scene3D.spawnBurst(playerCenter, groundY - 32, "#70f8ff", 36);
  playGameTone(880, 0.28, "sine", 0.055);
  if (attacker === playerTwo && onlineRole === "guest") onlineSend({ type: "action", action: "ultimate" });
  if (gameState === "QUEST_ACTIVE" && questKills >= questKillGoal()) {
    const activeQuest = mainQuests.find((quest) => quest.state === "ACTIVE");
    if (activeQuest) { activeQuest.completed = true; activeQuest.state = "COMPLETED"; }
    unlockAchievement("city_guardian");
    finishQuest(true);
  } else if (targets.length > 0 && enemies.every((enemy) => !enemy.alive)) {
    questWaveCooldown = Math.max(800, 2200 - Math.floor(questElapsedMs / 15000) * 250);
  }
  showToast("RESONANCE BURST", `${defeatedByBurst} shadows defeated · ${targets.length - defeatedByBurst} hit`);
  updateHud();
  scene3D.syncObjects(shards, enemies);
}

document.querySelector("#ultimateButton").addEventListener("click", () => {
  activateUltimate(gameMode === "online" && onlineRole === "guest" ? playerTwo : player);
});

function parry(attacker = player) {
  if (!running || paused || ended || attacker.parryCooldown > 0) return;
  attacker.parryTime = 280;
  const parryLevel = playerProfile.upgrades?.parry || 1;
  attacker.parryCooldown = Math.max(450, 1100 - (parryLevel - 1) * 120);
  attacker.invulnerable = Math.max(attacker.invulnerable, 280);
  playGameTone(520, 0.12, "square", 0.022);
  scene3D.spawnBurst(attacker.x + attacker.width / 2, groundY - 32, "#c9a4ff", 8);
  showToast("PARRY READY");
  if (attacker === playerTwo) onlineSend({ type: "action", action: "parry" });
}

function attack(attacker = player) {
  if (!running || paused || ended || attacker.attackCooldown > 0) return;
  attacker.attackTime = 260;
  attacker.attackCooldown = 320;
  attacker.comboTimer = 720;
  attacker.combo = attacker.comboTimer > 0 ? Math.min(3, attacker.combo + 1) : 1;
  const forwardX = Math.sin(attacker.heading);
  const forwardZ = Math.cos(attacker.heading);
  const target = enemies.find((enemy) => {
    if (!enemy.alive) return false;
    const offsetX = (enemy.x - (attacker.x + attacker.width / 2)) * 0.025;
    const offsetZ = enemy.z - attacker.z;
    const distance = Math.hypot(offsetX, offsetZ);
    return distance < 5.5;
  });
  if (target) {
    addUltimateCharge(12);
    target.hitAt = performance.now();
    target.hitDirectionX = forwardX;
    target.hitDirectionZ = forwardZ;
    const damage = attacker.combo === 3 ? 2 : 1;
    target.health = (target.health || 1) - damage;
    if (target.health > 0) {
      target.hitFlash = 260;
      scene3D.resolveMovement(target, forwardX * 0.65, forwardZ * 0.65);
      playGameTone(620, 0.1, "square", 0.018);
      showToast(`${String(attacker.combo)} HIT COMBO · BRUTE ARMORED`);
      updateHud();
      scene3D.syncObjects(shards, enemies);
      return;
    }
    target.alive = false;
    defeatedEnemies += 1;
    questKills += 1;
    addUltimateCharge(18);
    if (defeatedEnemies >= 10) unlockAchievement("shadow_hunter");
    playGameTone(740 + Math.random() * 180, 0.16, "triangle", 0.035);
    experience += 30;
    score += 300 * attacker.combo;
    playerProfile.credits = (playerProfile.credits || 0) + 25;
    addBurst(target.x, groundY - 34, "#ff4e81", 13);
    addBurst(target.x, groundY - 46, "#fff2a1", 10);
    awardLevels();
    showToast(`Shadow defeated · ${questKills} / ${questKillGoal()}`);
    updateHud();
    scene3D.syncObjects(shards, enemies);
    if (questKills >= questKillGoal()) {
      const activeQuest = mainQuests.find((quest) => quest.state === "ACTIVE");
      if (activeQuest) { activeQuest.completed = true; activeQuest.state = "COMPLETED"; }
      unlockAchievement("city_guardian");
      finishQuest(true);
    } else if (enemies.filter((enemy) => enemy.alive).length === 0) {
      questWaveCooldown = Math.max(800, 2200 - Math.floor(questElapsedMs / 15000) * 250);
    }
    return;
  }
  if (locationModalOpen) {
    if (key === "escape") {
      event.preventDefault();
      closeLocationPanel();
    }
    return;
  }
  if (gameState !== "FINAL_CHALLENGE_ACTIVE" || finalChallenge.villainState !== "CHALLENGE") return;
  const bossOffsetX = finalChallenge.villainPosition.x - (attacker.x + attacker.width / 2) * 0.025;
  const bossOffsetZ = finalChallenge.villainPosition.z - attacker.z;
  const bossDistance = Math.hypot(bossOffsetX, bossOffsetZ);
  if (bossDistance >= 3.5 || bossOffsetX * forwardX + bossOffsetZ * forwardZ < 0.1) return;
  const bladeLevel = playerProfile.upgrades?.blade || 1;
  const characterStats = getCharacterStats();
  const bossDamage = Math.min(55, (35 + (level - 1) * 2) * attacker.combo * (1 + (bladeLevel - 1) * 0.18) * characterStats.damage);
  finalChallenge.villainHealth = Math.max(0, finalChallenge.villainHealth - bossDamage);
  addUltimateCharge(18);
  score += 75;
  finalChallenge.reactionUntil = performance.now() + 360;
  scene3D.spawnBurst(finalChallenge.villainPosition.x / 0.025, groundY - 26, "#9e6bff", 18);
  if (finalChallenge.villainHealth === 0) {
    finalChallenge.villainState = "DEFEATED";
    finalChallenge.waves.length = 0;
    finalChallenge.barriers.length = 0;
    showToast("SIGNAL KEEPER DEFEATED · activate the remaining points");
  } else {
    showToast(`SIGNAL KEEPER HIT · ${finalChallenge.villainHealth}% HP`);
  }
  updateHud();
}

function awardLevels() {
  level = Math.floor(experience / 100) + 1;
}

function jump(jumper = player) {
  if (!running || paused || ended || !jumper.onGround) return;
  jumper.velocityY = -10.4;
  jumper.onGround = false;
}

function generateEndlessContent() {
  let createdContent = false;
  while (player.x + 1400 >= nextEndlessSpawnX) {
    createdContent = true;
    const waveIndex = Math.floor((nextEndlessSpawnX - worldWidth) / endlessSpawnSpacing);
    const neighborhoodLanes = [0, -36, 36];
    const difficulty = getQuestDifficulty();
    const shardSpawnCount = difficulty.waveShardCount + (twoPlayersEnabled() ? 2 : 0);
    for (let index = 0; index < shardSpawnCount; index += 1) {
      const x = nextEndlessSpawnX + 120 + index * (twoPlayersEnabled() ? 150 : 190);
      shards.push({ x, z: neighborhoodLanes[(waveIndex + index) % neighborhoodLanes.length], y: groundY - 62 - (index % 2) * 30, taken: false, phase: waveIndex * 3 + index * 1.6 });
    }
    const enemySpawnCount = difficulty.waveEnemyCount + (twoPlayersEnabled() ? 2 : 0);
    for (let index = 0; index < enemySpawnCount; index += 1) {
      const x = nextEndlessSpawnX + 400 + index * (twoPlayersEnabled() ? 210 : 320);
      const enemyType = (waveIndex + index) % 5 === 0 ? "brute" : (waveIndex + index) % 5 === 2 ? "dasher" : "shadow";
      enemies.push({ x, z: neighborhoodLanes[(waveIndex + index + 1) % neighborhoodLanes.length], homeX: x, y: groundY - 58, health: enemyType === "brute" ? 2 : 1, enemyType, phase: waveIndex * 2.2 + index, alive: true, hitFlash: 0 });
    }
    nextEndlessSpawnX += endlessSpawnSpacing;
  }
  if (createdContent) {
    shards = shards.filter((shard) => !shard.taken && shard.x > player.x - 500);
    enemies = enemies.filter((enemy) => enemy.alive || enemy.x > player.x - 1800);
    updateHud();
    scene3D.syncObjects(shards, enemies);
  }
}

function finishQuest(won) {
  if (ended) return;
  if (onlineRole === "host") onlineSend({ type: "finish", won });
  if (won) {
    playerProfile.credits = (playerProfile.credits || 0) + 150;
    playerProfile.unlockedLevel = Math.max(playerProfile.unlockedLevel || 1, Math.min(mainQuests.length, selectedQuestLevel + 1));
    savePlayerProfile();
    unlockNextChapter(selectedQuestLevel);
    clearRunProgress();
  } else {
    clearRunProgress();
  }
  ended = true;
  running = false;
  paused = false;
  updateTouchControlsVisibility();
  victoryCelebration = won;
  pauseOverlay.hidden = true;
  pauseButton.hidden = true;
  gamePauseControl.hidden = true;
  cameraViewButton.hidden = true;
  document.querySelector("#gameStatus").textContent = won ? "GATE RESTORED · DISTRICT SAFE" : "QUEST FAILED · TRY AGAIN";
  document.querySelector("#endEyebrow").textContent = won ? "LEVEL COMPLETE · CELEBRATE!" : "GAME OVER";
  document.querySelector("#endTitle").innerHTML = won ? "NAGOYA<br><em>IS YOURS.</em>" : "RISE<br><em>AGAIN.</em>";
  document.querySelector("#endMessage").textContent = won ? `All ${questKillGoal()} shadows defeated in ${Math.floor(questElapsedMs / 1000)} seconds! Dance time!` : enemyHitCount >= 5 ? "The guardian was defeated by five shadow hits." : "Time ran out. Try again and protect the guardian.";
  playAgainButton.querySelector("span").textContent = won ? "NEXT LEVEL" : "TRY AGAIN";
  endScreen.classList.toggle("celebration", won);
  endScreen.hidden = false;
  try { scene3D.setCelebration(won); } catch { /* Visual effects must not block the result screen. */ }
  try { startGameMusic(won ? "win" : "sad"); } catch { /* Audio is optional. */ }
}

function updateSoundButton() {
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.setAttribute("aria-label", soundEnabled ? "Mute game sound" : "Turn game sound on");
  soundButton.innerHTML = `<b>${soundEnabled ? "♫" : "♪"}</b><small>SOUND ${soundEnabled ? "ON" : "OFF"}</small>`;
}

function updateWeatherButton() {
  const mode = weatherModes.find((item) => item.id === weatherMode) || weatherModes[0];
  weatherButton.dataset.weather = mode.id;
  weatherButton.innerHTML = `${mode.icon} <span>${mode.label}</span>`;
  weatherButton.setAttribute("aria-label", `Change city atmosphere, current ${mode.name}`);
  weatherButton.title = `City atmosphere: ${mode.name} · click to change`;
}

function cycleWeatherMode() {
  const currentIndex = weatherModes.findIndex((mode) => mode.id === weatherMode);
  weatherMode = weatherModes[(currentIndex + 1) % weatherModes.length].id;
  try {
    localStorage.setItem(WEATHER_SAVE_KEY, weatherMode);
  } catch {
    showToast("Atmosphere changed for this session");
  }
  updateWeatherButton();
  showToast("CITY ATMOSPHERE", weatherModes.find((mode) => mode.id === weatherMode).name);
  scene3D.render({ time: performance.now(), delta: 16, cameraX, cameraOrbit, cameraPitch, cameraView, weatherMode, player, playerTwo, gameMode, shards, enemies, challenge: finalChallenge, nearbyLocation });
}

weatherButton.addEventListener("click", cycleWeatherMode);
updateWeatherButton();

function setCameraView(view) {
  cameraView = view;
  const isFirstPerson = cameraView === "FPP";
  cameraViewButton.textContent = cameraView;
  cameraViewButton.setAttribute("aria-label", `Switch to ${isFirstPerson ? "third" : "first"}-person view`);
  cameraViewButton.title = `Switch to ${isFirstPerson ? "third" : "first"}-person view (V)`;
}

cameraViewButton.addEventListener("click", () => setCameraView(cameraView === "TPP" ? "FPP" : "TPP"));

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled) startGameMusic(currentMusicKind);
  else clearInterval(gameMusicTimer);
  updateSoundButton();
});
updateSoundButton();

function update(delta, time) {
  if (paused) return;
  if (gameState === "CITY_RESTORED" && !locationModalOpen) {
    const step = Math.min(delta, 32);
    finalChallenge.restorationElapsed += step;
    const restorationBlend = Math.min(1, finalChallenge.restorationElapsed / 5200);
    finalChallenge.restorationProgress = finalChallenge.restorationStartProgress + (1 - finalChallenge.restorationStartProgress) * restorationBlend;
    finalChallenge.endingProgress = Math.min(1, finalChallenge.endingProgress + step / 1500);
    if (finalChallenge.endingProgress >= 1) {
      finalChallenge.villainState = "ENDING";
      if (!ended) {
        finishQuest(true);
        document.querySelector("#gameStatus").textContent = "LEVEL COMPLETE";
        document.querySelector("#endEyebrow").textContent = "LEVEL COMPLETE";
        document.querySelector("#endTitle").innerHTML = "NAGOYA<br><em>RESTORED.</em>";
        document.querySelector("#endMessage").textContent = "The Signal Keeper is defeated. Your next adventure is ready.";
        playAgainButton.querySelector("span").textContent = "NEXT LEVEL";
        endScreen.hidden = false;
      }
    }
    updateRestorationHud();
  }
  if (!ended && gameState === "QUEST_ACTIVE" && questKills >= questKillGoal()) {
    const activeQuest = mainQuests.find((quest) => quest.state === "ACTIVE");
    if (activeQuest) { activeQuest.completed = true; activeQuest.state = "COMPLETED"; }
    finishQuest(true);
  }
  if (!running || ended || locationModalOpen) {
    scene3D.render({ time, delta, cameraX, cameraOrbit, cameraPitch, cameraView, weatherMode, player, playerTwo, gameMode, shards, enemies, challenge: finalChallenge, nearbyLocation });
    return;
  }
  const step = Math.min(delta, 32);
  const movementSpeedMultiplier = Math.min(4, level);
  if (onlineRole !== "guest" && gameState === "QUEST_ACTIVE" && questKills < questKillGoal()) {
    questElapsedMs += step;
    const elapsedSeconds = Math.floor(questElapsedMs / 1000);
    document.querySelector("#questTimer").textContent = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(elapsedSeconds % 60).padStart(2, "0")}`;
    if (questElapsedMs >= 120000) {
      finishQuest(false);
      scene3D.render({ time, delta: step, cameraX, cameraOrbit, cameraPitch, cameraView, weatherMode, player, playerTwo, gameMode, shards, enemies, challenge: finalChallenge, nearbyLocation, celebration: victoryCelebration });
      return;
    }
    if (questEnemiesSpawned < questKillGoal()) {
      if (questWaveCooldown > 0) questWaveCooldown = Math.max(0, questWaveCooldown - step);
      if (enemies.every((enemy) => !enemy.alive)) {
        if (questEnemiesSpawned === 0) questArrivalMs -= step;
      }
      if (enemies.every((enemy) => !enemy.alive)
        && questWaveCooldown <= 0
        && (questEnemiesSpawned > 0 || questArrivalMs <= 0)) {
        const arrivalCount = Math.min(2, questKillGoal() - questEnemiesSpawned);
        spawnQuestEnemies(arrivalCount);
        questArrivalMs = 0;
      }
    }
  }
  if (onlineRole !== "guest") generateEndlessContent();
  if (onlineRole === "guest" && time - lastRoomSync > 50) { sendRoomInput(); lastRoomSync = time; }
  const forward = Number(input.forward) - Number(input.backward);
  const strafe = Number(input.right) - Number(input.left);
  const inputLength = Math.hypot(forward, strafe);
  const cameraYaw = cameraOrbit;
  let moved = { x: 0, z: 0 };
  if (inputLength > 0) {
    const forwardX = -Math.sin(cameraYaw);
    const forwardZ = -Math.cos(cameraYaw);
    const rightX = Math.cos(cameraYaw);
    const rightZ = -Math.sin(cameraYaw);
    const characterStats = getCharacterStats();
    const runSpeed = (input.run ? 8.3 : 5.1) * movementSpeedMultiplier * characterStats.speed;
    const travelDistance = runSpeed * step / 1000;
    const moveX = (forward * forwardX + strafe * rightX) / inputLength * travelDistance;
    const moveZ = (forward * forwardZ + strafe * rightZ) / inputLength * travelDistance;
    moved = scene3D.resolveMovement(player, moveX, moveZ);
  }
  player.velocityX = moved.x / Math.max(0.001, step / 1000);
  player.velocityZ = moved.z / Math.max(0.001, step / 1000);
  player.running = input.run && inputLength > 0 && Math.hypot(moved.x, moved.z) > 0.01;
  if (Math.hypot(moved.x, moved.z) > 0.001) player.heading = Math.atan2(moved.x, moved.z);
  player.velocityY += 0.48 * step / 16.67;
  player.y += player.velocityY * step / 16.67;
  if (player.y >= groundY - player.height) {
    player.y = groundY - player.height;
    player.velocityY = 0;
    player.onGround = true;
  }
  player.invulnerable = Math.max(0, player.invulnerable - step);
  player.attackTime = Math.max(0, player.attackTime - step);
  player.attackCooldown = Math.max(0, player.attackCooldown - step);
  player.comboTimer = Math.max(0, player.comboTimer - step);
  player.dashTime = Math.max(0, player.dashTime - step);
  player.dashCooldown = Math.max(0, player.dashCooldown - step);
  player.parryTime = Math.max(0, player.parryTime - step);
  player.parryCooldown = Math.max(0, player.parryCooldown - step);
  if (player.comboTimer === 0) player.combo = 0;
  if (twoPlayersEnabled()) {
    const secondForward = Number(inputTwo.forward) - Number(inputTwo.backward);
    const secondStrafe = Number(inputTwo.right) - Number(inputTwo.left);
    const secondInputLength = Math.hypot(secondForward, secondStrafe);
    let secondMoved = { x: 0, z: 0 };
    if (secondInputLength > 0) {
      const secondCameraYaw = gameMode === "online" && onlineRole === "host" ? inputTwoCameraOrbit : cameraYaw;
      const forwardX = -Math.sin(secondCameraYaw);
      const forwardZ = -Math.cos(secondCameraYaw);
      const rightX = Math.cos(secondCameraYaw);
      const rightZ = -Math.sin(secondCameraYaw);
      const distance = 5.1 * movementSpeedMultiplier * step / 1000;
      secondMoved = scene3D.resolveMovement(playerTwo, (secondForward * forwardX + secondStrafe * rightX) / secondInputLength * distance, (secondForward * forwardZ + secondStrafe * rightZ) / secondInputLength * distance);
    }
    playerTwo.velocityX = secondMoved.x / Math.max(0.001, step / 1000);
    playerTwo.velocityZ = secondMoved.z / Math.max(0.001, step / 1000);
    playerTwo.running = false;
    if (Math.hypot(secondMoved.x, secondMoved.z) > 0.001) playerTwo.heading = Math.atan2(secondMoved.x, secondMoved.z);
    playerTwo.velocityY += 0.48 * step / 16.67;
    playerTwo.y += playerTwo.velocityY * step / 16.67;
    if (playerTwo.y >= groundY - playerTwo.height) { playerTwo.y = groundY - playerTwo.height; playerTwo.velocityY = 0; playerTwo.onGround = true; }
    playerTwo.invulnerable = Math.max(0, playerTwo.invulnerable - step);
    playerTwo.attackTime = Math.max(0, playerTwo.attackTime - step);
    playerTwo.attackCooldown = Math.max(0, playerTwo.attackCooldown - step);
    playerTwo.comboTimer = Math.max(0, playerTwo.comboTimer - step);
    playerTwo.dashTime = Math.max(0, playerTwo.dashTime - step);
    playerTwo.dashCooldown = Math.max(0, playerTwo.dashCooldown - step);
    playerTwo.parryTime = Math.max(0, playerTwo.parryTime - step);
    playerTwo.parryCooldown = Math.max(0, playerTwo.parryCooldown - step);
    if (playerTwo.comboTimer === 0) playerTwo.combo = 0;
  }
  if (onlineRole !== "guest") for (const enemy of enemies) {
    if (!enemy.alive) continue;
    const targetPlayer = twoPlayersEnabled() && Math.hypot((playerTwo.x - enemy.x) * 0.025, playerTwo.z - enemy.z) < Math.hypot((player.x - enemy.x) * 0.025, player.z - enemy.z) ? playerTwo : player;
    const difficulty = getQuestDifficulty();
    const enemySpeed = enemy.enemyType === "dasher" ? difficulty.enemySpeed * 1.55 : enemy.enemyType === "brute" ? difficulty.enemySpeed * 0.72 : difficulty.enemySpeed;
    const enemyDeltaX = Math.sign(targetPlayer.x - enemy.x) * Math.min(Math.abs(targetPlayer.x - enemy.x), step * 0.055 * enemySpeed);
    const enemyDeltaZ = Math.sign(targetPlayer.z - enemy.z) * Math.min(Math.abs(targetPlayer.z - enemy.z), step * 0.0014 * enemySpeed);
    scene3D.resolveMovement(enemy, enemyDeltaX * 0.025, enemyDeltaZ);
    enemy.hitFlash = Math.max(0, enemy.hitFlash - step);
    const enemyDistance = Math.hypot((targetPlayer.x - enemy.x) * 0.025, targetPlayer.z - enemy.z);
    if (targetPlayer.invulnerable <= 0 && enemyDistance < 0.88 && Math.abs(targetPlayer.y - enemy.y) < 56) {
      if (targetPlayer.parryTime > 0) {
        enemy.alive = false;
        defeatedEnemies += 1;
        questKills += 1;
        addUltimateCharge(30);
        score += 500;
        experience += 20;
        targetPlayer.parryTime = 0;
        targetPlayer.invulnerable = 260;
        addBurst(enemy.x, groundY - 34, "#d39aff", 16);
        playGameTone(760, 0.14, "square", 0.04);
        showToast("PERFECT PARRY · Shadow countered");
        updateHud();
        scene3D.syncObjects(shards, enemies);
        if (questKills >= questKillGoal()) {
          unlockAchievement("city_guardian");
          finishQuest(true);
        }
        continue;
      }
      enemyHitCount += 1;
      const characterStats = getCharacterStats();
      const armorLevel = playerProfile.upgrades?.armor || 1;
      const maxHealth = Math.min(120, characterStats.maxHealth + (armorLevel - 1) * 10);
      targetPlayer.health = Math.max(0, (targetPlayer.health || maxHealth) - difficulty.enemyDamage);
      targetPlayer.invulnerable = difficulty.invulnerabilityMs;
      addBurst(targetPlayer.x + 18, groundY - 30, "#ff9a7d", 7);
      updateHud();
      playGameTone(220, 0.2, "triangle", 0.045);
      showToast(`Enemy hit ${enemyHitCount} / 5 · ${5 - enemyHitCount} hits left`);
      if (enemyHitCount >= 5) { finishQuest(false); break; }
    }
  }
  if (onlineRole !== "guest") for (const shard of shards) {
    const collector = twoPlayersEnabled() && Math.hypot(playerTwo.x + playerTwo.width / 2 - shard.x, (playerTwo.z - shard.z) * 40) < Math.hypot(player.x + player.width / 2 - shard.x, (player.z - shard.z) * 40) ? playerTwo : player;
    if (shard.taken || Math.abs(collector.x + collector.width / 2 - shard.x) > 44 || Math.abs(collector.z - shard.z) > 1.35) continue;
    if (Math.abs(collector.y + collector.height / 2 - shard.y) < 96) {
      shard.taken = true;
      collectedShards += 1;
      addUltimateCharge(8);
      experience += 12;
      score += 100;
      playerProfile.credits = (playerProfile.credits || 0) + 5;
      awardLevels();
      addBurst(shard.x, shard.y, "#ff8cdb", 9);
      updateHud();
      unlockAchievement("first_shard");
      showToast("Sakura shard found · +12 XP");
      scene3D.syncObjects(shards, enemies);
    }
  }
  if (gameState === "FINAL_CHALLENGE_ACTIVE") updateFinalChallenge(step);
  cameraX = Math.max(0, player.x - 350);
  document.querySelector("#gameStatus").textContent = `EXPLORE · ${getLocationName()} · ${(player.x / 40000).toFixed(1)} KM`;
  nearbyLocation = scene3D.getNearbyLocation(player) || (twoPlayersEnabled() ? scene3D.getNearbyLocation(playerTwo) : null);
  nearbyEnergyPoint = gameState === "FINAL_CHALLENGE_ACTIVE"
    ? scene3D.getNearbyEnergyPoint(player, finalChallenge.points) || (twoPlayersEnabled() ? scene3D.getNearbyEnergyPoint(playerTwo, finalChallenge.points) : null)
    : null;
  if (nearbyEnergyPoint) activateNearbyEnergyPoint();
  document.querySelector("#locationName").textContent = getLocationName();
  document.querySelector("#questLocation").textContent = getLocationName();
  updateInteractionPrompt();
  scene3D.render({ time, delta: step, cameraX, cameraOrbit, cameraPitch, cameraView, weatherMode, player, playerTwo, gameMode, shards, enemies, challenge: finalChallenge, nearbyLocation });
  if (onlineRole === "host" && time - lastRoomSync > 100) { onlineSend(makeRoomSnapshot()); lastRoomSync = time; }
}

function frame(timestamp) {
  const delta = lastFrame ? timestamp - lastFrame : 16.67;
  lastFrame = timestamp;
  update(delta, timestamp);
  requestAnimationFrame(frame);
}


function startQuest() {
  if (ended) resetQuest();
  const startsFirstQuest = gameState === "CITY_EXPLORATION";
  if (startsFirstQuest) {
    mainQuests[0].state = "ACTIVE";
    questKills = 0;
    questElapsedMs = 0;
    questEnemiesSpawned = 0;
    questArrivalMs = 1400;
    questWaveCooldown = 0;
    enemies = [];
    scene3D.syncObjects(shards, enemies);
    updateHud();
    gameState = "QUEST_ACTIVE";
    window.miraiGameState = gameState;
    updateQuestHud();
    window.dispatchEvent(new CustomEvent("mirai:game-state-change", { detail: { gameState } }));
    showToast("QUEST STARTED", mainQuests[0].objective);
  }
  running = true;
  paused = false;
  updateTouchControlsVisibility();
  cameraViewButton.hidden = false;
  startGameMusic("game");
  pauseButton.hidden = false;
  gamePauseControl.hidden = false;
  startScreen.hidden = true;
  endScreen.hidden = true;
  playerTwo.x = player.x;
  playerTwo.z = player.z + 2;
  document.querySelector("#healthLabel").textContent = twoPlayersEnabled() ? "TEAM HP" : "HP";
  document.querySelector("#teamNames").hidden = !twoPlayersEnabled();
  document.querySelector("#teamNames").textContent = `${playerNames[0]} + ${playerNames[1]}`;
  document.querySelector("#gameStatus").textContent = "EXPLORE THE DISTRICT · FIND THE GATE";
}

function startAtQuestLevel(levelNumber) {
  const selectedIndex = Math.max(0, Math.min(mainQuests.length - 1, levelNumber - 1));
  selectedQuestLevel = selectedIndex + 1;
  activeChapter = selectedQuestLevel <= 3 ? 1 : selectedQuestLevel <= 5 ? 2 : 3;
  savePlayerProfile();
  updateChapterUi();
  resetQuest();
  mainQuests.forEach((quest, index) => {
    const completed = index < selectedIndex || selectedIndex === mainQuests.length - 1;
    quest.completed = completed;
    quest.state = completed ? "COMPLETED" : index === selectedIndex ? "ACTIVE" : "NOT_STARTED";
  });
  const isFinalLevel = selectedIndex === mainQuests.length - 1;
  gameState = isFinalLevel ? "FINAL_CHALLENGE_READY" : "QUEST_ACTIVE";
  window.miraiGameState = gameState;
  const selectedQuest = mainQuests[selectedIndex];
  const target = selectedQuest.targetLocation ? scene3D.getLocationById(selectedQuest.targetLocation) : null;
  if (target) {
    player.x = target.x * 40;
    player.z = target.z;
    if (selectedQuest.id === 5) {
      player.x = 40 * 40;
      player.z = 17.2;
    }
    if (selectedQuest.id === 6) {
      player.x = 15 * 40;
      player.z = 0;
    }
    // Level 7 starts in the open castle ward so the player is clear of the
    // castle and temple collision zones when the final challenge begins.
    if (selectedQuest.id === 7) {
      player.x = 19 * 40;
      player.z = -6;
    }
  }
  player.y = groundY - player.height;
  const encounterX = player.x + 240;
  questKills = 0;
  questWaveCooldown = 0;
  questElapsedMs = 0;
  questEnemiesSpawned = 0;
  questArrivalMs = 1400;
  enemies = [];
  enemyHitCount = 0;
  for (let index = 0; index < 4; index += 1) {
    shards.push({
      x: player.x + 120 + index * 170,
      z: player.z + (index % 2 ? 0.72 : -0.72),
      y: groundY - 62 - (index % 2) * 30,
      taken: false,
      phase: selectedIndex * 3 + index * 1.3
    });
  }
  scene3D.syncObjects(shards, enemies);
  updateHud();
  updateRestorationProgress(isFinalLevel ? mainQuests.length : selectedIndex);
  updateQuestHud();
  window.dispatchEvent(new CustomEvent("mirai:game-state-change", { detail: { gameState } }));
  startQuest();
  updateQuestHud();
  document.querySelectorAll("#levelButtons button").forEach((button) => {
    const selected = Number(button.dataset.level) === selectedQuestLevel;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  if (isFinalLevel) {
    locationModalOpen = false;
    locationModal.hidden = true;
    startVillainIntroduction();
    beginFinalChallenge();
  }
  showToast(`LEVEL ${selectedQuestLevel}`, selectedQuest.objective);
  updateLevelButtonsUi();
  return true;
}

document.querySelectorAll("#levelButtons button").forEach((button) => {
  button.addEventListener("click", () => startAtQuestLevel(Number(button.dataset.level)));
});

document.querySelectorAll(".compact-level-strip button").forEach((button) => {
  button.addEventListener("click", () => startAtQuestLevel(Number(button.dataset.level)));
});

document.querySelectorAll("#chapterButtons button").forEach((button) => {
  button.addEventListener("click", () => selectChapter(Number(button.dataset.chapter)));
});

document.querySelectorAll(".mode-choice").forEach((button) => button.addEventListener("click", () => {
  gameMode = button.dataset.mode;
  document.querySelectorAll(".mode-choice").forEach((choice) => {
    const selected = choice === button;
    choice.classList.toggle("selected", selected);
    choice.setAttribute("aria-pressed", String(selected));
  });
}));

document.querySelectorAll(".mode-choice").forEach((button) => button.addEventListener("click", () => {
  document.querySelector("#onlineRoomPanel").hidden = button.dataset.mode !== "online";
  startButton.hidden = button.dataset.mode === "online";
  document.querySelector("#teamNames").hidden = button.dataset.mode === "single";
  document.querySelector(".hero-card .rail-heading b").textContent = button.dataset.mode === "single" ? "01 / 01" : "02 / 02";
  document.querySelector(".portrait-label").textContent = button.dataset.mode === "online" ? "ONLINE CO-OP · 2 PLAYERS" : "FIELD AGENT · 01";
  document.querySelector(".start-hint").textContent = button.dataset.mode === "online" ? "ENTER YOUR NAME · CREATE A ROOM OR JOIN A FRIEND" : "W/A/S/D MOVE · SHIFT RUN · SPACE JUMP · X ATTACK · R SPECIAL";
  if (button.dataset.mode === "online") document.querySelector("#teamNames").textContent = "ONLINE CO-OP · WAITING FOR PLAYERS";
  if (!running) resetQuest();
}));

function setRoomStatus(message) { document.querySelector("#onlineRoomStatus").textContent = message; }
function onlineSend(message) {
  if (!onlineConnection?.open) return false;
  onlineConnection.send(message);
  return true;
}

function updateLobbyButtons() {
  const readyButton = document.querySelector("#readyRoomButton");
  const startButton = document.querySelector("#startRoomButton");
  const leaveButton = document.querySelector("#leaveRoomButton");
  leaveButton.hidden = !onlineConnected && !onlinePeer;
  readyButton.hidden = !onlineConnected;
  startButton.hidden = !(onlineRole === "host" && onlineConnected);
  if (onlineRole === "host") {
    readyButton.textContent = hostPlayerReady ? "HOST READY ✓" : "HOST READY";
    startButton.disabled = !guestPlayerReady;
  } else {
    readyButton.textContent = guestPlayerReady ? "READY ✓" : "READY";
  }
  document.querySelector("#teamNames").textContent = onlineConnected
    ? `${playerNames[0]} + ${playerNames[1]} · ${onlineLatency ? `${onlineLatency}ms` : "connecting"}`
    : "ONLINE CO-OP · WAITING FOR PLAYERS";
}

function makeRoomSnapshot() {
  return { type: "state", seq: Math.floor(performance.now()), player: { x: player.x, z: player.z, y: player.y, heading: player.heading, health: player.health, invulnerable: player.invulnerable }, playerTwo: { x: playerTwo.x, z: playerTwo.z, y: playerTwo.y, heading: playerTwo.heading, health: playerTwo.health, invulnerable: playerTwo.invulnerable }, enemies, shards, score, experience, level, collectedShards, defeatedEnemies, enemyHitCount, ultimateCharge, questKills, questElapsedMs, questEnemiesSpawned, questArrivalMs, questWaveCooldown, gameState, quests: mainQuests.map(({ completed, state }) => ({ completed, state })), challenge: { villainState: finalChallenge.villainState, villainHealth: finalChallenge.villainHealth, playerEnergy: finalChallenge.playerEnergy, points: finalChallenge.points.map((point) => ({ ...point })) }, names: playerNames };
}

function applyRoomSnapshot(snapshot) {
  if (onlineRole !== "guest" || !snapshot || snapshot.type !== "state") return;
  const seq = clampInteger(snapshot.seq, 0, 2147483647, -1);
  if (seq >= 0 && seq < lastRoomSnapshotSeq) return;
  if (seq >= 0) lastRoomSnapshotSeq = seq;
  Object.assign(player, snapshot.player);
  Object.assign(playerTwo, snapshot.playerTwo);
  enemies = snapshot.enemies;
  shards = snapshot.shards;
  score = snapshot.score; experience = snapshot.experience; level = snapshot.level;
  collectedShards = snapshot.collectedShards; defeatedEnemies = snapshot.defeatedEnemies;
  ultimateCharge = clampInteger(snapshot.ultimateCharge, 0, 100, ultimateCharge);
  enemyHitCount = clampInteger(snapshot.enemyHitCount, 0, 5, enemyHitCount);
  questKills = clampInteger(snapshot.questKills, 0, 1000, questKills);
  questElapsedMs = clampInteger(snapshot.questElapsedMs, 0, 3600000, questElapsedMs);
  questEnemiesSpawned = clampInteger(snapshot.questEnemiesSpawned, 0, 1000, questEnemiesSpawned);
  questArrivalMs = clampInteger(snapshot.questArrivalMs, 0, 120000, questArrivalMs);
  questWaveCooldown = clampInteger(snapshot.questWaveCooldown, 0, 120000, questWaveCooldown);
  gameState = snapshot.gameState; window.miraiGameState = gameState;
  snapshot.quests?.forEach((quest, index) => { if (mainQuests[index]) { mainQuests[index].completed = quest.completed; mainQuests[index].state = quest.state; } });
  finalChallenge.villainState = snapshot.challenge.villainState;
  finalChallenge.villainHealth = snapshot.challenge.villainHealth;
  finalChallenge.playerEnergy = snapshot.challenge.playerEnergy;
  finalChallenge.points = snapshot.challenge.points;
  playerNames = snapshot.names || playerNames;
  document.querySelector("#teamNames").textContent = `${playerNames[0]} + ${playerNames[1]}`;
  updateHud(); scene3D.syncObjects(shards, enemies);
}

function cleanupOnlineConnection(connection, reason = "Connection ended.") {
  if (connection && connection !== onlineConnection) return;
  onlineConnected = false;
  guestPlayerReady = false;
  hostPlayerReady = false;
  onlineConnection = null;
  onlineLatency = 0;
  setRoomStatus(reason);
  updateLobbyButtons();
}

function attachOnlineConnection(connection, role) {
  if (role === "host" && onlineConnection?.open) { connection.close(); return; }
  onlineConnection = connection; onlineRole = role;
  connection.on("open", () => {
    onlineConnected = true;
    if (role === "guest") {
      playerNames[1] = document.querySelector("#playerNameInput").value.trim();
      onlineSend({ type: "hello", name: playerNames[1] });
      setRoomStatus("Connected. Choose READY, then wait for the host.");
    } else {
      setRoomStatus("Friend connected. Waiting for both players to ready.");
    }
    updateLobbyButtons();
  });
  connection.on("data", (message) => {
    if (!message || typeof message !== "object") return;
    if (message.type === "pong") {
      onlineLatency = Math.max(0, Math.round(performance.now() - Number(message.sentAt)));
      updateLobbyButtons();
    } else if (message.type === "ping") {
      onlineSend({ type: "pong", sentAt: message.sentAt });
    } else if (role === "host" && message.type === "hello") {
      playerNames[1] = String(message.name || "Player 2").slice(0, 16); playerNames[0] = document.querySelector("#playerNameInput").value.trim() || "Player 1";
      document.querySelector("#teamNames").textContent = `${playerNames[0]} + ${playerNames[1]}`;
      onlineSend({ type: "lobby", names: playerNames });
      updateLobbyButtons();
    } else if (role === "host" && message.type === "ready") {
      guestPlayerReady = Boolean(message.ready);
      setRoomStatus(guestPlayerReady ? "Friend is ready." : "Friend is not ready.");
      onlineSend({ type: "lobby", names: playerNames, guestReady: guestPlayerReady, hostReady: hostPlayerReady });
      updateLobbyButtons();
    } else if (role === "host" && message.type === "input") {
      Object.keys(inputTwo).forEach((key) => { inputTwo[key] = Boolean(message.input?.[key]); });
      inputTwoCameraOrbit = Number(message.cameraOrbit) || 0;
    } else if (role === "host" && message.type === "action") {
      if (message.action === "jump") jump(playerTwo); if (message.action === "attack") attack(playerTwo);
      if (message.action === "dash") dash(playerTwo); if (message.action === "parry") parry(playerTwo);
      if (message.action === "ultimate") activateUltimate(playerTwo);
      if (message.action === "interact") interactWithNearbyLocation();
      if (message.action === "pause-request") setPaused(Boolean(message.paused));
    } else if (role === "guest" && message.type === "start") {
      playerNames = message.names || playerNames; document.querySelector("#teamNames").textContent = `${playerNames[0]} + ${playerNames[1]}`; startQuest(); setRoomStatus("Online co-op connected.");
    } else if (role === "guest" && message.type === "lobby") {
      playerNames = message.names || playerNames;
      guestPlayerReady = Boolean(message.guestReady);
      hostPlayerReady = Boolean(message.hostReady);
      setRoomStatus(hostPlayerReady && guestPlayerReady ? "Both players ready." : "Waiting for both players to ready.");
      updateLobbyButtons();
    } else if (role === "guest" && message.type === "pause") {
      setPaused(Boolean(message.paused), false);
    } else if (role === "guest" && message.type === "finish") {
      finishQuest(Boolean(message.won));
    } else if (role === "guest" && message.type === "state") applyRoomSnapshot(message);
    else if (message.type === "leave") {
      cleanupOnlineConnection(connection, "The other player left the room.");
      connection.close();
    }
  });
  connection.on("close", () => cleanupOnlineConnection(connection, "Friend disconnected. Rejoin or create another room."));
  connection.on("error", () => {
    cleanupOnlineConnection(connection, "Connection error. Check the room code and network.");
    try { connection.close(); } catch { /* PeerJS may already have closed the connection. */ }
  });
}

async function loadPeerClient() { const { Peer } = await import("https://esm.sh/peerjs@1.5.5"); return Peer; }

async function createOnlineRoom() {
  const name = document.querySelector("#playerNameInput").value.trim();
  if (!name) { setRoomStatus("Enter your name first."); return; }
  playerNames = [name.slice(0, 16), "Player 2"]; onlineRole = "host"; roomCode = String(Math.floor(100000 + Math.random() * 900000)); setRoomStatus("Connecting to the online room service...");
  try {
    const Peer = await loadPeerClient(); onlinePeer?.destroy(); onlinePeer = new Peer(`mirai-${roomCode}`);
    onlinePeer.on("open", () => { setRoomStatus(`Room ready. Share code ${roomCode} with your friend.`); const copy = document.querySelector("#copyRoomCodeButton"); copy.hidden = false; copy.textContent = `COPY ROOM CODE · ${roomCode}`; });
    onlinePeer.on("connection", (connection) => attachOnlineConnection(connection, "host"));
    onlinePeer.on("error", (error) => setRoomStatus(error.type === "unavailable-id" ? "Room code collision. Create the room again." : `Online room error: ${error.type || "network"}.`));
  } catch { setRoomStatus("Could not load online connection. Use an internet-connected HTTPS game page and try again."); }
}

async function joinOnlineRoom() {
  const name = document.querySelector("#playerNameInput").value.trim(); const code = document.querySelector("#roomCodeInput").value.replace(/\D/g, "").slice(0, 6);
  if (!name) { setRoomStatus("Enter your name first."); return; } if (code.length !== 6) { setRoomStatus("Enter your friend's 6-digit room code."); return; }
  playerNames = ["Player 1", name.slice(0, 16)]; setRoomStatus("Joining the room...");
  try {
    const Peer = await loadPeerClient(); onlinePeer?.destroy(); onlinePeer = new Peer();
    onlinePeer.on("open", () => attachOnlineConnection(onlinePeer.connect(`mirai-${code}`, { reliable: true }), "guest"));
    onlinePeer.on("error", (error) => setRoomStatus(error.type === "peer-unavailable" ? "Room not found. Check the code and try again." : `Online room error: ${error.type || "network"}.`));
  } catch { setRoomStatus("Could not load online connection. Use an internet-connected HTTPS game page and try again."); }
}

function leaveOnlineRoom() {
  onlineSend({ type: "leave" });
  onlineConnection?.close();
  onlinePeer?.destroy();
  onlineConnection = null;
  onlinePeer = null;
  onlineConnected = false;
  onlineRole = null;
  hostPlayerReady = false;
  guestPlayerReady = false;
  document.querySelector("#leaveRoomButton").hidden = true;
  document.querySelector("#readyRoomButton").hidden = true;
  document.querySelector("#startRoomButton").hidden = true;
  setRoomStatus("Room closed. Create or join again.");
  if (running) resetQuest();
  updateLobbyButtons();
}

function sendRoomInput() { if (gameMode === "online" && onlineRole === "guest") onlineSend({ type: "input", input: inputTwo, cameraOrbit }); }
document.querySelector("#createRoomButton").addEventListener("click", createOnlineRoom);
document.querySelector("#joinRoomButton").addEventListener("click", joinOnlineRoom);
document.querySelector("#copyRoomCodeButton").addEventListener("click", async () => { try { await navigator.clipboard.writeText(roomCode); setRoomStatus(`Room code ${roomCode} copied.`); } catch { setRoomStatus(`Share this room code: ${roomCode}`); } });
document.querySelector("#leaveRoomButton").addEventListener("click", leaveOnlineRoom);
document.querySelector("#readyRoomButton").addEventListener("click", () => {
  if (!onlineConnected) return;
  if (onlineRole === "host") {
    hostPlayerReady = !hostPlayerReady;
  } else {
    guestPlayerReady = !guestPlayerReady;
    onlineSend({ type: "ready", ready: guestPlayerReady });
  }
  onlineSend({ type: "lobby", names: playerNames, guestReady: guestPlayerReady, hostReady: hostPlayerReady });
  setRoomStatus(hostPlayerReady && guestPlayerReady ? "Both players ready." : "Waiting for both players to ready.");
  updateLobbyButtons();
});
document.querySelector("#startRoomButton").addEventListener("click", () => {
  if (onlineRole !== "host" || !onlineConnected || !hostPlayerReady || !guestPlayerReady) {
    setRoomStatus("Both players must choose READY.");
    return;
  }
  startQuest();
  onlineSend({ type: "start", names: playerNames });
  setRoomStatus("Co-op match started.");
});

startButton.addEventListener("click", startQuest);
playAgainButton.addEventListener("click", () => {
  const nextLevel = victoryCelebration ? Math.min(mainQuests.length, selectedQuestLevel + 1) : selectedQuestLevel;
  startAtQuestLevel(nextLevel);
});
document.querySelector("#restartButton").addEventListener("click", () => {
  startAtQuestLevel(selectedQuestLevel);
  showToast("Quest restarted", `Level ${selectedQuestLevel}`);
});
document.querySelector("#mapButton").addEventListener("click", () => {
  showToast("Sakura Gate is at the far end of the district.");
});
interactionPrompt.addEventListener("click", interactWithNearbyLocation);
touchInteract.addEventListener("click", interactWithNearbyLocation);
pauseButton.addEventListener("click", () => setPaused(!paused));
gamePauseControl.addEventListener("click", () => setPaused(!paused));
document.querySelector("#resumeButton").addEventListener("click", () => setPaused(false));
document.querySelector("#continueButton").addEventListener("click", () => setPaused(false));
document.querySelector("#questsButton").addEventListener("click", updatePauseMenuQuestView);
document.querySelector("#closeLocation").addEventListener("click", closeLocationPanel);
document.querySelector("#locationScrim").addEventListener("click", closeLocationPanel);
document.querySelector("#challengeStartButton").addEventListener("click", beginFinalChallenge);
document.querySelector("#profileButton").addEventListener("click", openProfileModal);
document.querySelector("#closeProfile").addEventListener("click", closeProfileModal);
document.querySelector("#profileScrim").addEventListener("click", closeProfileModal);
document.querySelector("#continueSaveButton").addEventListener("click", () => {
  closeProfileModal();
  if (!restoreRunProgress()) startAtQuestLevel(playerProfile.unlockedLevel);
});
document.querySelector("#resetSaveButton").addEventListener("click", () => {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    showToast("Storage unavailable", "Progress was reset for this session.");
  }
  clearRunProgress();
  playerProfile = {
    ...defaultProfile,
    achievements: [...defaultProfile.achievements],
    upgrades: { ...defaultProfile.upgrades }
  };
  experience = 0;
  level = 1;
  score = 0;
  selectedQuestLevel = 1;
  guardianAccent = "cyan";
  activeCharacter = "ren";
  activeChapter = 1;
  chapterUnlocked = 1;
  selectedQuestLevel = 1;
  updateLevelButtonsUi();
  updateChapterUi();
  document.body.dataset.accent = "cyan";
  document.querySelectorAll(".accent-choice").forEach((choice) => {
    const selected = choice.dataset.accent === "cyan";
    choice.classList.toggle("selected", selected);
    choice.setAttribute("aria-pressed", String(selected));
  });
  resetQuest();
  savePlayerProfile();
  showToast("Saved progress reset");
});
document.querySelectorAll(".accent-choice").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".accent-choice").forEach((choice) => {
      choice.classList.toggle("selected", choice === button);
      choice.setAttribute("aria-pressed", choice === button ? "true" : "false");
    });
    guardianAccent = button.dataset.accent;
    document.body.dataset.accent = guardianAccent;
    savePlayerProfile();
  });
});

document.querySelectorAll("[data-character]").forEach((button) => {
  button.addEventListener("click", () => {
    activeCharacter = button.dataset.character;
    playerProfile.character = activeCharacter;
    savePlayerProfile();
    updateProfileModal();
    showToast(`${activeCharacter.toUpperCase()} SELECTED`);
  });
});

document.querySelectorAll("[data-upgrade]").forEach((button) => {
  button.addEventListener("click", () => {
    const upgrade = button.dataset.upgrade;
    playerProfile.upgrades ||= { ...defaultProfile.upgrades };
    const currentLevel = playerProfile.upgrades[upgrade] || 1;
    if (currentLevel >= 5) return;
    const baseCost = Number(button.dataset.cost);
    const cost = Math.round(baseCost * (1 + (currentLevel - 1) * 0.75));
    if ((playerProfile.credits || 0) < cost) {
      showToast("NOT ENOUGH CITY CREDITS");
      return;
    }
    playerProfile.credits -= cost;
    playerProfile.upgrades[upgrade] = currentLevel + 1;
    savePlayerProfile();
    updateProfileModal();
    showToast(`${upgrade.toUpperCase()} upgraded`, `Now level ${currentLevel + 1}`);
  });
});
document.querySelectorAll(".mode-choice").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".mode-choice").forEach((choice) => choice.classList.toggle("selected", choice === button));
  });
});
window.addEventListener("mirai:location-interact", handleMainQuestInteraction);
window.addEventListener("resize", updateInteractionPrompt);

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const movementKeys = { w: "forward", s: "backward", a: "left", d: "right", shift: "run" };
  if (key === "escape" && paused) {
    event.preventDefault();
    setPaused(false);
    return;
  }
  if (key === "escape" && locationModalOpen) {
    event.preventDefault();
    closeLocationPanel();
    return;
  }
  if (key === "escape" && running && !ended) {
    event.preventDefault();
    setPaused(true);
    return;
  }
  if (paused) {
    if (key === "tab") {
      const buttons = [...pauseOverlay.querySelectorAll("button:not([hidden])")].filter((button) => !button.disabled);
      const activeIndex = buttons.indexOf(document.activeElement);
      if (event.shiftKey && activeIndex <= 0) {
        event.preventDefault();
        buttons.at(-1)?.focus();
      } else if (!event.shiftKey && activeIndex === buttons.length - 1) {
        event.preventDefault();
        buttons[0]?.focus();
      }
    }
    return;
  }
  if (key === "v" && !event.repeat) {
    setCameraView(cameraView === "TPP" ? "FPP" : "TPP");
    return;
  }
  if (key === "p" && running && !ended && !event.repeat) {
    event.preventDefault();
    setPaused(true);
    return;
  }
  if (key === "e" && !event.repeat) {
    event.preventDefault();
    interactWithNearbyLocation();
  }
  if (movementKeys[key] || (gameMode === "single" && key.startsWith("arrow")) || key === " ") event.preventDefault();
  if (movementKeys[key]) {
    if (gameMode === "online" && onlineRole === "guest") inputTwo[movementKeys[key]] = true;
    else input[movementKeys[key]] = true;
  }
  if (gameMode === "single" && key.startsWith("arrow")) input[{ arrowup: "forward", arrowdown: "backward", arrowleft: "left", arrowright: "right" }[key]] = true;
  if (key === " " && !event.repeat) jump(gameMode === "online" && onlineRole === "guest" ? playerTwo : player);
  if ((key === "x" || key === "j") && !event.repeat) {
    const attacker = gameMode === "online" && onlineRole === "guest" ? playerTwo : player;
    attack(attacker);
    if (attacker === playerTwo) onlineSend({ type: "action", action: "attack" });
  }
  if (key === "c" && !event.repeat) {
    const attacker = gameMode === "online" && onlineRole === "guest" ? playerTwo : player;
    dash(attacker);
  }
  if (key === "q" && !event.repeat) {
    const attacker = gameMode === "online" && onlineRole === "guest" ? playerTwo : player;
    parry(attacker);
  }
  if (key === "r" && running && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    activateUltimate(gameMode === "online" && onlineRole === "guest" ? playerTwo : player);
  }
  if (gameMode === "online" && onlineRole === "guest" && key === " " && !event.repeat) onlineSend({ type: "action", action: "jump" });
  sendRoomInput();
  if ((key === "enter" || key === " ") && !running && !ended && gameMode !== "online") startQuest();
});
window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  const movementKeys = { w: "forward", s: "backward", a: "left", d: "right", shift: "run" };
  if (movementKeys[key]) {
    if (gameMode === "online" && onlineRole === "guest") inputTwo[movementKeys[key]] = false;
    else input[movementKeys[key]] = false;
  }
  if (gameMode === "single" && key.startsWith("arrow")) input[{ arrowup: "forward", arrowdown: "backward", arrowleft: "left", arrowright: "right" }[key]] = false;
  sendRoomInput();
});
window.addEventListener("blur", () => {
  Object.keys(input).forEach((key) => { input[key] = false; });
  Object.keys(inputTwo).forEach((key) => { inputTwo[key] = false; });
  sendRoomInput();
  if (running && !ended && !paused && !locationModalOpen) setPaused(true);
});

canvas.addEventListener("contextmenu", (event) => event.preventDefault());
canvas.addEventListener("pointerdown", (event) => {
  if (!running || ended || event.pointerType !== "touch") return;
  cameraDragPointer = event.pointerId;
  lastCameraPointerX = event.clientX;
  lastCameraPointerY = event.clientY;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove", (event) => {
  if (!running || paused || ended) return;
  if (event.pointerType === "mouse") {
    const bounds = canvas.getBoundingClientRect();
    const horizontalPosition = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const verticalPosition = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    cameraOrbit = (horizontalPosition - 0.5) * Math.PI * 2;
    cameraPitch = (0.5 - verticalPosition) * 0.8;
    return;
  }
  if (event.pointerId !== cameraDragPointer) return;
  cameraOrbit -= (event.clientX - lastCameraPointerX) * 0.006;
  cameraPitch = Math.max(-0.4, Math.min(0.4, cameraPitch - (event.clientY - lastCameraPointerY) * 0.004));
  lastCameraPointerX = event.clientX;
  lastCameraPointerY = event.clientY;
});
const releaseCameraDrag = (event) => {
  if (event.pointerId === cameraDragPointer) cameraDragPointer = null;
};
canvas.addEventListener("pointerup", releaseCameraDrag);
canvas.addEventListener("pointercancel", releaseCameraDrag);
canvas.addEventListener("lostpointercapture", releaseCameraDrag);

document.querySelectorAll("[data-control]").forEach((button) => {
  const control = button.dataset.control;
  const activeInput = () => gameMode === "online" && onlineRole === "guest" ? inputTwo : input;
  const activePlayer = () => gameMode === "online" && onlineRole === "guest" ? playerTwo : player;
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (!running || ended || paused || locationModalOpen) return;
    button.setPointerCapture(event.pointerId);
    if (control in activeInput()) activeInput()[control] = true;
    if (control === "jump") { jump(activePlayer()); if (activePlayer() === playerTwo) onlineSend({ type: "action", action: "jump" }); }
    if (control === "attack") { attack(activePlayer()); if (activePlayer() === playerTwo) onlineSend({ type: "action", action: "attack" }); }
    if (control === "dash") { dash(activePlayer()); if (activePlayer() === playerTwo) onlineSend({ type: "action", action: "dash" }); }
    if (control === "parry") { parry(activePlayer()); if (activePlayer() === playerTwo) onlineSend({ type: "action", action: "parry" }); }
    sendRoomInput();
  });
  const release = () => {
    if (control in activeInput()) activeInput()[control] = false;
    sendRoomInput();
  };
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

window.addEventListener("beforeunload", () => {
  saveRunProgress();
  onlineSend({ type: "leave" });
  try { onlineConnection?.close(); } catch { /* Connection may already be closing. */ }
  onlinePeer?.destroy();
  scene3D.dispose();
});
window.addEventListener("pagehide", () => {
  saveRunProgress();
  onlineSend({ type: "leave" });
  try { onlineConnection?.close(); } catch { /* Connection may already be closing. */ }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    saveRunProgress();
    Object.keys(input).forEach((key) => { input[key] = false; });
    Object.keys(inputTwo).forEach((key) => { inputTwo[key] = false; });
    sendRoomInput();
    if (running && !ended && !paused && !locationModalOpen) setPaused(true);
  }
});
setInterval(saveRunProgress, 5000);
setInterval(() => {
  if (onlineConnected) onlineSend({ type: "ping", sentAt: performance.now() });
}, 2000);

let installPromptEvent = null;
const installButton = document.querySelector("#installButton");

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPromptEvent = event;
  if (installButton) installButton.hidden = false;
});

installButton?.addEventListener("click", async () => {
  if (!installPromptEvent) {
    showToast("Use your browser menu", "Choose Add to Home Screen or Install app.");
    return;
  }
  installPromptEvent.prompt();
  await installPromptEvent.userChoice.catch(() => {});
  installPromptEvent = null;
  installButton.hidden = true;
});

const isStandalone = window.matchMedia("(display-mode: standalone)").matches
  || window.navigator.standalone === true;
const isAppleMobile = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
if (installButton && !isStandalone && isAppleMobile) {
  installButton.hidden = false;
  installButton.textContent = "ADD MIRAI QUEST TO HOME SCREEN";
}

window.addEventListener("appinstalled", () => {
  installPromptEvent = null;
  installButton.hidden = true;
  showToast("MIRAI QUEST INSTALLED");
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      showToast("Offline mode unavailable");
    });
  });
}

resetQuest();
updateChapterUi();
requestAnimationFrame(frame);
