export class HUD {
  constructor({ onStart, onSelectLevel, onNextLevel }) {
    this.scoreEl = document.getElementById("score-value");
    this.windEl = document.getElementById("wind-value");
    this.rotorEl = document.getElementById("rotor-value");
    this.crystalEl = document.getElementById("crystal-value");
    this.livesEl = document.getElementById("lives-value");
    this.objectiveEl = document.getElementById("objective-value");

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

  update(score, windKnots, lives, rotorDeg = 0, crystalStability = 100, objectiveText = "") {
    this.scoreEl.textContent = String(score);
    this.windEl.textContent = `${windKnots} kt`;
    this.rotorEl.textContent = `${rotorDeg}°`;
    this.crystalEl.textContent = `${crystalStability}%`;
    this.livesEl.textContent = String(lives);
    if (this.objectiveEl) this.objectiveEl.textContent = objectiveText;
  }

  showView(viewName) {
    this.overlay.classList.remove("hidden");
    this.menuView.classList.toggle("hidden", viewName !== "menu");
    this.instructionsView.classList.toggle("hidden", viewName !== "instructions");
    this.gameoverView.classList.toggle("hidden", viewName !== "gameover");
    this.victoryView.classList.toggle("hidden", viewName !== "victory");
  }

  hideOverlay() {
    this.overlay.classList.add("hidden");
  }

  showGameOver(score) {
    this.gameoverScore.innerHTML = `Final Score: <strong>${score}</strong>`;
    this.showView("gameover");
  }

  showVictory(score, levelName) {
    this.victoryTitle.textContent = `${levelName} Cleared!`;
    this.victoryScore.innerHTML = `Final Score: <strong>${score}</strong>`;
    this.showView("victory");
  }
}
