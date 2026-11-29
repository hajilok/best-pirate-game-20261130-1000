// Saltwind Corsairs — tuning and palette. One job: every number the game balances on.
export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  worldWidth: 4200,
  worldHeight: 3000,
  // Ship handling
  turnRate: 1.55,          // radians per second at full helm
  maxSpeed: 165,           // px/s with a full following wind and empty hold
  accel: 55,               // px/s^2 toward target speed
  drag: 0.55,              // hull drag coefficient
  // Wind
  windBaseSpeed: 14,
  windGust: 9,
  windTurnRate: 0.05,      // radians per second of slow veering
  // Trade-off: every cargo crate slows the ship and every gun crew speeds the reload.
  speedPerCargo: 2.4,      // px/s lost per cargo unit aboard
  cargoCapacity: 24,
  reloadBase: 2.6,         // seconds between broadsides with a skeleton crew
  reloadPerCrew: 0.055,    // seconds shaved per crew hand (min 0.9s)
  crewMax: 40,
  // Cannons
  cannonRange: 340,
  cannonArcHalf: 0.62,     // radians either side of the aim line
  ballSpeed: 520,
  ballDamage: 9,
  hullMax: 100,
  // Economy
  startGold: 120,
  startCrew: 18,
  startCargo: 6,
  portTradeRadius: 170,
  // Enemies
  enemyCount: 5,
  enemyHull: 60,
  enemyFireRange: 300,
  enemyFireCooldown: 3.4,
};

export const PALETTE = {
  seaDeep: '#0b3d5c',
  seaShallow: '#146b8a',
  seaFoam: '#bfe8e0',
  chartInk: '#e8dcc0',
  chartLine: 'rgba(232, 220, 192, 0.28)',
  sand: '#d9b878',
  palm: '#2e7d4f',
  rock: '#6b5d4f',
  playerHull: '#5a2e1e',
  playerSail: '#f3e2c7',
  playerTrim: '#b03030',
  enemyHull: '#1c1c22',
  enemySail: '#3d3d55',
  enemyTrim: '#7a1f1f',
  arcFill: 'rgba(255, 190, 60, 0.20)',
  arcEdge: 'rgba(255, 210, 90, 0.85)',
  panelBg: 'rgba(12, 26, 38, 0.88)',
  panelEdge: '#c9a86a',
  gold: '#ffd76a',
  hullGood: '#7ddc8a',
  hullBad: '#ff6b5e',
};

// Deterministic seeded random so scripted shots render identically every run.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
