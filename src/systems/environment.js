import { CONFIG } from "../config.js";

export class DesertEnvironment {
  constructor() {
    this.dustMotes = Array.from({ length: 40 }, () => ({
      x: Math.random() * CONFIG.CANVAS_WIDTH,
      y: CONFIG.CANVAS_HEIGHT * 0.45 + Math.random() * (CONFIG.CANVAS_HEIGHT * 0.55),
      r: 1 + Math.random() * 2,
      alpha: 0.15 + Math.random() * 0.3,
      speed: 0.4 + Math.random() * 0.8,
    }));
  }

  update(dt, wind) {
    for (const m of this.dustMotes) {
      m.x += wind.vx * dt * m.speed * 0.6;
      m.y += wind.vy * dt * m.speed * 0.2;

      if (m.x < 0) m.x += CONFIG.CANVAS_WIDTH;
      if (m.x > CONFIG.CANVAS_WIDTH) m.x -= CONFIG.CANVAS_WIDTH;
      if (m.y < CONFIG.CANVAS_HEIGHT * 0.4) m.y = CONFIG.CANVAS_HEIGHT;
      if (m.y > CONFIG.CANVAS_HEIGHT) m.y = CONFIG.CANVAS_HEIGHT * 0.4;
    }
  }

  draw(ctx) {
    const w = CONFIG.CANVAS_WIDTH;
    const h = CONFIG.CANVAS_HEIGHT;

    // 1. Desert dusk sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    skyGrad.addColorStop(0, "#1a1423");
    skyGrad.addColorStop(0.45, "#4a2535");
    skyGrad.addColorStop(0.8, "#9e4736");
    skyGrad.addColorStop(1, "#d98245");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Low desert sun glow
    const sunX = w * 0.74;
    const sunY = h * 0.34;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 160);
    sunGlow.addColorStop(0, "rgba(255, 224, 150, 0.95)");
    sunGlow.addColorStop(0.25, "rgba(245, 158, 66, 0.45)");
    sunGlow.addColorStop(1, "rgba(245, 158, 66, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 160, 0, Math.PI * 2);
    ctx.fill();

    // 3. Distant sandstone mesas & monoliths
    this.#drawMonolith(ctx, 90, h * 0.62, 75, 150, "#6b312a", "#823d32");
    this.#drawMonolith(ctx, 240, h * 0.64, 52, 110, "#5c2924", "#74342b");
    this.#drawMonolith(ctx, 510, h * 0.61, 95, 175, "#642d27", "#7d3a30");
    this.#drawMonolith(ctx, 770, h * 0.63, 64, 135, "#592622", "#70312a");

    // 4. Rolling sand dunes (back, mid, front)
    this.#drawDuneLayer(ctx, h * 0.66, 28, 0.008, "#b56034", 0);
    this.#drawDuneLayer(ctx, h * 0.75, 34, 0.006, "#9c4d29", 1.8);
    this.#drawDuneLayer(ctx, h * 0.85, 24, 0.009, "#7d3b20", 3.4);

    // 5. Natural desert flora silhouettes
    this.#drawCactus(ctx, 145, h * 0.83, 0.9);
    this.#drawCactus(ctx, 640, h * 0.79, 0.7);
    this.#drawShrub(ctx, 360, h * 0.88, 1);
    this.#drawShrub(ctx, 815, h * 0.86, 0.85);

    // 6. Drifting desert dust motes
    ctx.save();
    for (const m of this.dustMotes) {
      ctx.fillStyle = `rgba(253, 224, 175, ${m.alpha})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  #drawMonolith(ctx, x, baseY, width, height, shadowColor, litColor) {
    const topY = baseY - height;
    const taper = width * 0.14;

    // Lit left/main face
    ctx.fillStyle = litColor;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.lineTo(x + taper, topY);
    ctx.lineTo(x + width - taper, topY + 6);
    ctx.lineTo(x + width, baseY);
    ctx.closePath();
    ctx.fill();

    // Shaded right ridge
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.moveTo(x + width * 0.58, baseY);
    ctx.lineTo(x + width * 0.62, topY + 4);
    ctx.lineTo(x + width - taper, topY + 6);
    ctx.lineTo(x + width, baseY);
    ctx.closePath();
    ctx.fill();
  }

  #drawDuneLayer(ctx, baseY, amp, freq, color, phase) {
    const w = CONFIG.CANVAS_WIDTH;
    const h = CONFIG.CANVAS_HEIGHT;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 20) {
      const y = baseY + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.5) * (amp * 0.4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  #drawCactus(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = "#421e14";
    ctx.lineCap = "round";
    ctx.lineWidth = 6;

    // Main trunk
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.stroke();

    // Left arm
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.quadraticCurveTo(-10, -16, -10, -26);
    ctx.stroke();

    // Right arm
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.quadraticCurveTo(9, -21, 9, -30);
    ctx.stroke();
    ctx.restore();
  }

  #drawShrub(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#4a2216";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * 5, -Math.abs(2 - Math.abs(i)) * 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
