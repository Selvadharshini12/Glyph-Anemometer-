import { CONFIG } from "../config.js";

const GLYPH_SYMBOLS = ["☉", "☍", "❖", "✦", "◈"];

export class Glyph {
  constructor(isHazard = false) {
    this.isHazard = isHazard;
    this.radius = isHazard ? 13 : 14;
    this.symbol = isHazard ? "✕" : GLYPH_SYMBOLS[Math.floor(Math.random() * GLYPH_SYMBOLS.length)];

    const edge = Math.floor(Math.random() * 4);
    if (edge === 0) {
      this.x = Math.random() * CONFIG.CANVAS_WIDTH;
      this.y = -this.radius;
    } else if (edge === 1) {
      this.x = CONFIG.CANVAS_WIDTH + this.radius;
      this.y = Math.random() * CONFIG.CANVAS_HEIGHT;
    } else if (edge === 2) {
      this.x = Math.random() * CONFIG.CANVAS_WIDTH;
      this.y = CONFIG.CANVAS_HEIGHT + this.radius;
    } else {
      this.x = -this.radius;
      this.y = Math.random() * CONFIG.CANVAS_HEIGHT;
    }

    const targetX = CONFIG.CANVAS_WIDTH * (0.25 + Math.random() * 0.5);
    const targetY = CONFIG.CANVAS_HEIGHT * (0.25 + Math.random() * 0.5);
    const angle = Math.atan2(targetY - this.y, targetX - this.x);
    const speed = isHazard ? 110 + Math.random() * 70 : 70 + Math.random() * 50;

    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.alive = true;
  }

  update(dt, wind) {
    this.x += (this.vx + wind.vx * 0.35) * dt;
    this.y += (this.vy + wind.vy * 0.35) * dt;

    const margin = 60;
    if (
      this.x < -margin ||
      this.x > CONFIG.CANVAS_WIDTH + margin ||
      this.y < -margin ||
      this.y > CONFIG.CANVAS_HEIGHT + margin
    ) {
      this.alive = false;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    ctx.fillStyle = this.isHazard ? "rgba(244, 63, 94, 0.22)" : "rgba(56, 189, 248, 0.2)";
    ctx.strokeStyle = this.isHazard ? "#fb7185" : "#38bdf8";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = this.isHazard ? "#fda4af" : "#e0f2fe";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.symbol, 0, 1);

    ctx.restore();
  }
}
