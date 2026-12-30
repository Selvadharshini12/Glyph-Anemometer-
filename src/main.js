import { CONFIG, LEVELS } from "./config.js";
import { DesertEnvironment } from "./systems/environment.js";
import { InputHandler } from "./systems/input.js";
import { WindSystem } from "./systems/wind.js";
import { Player } from "./entities/player.js";
import { Glyph } from "./entities/glyph.js";
import { HUD } from "./ui/hud.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
canvas.width = CONFIG.CANVAS_WIDTH;
canvas.height = CONFIG.CANVAS_HEIGHT;

let currentLevel = LEVELS.gale;
const environment = new DesertEnvironment();
const input = new InputHandler(canvas);
const wind = new WindSystem(currentLevel.windMaxSpeed);
const player = new Player();

let glyphs = [];
let score = 0;
let glyphsCollected = 0;
let syncTimer = 0;
let lives = CONFIG.MAX_LIVES;
let spawnTimer = 0;
let running = false;
let lastTime = 0;

const LEVEL_ORDER = ["breeze", "gale", "tempest"];

const hud = new HUD({
  onStart: startGame,
  onSelectLevel: (levelId) => {
    if (LEVELS[levelId]) {
      currentLevel = LEVELS[levelId];
      wind.setMaxSpeed(currentLevel.windMaxSpeed);
    }
  },
  onNextLevel: () => {
    const idx = LEVEL_ORDER.indexOf(currentLevel.id);
    const nextId = LEVEL_ORDER[(idx + 1) % LEVEL_ORDER.length];
    currentLevel = LEVELS[nextId];
    startGame();
  },
});

function startGame() {
  score = 0;
  glyphsCollected = 0;
  syncTimer = 0;
  lives = CONFIG.MAX_LIVES;
  glyphs = [];
  spawnTimer = 0;
  player.reset();
  wind.setMaxSpeed(currentLevel.windMaxSpeed);
  environment.setLevel(currentLevel.id);
  running = true;
  hud.hideOverlay();
  hud.setStatus("active");
  hud.update(score, wind.getSpeedKnots(), lives, player.getRotorDegrees(), environment.getCrystalStability(), glyphsCollected, syncTimer, wind.isGusting);
}

function update(dt) {
  wind.update(dt);
  const equalizedBonus = environment.update(dt, wind, running ? player : null);
  if (!running) return;
  if (equalizedBonus) {
    score += 25;
  }

  player.update(dt, input.getAxis(), wind, input.getRotorInput(), input.mouse);

  spawnTimer += dt;
  const effectiveInterval = wind.isGusting ? currentLevel.spawnInterval * 0.72 : currentLevel.spawnInterval;
  if (spawnTimer >= effectiveInterval) {
    spawnTimer = 0;
    const hazardChance = wind.isGusting ? Math.min(0.65, currentLevel.hazardChance + 0.15) : currentLevel.hazardChance;
    const isHazard = Math.random() < hazardChance;
    glyphs.push(new Glyph(isHazard));
  }

  for (const g of glyphs) {
    g.update(dt, wind);
    const dist = Math.hypot(g.x - player.x, g.y - player.y);
    if (dist < g.radius + player.radius) {
      g.alive = false;
      if (g.isHazard) {
        lives -= 1;
        environment.damageCrystal(15);
        if (lives <= 0) {
          running = false;
          hud.showGameOver(score, "Integrity Lost");
        }
      } else {
        score += 10;
        glyphsCollected += 1;
      }
    }
  }

  // Check crystal shatter & Level 1 victory conditions
  const crystalStability = environment.getCrystalStability();
  if (crystalStability <= 0) {
    running = false;
    hud.showGameOver(score, "Crystal Shattered!");
  }

  if (environment.isNetworkEqualized() && crystalStability >= 70) {
    syncTimer = Math.min(3.0, syncTimer + dt);
  } else {
    syncTimer = Math.max(0, syncTimer - dt * 0.5);
  }

  if (running && glyphsCollected >= 5 && syncTimer >= 3.0) {
    running = false;
    hud.showVictory(score, currentLevel.name);
  }

  glyphs = glyphs.filter((g) => g.alive);
  hud.update(score, wind.getSpeedKnots(), lives, player.getRotorDegrees(), crystalStability, glyphsCollected, syncTimer, wind.isGusting);
}

function draw() {
  ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  environment.draw(ctx);
  wind.draw(ctx);
  for (const g of glyphs) {
    g.draw(ctx);
  }
  player.draw(ctx);
}

function loop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0);
  lastTime = timestamp;

  update(dt);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
