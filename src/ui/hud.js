export class HUD {
  constructor({ onStart, onSelectLevel, onNextLevel }) {
    this.scoreEl = document.getElementById("score-value");
    this.windEl = document.getElementById("wind-value");
    this.windConditionEl = document.getElementById("wind-condition");
    this.rotorEl = document.getElementById("rotor-value");
    this.crystalEl = document.getElementById("crystal-value");
    this.crystalMeter = document.getElementById("crystal-meter");
    this.crystalTrack = this.crystalMeter.parentElement;
    this.livesEl = document.getElementById("lives-value");
    this.objectiveEl = document.getElementById("objective-value");
    this.glyphProgressValue = document.getElementById("glyph-progress-value");
    this.glyphProgressMeter = document.getElementById("glyph-progress-meter");
    this.syncProgressValue = document.getElementById("sync-progress-value");
    this.syncProgressMeter = document.getElementById("sync-progress-meter");
    this.glyphProgressTask = this.glyphProgressMeter.closest(".objective-task");
    this.syncProgressTask = this.syncProgressMeter.closest(".objective-task");
    this.progressTracks = Array.from(document.querySelectorAll(".hud-objectives .meter-track"));
    this.statusEl = document.getElementById("game-status");
    this.statusValue = document.getElementById("game-status-value");
    this.warningEl = document.getElementById("crystal-warning");
    this.status = "ready";

    this.overlay = document.getElementById("overlay");
    this.menuView = document.getElementById("menu-view");
    this.instructionsView = document.getElementById("instructions-view");
    this.gameoverView = document.getElementById("gameover-view");
    this.gameoverScore = document.getElementById("gameover-score");
    this.victoryView = document.getElementById("victory-view");
    this.victoryTitle = document.getElementById("victory-title");
    this.victoryScore = document.getElementById("victory-score");

    this.levelButtons = Array.from(document.querySelectorAll(".level-btn"));

    document.getElementById("start-btn").addEventListener("click", onStart);
    document.getElementById("retry-btn").addEventListener("click", onStart);
    document.getElementById("instructions-btn").addEventListener("click", () => {
      this.showView("instructions");
    });
    document.getElementById("back-to-menu-btn").addEventListener("click", () => {
      this.showView("menu");
    });
    document.getElementById("gameover-menu-btn").addEventListener("click", () => {
      this.showView("menu");
    });
    document.getElementById("victory-menu-btn").addEventListener("click", () => {
      this.showView("menu");
    });

    document.getElementById("next-level-btn").addEventListener("click", onNextLevel);

    for (const btn of this.levelButtons) {
      btn.addEventListener("click", () => {
        for (const b of this.levelButtons) b.classList.remove("active");
        btn.classList.add("active");
        onSelectLevel(btn.dataset.level);
      });
    }
  }

  update(score, windKnots, lives, rotorDeg = 0, crystalStability = 100, glyphsCollected = 0, syncTime = 0, isGusting = false) {
    this.scoreEl.textContent = String(score);
    this.windEl.textContent = `${windKnots} kt`;
    this.windConditionEl.textContent = isGusting ? "GUSTING" : "STEADY";
    this.windConditionEl.setAttribute("aria-label", `Wind condition: ${isGusting ? "gusting" : "steady"}`);
    this.windConditionEl.classList.toggle("is-gusting", isGusting);
    this.rotorEl.textContent = `${rotorDeg}°`;
    this.crystalEl.textContent = `${crystalStability}%`;
    const stability = Math.max(0, Math.min(100, crystalStability));
    this.crystalMeter.style.width = `${stability}%`;
    this.crystalTrack.setAttribute("aria-valuenow", String(stability));
    const stabilityState = stability <= 25 ? "critical" : stability <= 45 ? "warning" : "normal";
    this.crystalMeter.dataset.state = stabilityState;
    this.crystalEl.dataset.state = stabilityState;
    if (this.warningEl) {
      const showWarn = stability <= 45 && stability > 0;
      this.warningEl.classList.toggle("hidden", !showWarn);
      this.warningEl.classList.toggle("critical", stability <= 25);
    }
    this.livesEl.textContent = String(lives);
    const glyphProgress = Math.max(0, Math.min(5, glyphsCollected));
    const syncProgress = Math.max(0, Math.min(3, syncTime));
    this.glyphProgressValue.textContent = `${glyphProgress} / 5`;
    this.glyphProgressMeter.style.width = `${(glyphProgress / 5) * 100}%`;
    this.glyphProgressTask.classList.toggle("is-complete", glyphProgress >= 5);
    this.syncProgressValue.textContent = `${syncProgress.toFixed(1)} / 3.0s`;
    this.syncProgressMeter.style.width = `${(syncProgress / 3) * 100}%`;
    this.syncProgressTask.classList.toggle("is-complete", syncProgress >= 3);
    this.objectiveEl.textContent = `${glyphProgress}/5 glyphs · ${syncProgress.toFixed(1)}/3.0s stable`;
    for (const [index, progress] of [glyphProgress, syncProgress].entries()) {
      this.progressTracks[index].setAttribute("aria-valuenow", String(progress));
    }

    if (this.status === "active") {
      this.setStatus(stability <= 25 ? "critical" : stability <= 45 ? "unstable" : "active");
    }
  }

  showView(viewName) {
    if (viewName === "menu" || viewName === "instructions") this.setStatus("ready");
    this.overlay.classList.remove("hidden");
    this.menuView.classList.toggle("hidden", viewName !== "menu");
    this.instructionsView.classList.toggle("hidden", viewName !== "instructions");
    this.gameoverView.classList.toggle("hidden", viewName !== "gameover");
    this.victoryView.classList.toggle("hidden", viewName !== "victory");
  }

  hideOverlay() {
    this.overlay.classList.add("hidden");
  }

  showGameOver(score, reason = "Storm Over") {
    this.gameoverScore.innerHTML = `<strong>${reason}</strong><br />Final Score: <strong>${score}</strong>`;
    if (this.warningEl) this.warningEl.classList.add("hidden");
    this.setStatus("gameover");
    this.showView("gameover");
  }

  showVictory(score, levelName) {
    this.victoryTitle.textContent = `${levelName} Cleared!`;
    this.victoryScore.innerHTML = `Final Score: <strong>${score}</strong>`;
    this.setStatus("victory");
    this.showView("victory");
  }

  setStatus(status) {
    this.status = status;
    const labels = {
      ready: "READY",
      active: "IN FLIGHT",
      unstable: "UNSTABLE",
      critical: "CRITICAL",
      gameover: "FLIGHT ENDED",
      victory: "MISSION COMPLETE",
    };
    this.statusValue.textContent = labels[status];
    this.statusEl.className = `game-status is-${status}`;
  }
}
