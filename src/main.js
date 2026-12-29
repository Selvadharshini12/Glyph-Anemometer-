import { CONFIG } from "./config.js";
import { InputHandler } from "./systems/input.js";
import { WindSystem } from "./systems/wind.js";
import { Player } from "./entities/player.js";
import { Glyph } from "./entities/glyph.js";
import { HUD } from "./ui/hud.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
canvas.width = CONFIG.CANVAS_WIDTH;
canvas.height = CONFIG.CANVAS_HEIGHT;

const input = new InputHandler();
const wind = new WindSystem();
const player = new Player();

let glyphs = [];
let score = 0;
let lives = CONFIG.MAX_LIVES;
let spawnTimer = 0;
let running = false;
let lastTime = 0;

const hud = new HUD(startGame);

function startGame() {
  score = 0;
  lives = CONFIG.MAX_LIVES;
  glyphs = [];
  spawnTimer = 0;
  player.reset();
  running = true;
  hud.hideOverlay();
  hud.update(score, wind.getSpeedKnots(), lives);
}

function update(dt) {
  wind.update(dt);
  if (!running) return;

  player.update(dt, input.getAxis(), wind);

  spawnTimer += dt;
  if (spawnTimer >= CONFIG.GLYPH_SPAWN_INTERVAL) {
    spawnTimer = 0;
    const isHazard = Math.random() < 0.3;
    glyphs.push(new Glyph(isHazard));
  }

  for (const g of glyphs) {
    g.update(dt, wind);
    const dist = Math.hypot(g.x - player.x, g.y - player.y);
    if (dist < g.radius + player.radius) {
      g.alive = false;
      if (g.isHazard) {
        lives -= 1;
        if (lives <= 0) {
          running = false;
          hud.showGameOver(score);
        }
      } else {
        score += 10;
      }
    }
  }

  glyphs = glyphs.filter((g) => g.alive);
  hud.update(score, wind.getSpeedKnots(), lives);
}

function draw() {
  ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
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
