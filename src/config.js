export const LEVELS = {
  breeze: {
    id: "breeze",
    name: "Calm Breeze",
    description: "Gentle currents, fewer storm shards.",
    windMaxSpeed: 100,
    spawnInterval: 1.3,
    hazardChance: 0.2,
  },
  gale: {
    id: "gale",
    name: "Gale Force",
    description: "Shifting gusts and balanced hazards.",
    windMaxSpeed: 150,
    spawnInterval: 1.0,
    hazardChance: 0.32,
  },
  tempest: {
    id: "tempest",
    name: "Tempest",
    description: "Fierce crosswinds and dense storm shards.",
    windMaxSpeed: 210,
    spawnInterval: 0.78,
    hazardChance: 0.45,
  },
};

export const CONFIG = {
  CANVAS_WIDTH: 900,
  CANVAS_HEIGHT: 562,
  PLAYER_RADIUS: 16,
  PLAYER_ACCEL: 950,
  PLAYER_DRAG: 0.92,
  MAX_LIVES: 3,
  WIND_CHANGE_INTERVAL: 4.5,
  PARTICLE_COUNT: 70,
};
