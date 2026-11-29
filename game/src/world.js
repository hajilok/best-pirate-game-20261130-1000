// The charted sea. One job: islands, trade ports, and the chart furniture.
import { mulberry32 } from './config.js';

export const PORTS = [
  { name: 'Port Rum', x: 640, y: 560, good: 'Rum', buy: 6, sell: 14 },
  { name: 'Tortuga Bay', x: 3450, y: 620, good: 'Sugar', buy: 5, sell: 13 },
  { name: 'Salt Cay', x: 700, y: 2380, good: 'Salt', buy: 4, sell: 11 },
  { name: 'Kingsport', x: 3500, y: 2400, good: 'Spice', buy: 9, sell: 20 },
  { name: 'Wreck Cove', x: 2100, y: 1500, good: 'Salvage', buy: 7, sell: 16 },
];

export function createWorld() {
  const rand = mulberry32(20261130);
  const islands = [
    { name: 'Skull Rock', x: 1500, y: 700, r: 130 },
    { name: 'Parrot Isle', x: 2700, y: 1050, r: 170 },
    { name: 'Dead Man Reef', x: 1150, y: 1650, r: 110 },
    { name: 'Gull Shoal', x: 2900, y: 2050, r: 140 },
    { name: 'Hangman Cay', x: 2050, y: 2650, r: 120 },
  ];
  // Ragged coastline points per island, fixed by the seeded random.
  for (const isle of islands) {
    isle.coast = [];
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const wobble = 0.78 + rand() * 0.45;
      isle.coast.push({ x: Math.cos(a) * isle.r * wobble, y: Math.sin(a) * isle.r * wobble * 0.8 });
    }
    isle.palms = [];
    const palms = 3 + Math.floor(rand() * 4);
    for (let i = 0; i < palms; i++) {
      isle.palms.push({
        x: (rand() - 0.5) * isle.r * 1.1,
        y: (rand() - 0.5) * isle.r * 0.9,
      });
    }
  }
  // Chart decorations: compass rose and dotted rhumb lines.
  const world = {
    islands,
    ports: PORTS,
    width: 4200,
    height: 3000,
    nearestPort(x, y) {
      let best = null;
      let bestD = Infinity;
      for (const p of PORTS) {
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < bestD) { bestD = d; best = p; }
      }
      return { port: best, dist: bestD };
    },
    // True if a point is on dry land (ship runs aground and takes damage).
    onLand(x, y) {
      for (const isle of islands) {
        if (Math.hypot(x - isle.x, y - isle.y) < isle.r * 0.82) return isle;
      }
      return null;
    },
  };
  return world;
}
