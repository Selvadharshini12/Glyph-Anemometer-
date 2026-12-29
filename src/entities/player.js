import { CONFIG } from "../config.js";

export class Player {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = CONFIG.CANVAS_WIDTH / 2;
    this.y = CONFIG.CANVAS_HEIGHT / 2;
    this.vx = 0;
    this.vy = 0;
    this.radius = CONFIG.PLAYER_RADIUS;
    this.spin = 0;
  }

  update(dt, inputAxis, wind) {
    this.vx += (inputAxis.x * CONFIG.PLAYER_ACCEL + wind.vx * 0.45) * dt;
    this.vy += (inputAxis.y * CONFIG.PLAYER_ACCEL + wind.vy * 0.45) * dt;

    const drag = Math.pow(CONFIG.PLAYER_DRAG, dt * 60);
    this.vx *= drag;
    this.vy *= drag;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    this.x = Math.max(this.radius, Math.min(CONFIG.CANVAS_WIDTH - this.radius, this.x));
    this.y = Math.max(this.radius, Math.min(CONFIG.CANVAS_HEIGHT - this.radius, this.y));

    const windSpeed = Math.hypot(wind.vx, wind.vy);
    this.spin += (2 + windSpeed * 0.06) * dt;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.spin);

    // Anemometer cups
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const cx = Math.cos(a) * this.radius;
      const cy = Math.sin(a) * this.radius;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Core hub
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
