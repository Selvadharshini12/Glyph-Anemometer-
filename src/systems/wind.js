import { CONFIG } from "../config.js";

export class WindSystem {
  constructor(maxSpeed = 150) {
    this.maxSpeed = maxSpeed;
    this.vx = 40;
    this.vy = 0;
    this.targetVx = 40;
    this.targetVy = 0;
    this.timer = 0;

    this.particles = Array.from({ length: CONFIG.PARTICLE_COUNT }, () => ({
      x: Math.random() * CONFIG.CANVAS_WIDTH,
      y: Math.random() * CONFIG.CANVAS_HEIGHT,
      len: 10 + Math.random() * 18,
      alpha: 0.15 + Math.random() * 0.35,
    }));
  }

  setMaxSpeed(maxSpeed) {
    this.maxSpeed = maxSpeed;
  }

  update(dt) {
    this.timer += dt;
    if (this.timer >= CONFIG.WIND_CHANGE_INTERVAL) {
      this.timer = 0;
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * (this.maxSpeed - 35);
      this.targetVx = Math.cos(angle) * speed;
      this.targetVy = Math.sin(angle) * speed;
    }

    const lerp = Math.min(1, dt * 1.2);
    this.vx += (this.targetVx - this.vx) * lerp;
    this.vy += (this.targetVy - this.vy) * lerp;

    for (const p of this.particles) {
      p.x += this.vx * dt * 1.8;
      p.y += this.vy * dt * 1.8;

      if (p.x < 0) p.x += CONFIG.CANVAS_WIDTH;
      if (p.x > CONFIG.CANVAS_WIDTH) p.x -= CONFIG.CANVAS_WIDTH;
      if (p.y < 0) p.y += CONFIG.CANVAS_HEIGHT;
      if (p.y > CONFIG.CANVAS_HEIGHT) p.y -= CONFIG.CANVAS_HEIGHT;
    }
  }

  draw(ctx) {
    const angle = Math.atan2(this.vy, this.vx);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    ctx.save();
    ctx.lineWidth = 1.5;
    for (const p of this.particles) {
      ctx.strokeStyle = `rgba(148, 163, 184, ${p.alpha})`;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - cos * p.len, p.y - sin * p.len);
      ctx.stroke();
    }
    ctx.restore();
  }

  getSpeedKnots() {
    return Math.round(Math.hypot(this.vx, this.vy) * 0.4);
  }
}
