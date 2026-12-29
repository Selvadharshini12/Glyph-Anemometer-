export class HUD {
  constructor(onStart) {
    this.scoreEl = document.getElementById("score-value");
    this.windEl = document.getElementById("wind-value");
    this.livesEl = document.getElementById("lives-value");
    this.overlay = document.getElementById("overlay");
    this.overlayTitle = document.getElementById("overlay-title");
    this.overlaySubtitle = document.getElementById("overlay-subtitle");
    this.startBtn = document.getElementById("start-btn");

    this.startBtn.addEventListener("click", onStart);
  }

  update(score, windKnots, lives) {
    this.scoreEl.textContent = String(score);
    this.windEl.textContent = `${windKnots} kt`;
    this.livesEl.textContent = String(lives);
  }

  hideOverlay() {
    this.overlay.classList.add("hidden");
  }

  showGameOver(score) {
    this.overlayTitle.textContent = "Storm Over";
    this.overlaySubtitle.innerHTML = `Final Score: <strong>${score}</strong><br />Press Launch to ride the wind again.`;
    this.overlay.classList.remove("hidden");
  }
}
