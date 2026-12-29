import { CONFIG } from "../config.js";

export class DesertEnvironment {
  constructor() {
    this.levelId = "breeze";
    this.rotorAngle = 0;
    this.windKnots = 0;
    this.towers = [];
    this.equalizedCooldown = 0;
    this.crystal = {
      t: 0.5, // 0 = Tower A, 0.5 = center, 1 = Tower B
      vx: 0,
      stability: 100,
    };
    this.setLevel("breeze");
    this.dustMotes = Array.from({ length: 40 }, () => ({
      x: Math.random() * CONFIG.CANVAS_WIDTH,
      y: CONFIG.CANVAS_HEIGHT * 0.45 + Math.random() * (CONFIG.CANVAS_HEIGHT * 0.55),
      r: 1 + Math.random() * 2,
      alpha: 0.15 + Math.random() * 0.3,
      speed: 0.4 + Math.random() * 0.8,
    }));
  }

  setLevel(levelId) {
    this.levelId = levelId;
    this.crystal.t = 0.5;
    this.crystal.vx = 0;
    this.crystal.stability = 100;

    if (levelId === "breeze") {
      this.towers = [
        { id: "A", x: 195, baseY: CONFIG.CANVAS_HEIGHT * 0.72, height: 105, scale: 0.9, offset: -6 },
        { id: "B", x: 705, baseY: CONFIG.CANVAS_HEIGHT * 0.74, height: 98, scale: 0.85, offset: 6 },
      ];
    } else {
      // Advanced Level 2+ layout: 3 staggered towers
      this.towers = [
        { id: "A", x: 150, baseY: CONFIG.CANVAS_HEIGHT * 0.74, height: 100, scale: 0.88, offset: -8 },
        { id: "B", x: 450, baseY: CONFIG.CANVAS_HEIGHT * 0.67, height: 124, scale: 1.0, offset: 7 },
        { id: "C", x: 750, baseY: CONFIG.CANVAS_HEIGHT * 0.73, height: 104, scale: 0.9, offset: -5 },
      ];
    }
  }

  update(dt, wind, player = null) {
    const windSpeed = Math.hypot(wind.vx, wind.vy);
    this.windKnots = wind.getSpeedKnots ? wind.getSpeedKnots() : Math.round(windSpeed * 0.4);
    this.rotorAngle += (1.5 + windSpeed * 0.08) * dt;
    if (this.equalizedCooldown > 0) this.equalizedCooldown -= dt;

    // Slight natural drift + active wind erosion across all connected nodes
    const erosionFactor = wind.isGusting ? 1.8 : 1.0;
    for (let i = 0; i < this.towers.length; i++) {
      const phase = i % 2 === 0 ? 1 : -1;
      this.towers[i].offset += Math.sin(this.rotorAngle * (0.25 + i * 0.05)) * dt * 0.6 * phase * erosionFactor;
    }

    // Player equalizes tower readings when flying near any node, responding to rotor adjustments
    let equalizedNow = false;
    if (player) {
      const rotorFactor = 1 + Math.abs(Math.sin(player.spin)) * 0.8;
      for (let i = 0; i < this.towers.length; i++) {
        const t = this.towers[i];
        const nodeY = t.baseY - t.height * t.scale;
        const dist = Math.hypot(player.x - t.x, player.y - nodeY);
        if (dist < 85) {
          t.offset *= Math.max(0, 1 - dt * 3.5 * rotorFactor);
          if (i > 0) this.towers[i - 1].offset *= Math.max(0, 1 - dt * 1.5);
          if (i < this.towers.length - 1) this.towers[i + 1].offset *= Math.max(0, 1 - dt * 1.5);
          if (this.isNetworkEqualized() && this.equalizedCooldown <= 0) {
            this.equalizedCooldown = 3.0;
            equalizedNow = true;
          }
        }
      }
    }

    // Realistic tilting beam & crystal balancing physics
    const tiltDiff = this.towers[1].offset - this.towers[0].offset;
    const beamTilt = Math.max(-0.35, Math.min(0.35, tiltDiff * 0.025));
    const gravityAccel = Math.sin(beamTilt) * 1.4;
    const windPush = (wind.vx / 220) * 0.1;
    const restoringForce = -(this.crystal.t - 0.5) * 0.18;

    this.crystal.vx += (gravityAccel + windPush + restoringForce) * dt;
    this.crystal.vx *= Math.pow(0.93, dt * 60);
    this.crystal.t = Math.max(0.06, Math.min(0.94, this.crystal.t + this.crystal.vx * dt));

    const offCenter = Math.abs(this.crystal.t - 0.5) * 2;
    const tiltSeverity = Math.abs(beamTilt) / 0.35;
    if (this.isNetworkEqualized() && offCenter < 0.25) {
      this.crystal.stability = Math.min(100, this.crystal.stability + dt * 14);
    } else {
      const drain = (offCenter * 16 + tiltSeverity * 10 + 1.5) * dt;
      this.crystal.stability = Math.max(0, this.crystal.stability - drain);
    }

    for (const m of this.dustMotes) {
      m.x += wind.vx * dt * m.speed * 0.6;
      m.y += wind.vy * dt * m.speed * 0.2;

      if (m.x < 0) m.x += CONFIG.CANVAS_WIDTH;
      if (m.x > CONFIG.CANVAS_WIDTH) m.x -= CONFIG.CANVAS_WIDTH;
      if (m.y < CONFIG.CANVAS_HEIGHT * 0.4) m.y = CONFIG.CANVAS_HEIGHT;
      if (m.y > CONFIG.CANVAS_HEIGHT) m.y = CONFIG.CANVAS_HEIGHT * 0.4;
    }

    return equalizedNow;
  }

  getCrystalStability() {
    return Math.round(this.crystal.stability);
  }

  isNetworkEqualized() {
    const readings = this.towers.map((t) => Math.round(this.windKnots + t.offset));
    const minR = Math.min(...readings);
    const maxR = Math.max(...readings);
    return maxR - minR <= 2;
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

    if (this.levelId !== "breeze") {
      // Advanced Level 2+ jagged canyon spires
      this.#drawMonolith(ctx, 355, h * 0.63, 44, 195, "#4c201c", "#662b24");
      this.#drawMonolith(ctx, 640, h * 0.64, 48, 185, "#4c201c", "#662b24");
    }

    // 4. Rolling sand dunes (back, mid, front)
    this.#drawDuneLayer(ctx, h * 0.66, 28, 0.008, "#b56034", 0);
    this.#drawDuneLayer(ctx, h * 0.75, 34, 0.006, "#9c4d29", 1.8);
    this.#drawDuneLayer(ctx, h * 0.85, 24, 0.009, "#7d3b20", 3.4);

    // 4b. Connected two-node anemometer network & fragile crystal payload
    this.#drawNetworkLink(ctx);
    this.#drawCrystalPayload(ctx);
    for (const t of this.towers) {
      const reading = Math.max(0, Math.round(this.windKnots + t.offset));
      this.#drawTower(ctx, t.x, t.baseY, t.height, t.scale, t.id, reading);
    }

    // 5. Natural desert flora silhouettes
    this.#drawCactus(ctx, 145, h * 0.83, 0.9);
    this.#drawCactus(ctx, 640, h * 0.79, 0.7);
    this.#drawShrub(ctx, 360, h * 0.88, 1);
    this.#drawShrub(ctx, 815, h * 0.86, 0.85);

    // 6. Drifting desert dust motes
    ctx.save();
    // Realistic tilting beam & crystal balancing physics
    const tiltDiff = this.towers[1].offset - this.towers[0].offset;
    const beamTilt = Math.max(-0.35, Math.min(0.35, tiltDiff * 0.025));
    const gravityAccel = Math.sin(beamTilt) * 1.4;
    const windPush = (wind.vx / 220) * 0.1;
    const restoringForce = -(this.crystal.t - 0.5) * 0.18;

    this.crystal.vx += (gravityAccel + windPush + restoringForce) * dt;
    this.crystal.vx *= Math.pow(0.93, dt * 60);
    this.crystal.t = Math.max(0.06, Math.min(0.94, this.crystal.t + this.crystal.vx * dt));

    const offCenter = Math.abs(this.crystal.t - 0.5) * 2;
    const tiltSeverity = Math.abs(beamTilt) / 0.35;
    if (this.isNetworkEqualized() && offCenter < 0.25) {
      this.crystal.stability = Math.min(100, this.crystal.stability + dt * 14);
    } else {
      const drain = (offCenter * 16 + tiltSeverity * 10 + 1.5) * dt;
      this.crystal.stability = Math.max(0, this.crystal.stability - drain);
    }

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

  #getBeamEndpoints() {
    const [a, b] = this.towers;
    const ay = a.baseY - a.height * a.scale + 24 - a.offset * 1.6;
    const by = b.baseY - b.height * b.scale + 24 - b.offset * 1.6;
    return { ax: a.x, ay, bx: b.x, by };
  }

  #drawNetworkLink(ctx) {
    const equalized = this.isNetworkEqualized();
    ctx.save();
    for (let i = 0; i < this.towers.length - 1; i++) {
      const a = this.towers[i];
      const b = this.towers[i + 1];
      const ax = a.x;
      const ay = a.baseY - a.height * a.scale + 24 - a.offset * 1.6;
      const bx = b.x;
      const by = b.baseY - b.height * b.scale + 24 - b.offset * 1.6;

      ctx.strokeStyle = equalized ? "#38bdf8" : "#fbbf24";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();

      ctx.fillStyle = "#e2e8f0";
      for (const [px, py] of [[ax, ay], [bx, by]]) {
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  #drawCrystalPayload(ctx) {
    const { ax, ay, bx, by } = this.#getBeamEndpoints();
    const t = this.crystal.t;
    const x = ax + (bx - ax) * t;
    const y = ay + (by - ay) * t;

    const stab = this.crystal.stability;
    const color = stab > 60 ? "#38bdf8" : stab > 30 ? "#fbbf24" : "#fb7185";

    ctx.save();
    ctx.translate(x, y);

    // Stability ring
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * stab) / 100);
    ctx.stroke();

    // Fragile crystal diamond
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(7, 0);
    ctx.lineTo(0, 9);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  #drawTower(ctx, x, baseY, height, scale, id, reading) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);

    const topY = -height;
    const baseHalfW = 14;
    const topHalfW = 4;

    // Sandstone foundation pad
    ctx.fillStyle = "#4a2216";
    ctx.fillRect(-18, -4, 36, 6);

    // Lattice tower legs
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-baseHalfW, 0);
    ctx.lineTo(-topHalfW, topY);
    ctx.moveTo(baseHalfW, 0);
    ctx.lineTo(topHalfW, topY);
    ctx.stroke();

    // Cross-bracing
    ctx.strokeStyle = "rgba(203, 213, 225, 0.65)";
    ctx.lineWidth = 1.2;
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      const t1 = i / steps;
      const t2 = (i + 1) / steps;
      const y1 = -height * t1;
      const y2 = -height * t2;
      const w1 = baseHalfW + (topHalfW - baseHalfW) * t1;
      const w2 = baseHalfW + (topHalfW - baseHalfW) * t2;

      ctx.beginPath();
      ctx.moveTo(-w1, y1);
      ctx.lineTo(w2, y2);
      ctx.moveTo(w1, y1);
      ctx.lineTo(-w2, y2);
      ctx.stroke();
    }

    // Masthead & rotating cup rotor
    const rotorY = topY - 10;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, topY);
    ctx.lineTo(0, rotorY);
    ctx.stroke();

    ctx.save();
    ctx.translate(0, rotorY);
    ctx.rotate(this.rotorAngle);
    const armLen = 18;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      const cx = Math.cos(a) * armLen;
      const cy = Math.sin(a) * armLen;

      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      // Cup
      ctx.fillStyle = "#38bdf8";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, a + 0.3, a + Math.PI + 0.3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Clear wind speed indicator badge on tower
    const badgeY = topY + 24;
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-24, badgeY - 10, 48, 20, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${id}: ${reading} kt`, 0, badgeY);

    ctx.restore();
  }
}
