// Enemy sails on the horizon. One job: patrol, chase, and engage.
import { CONFIG, clamp, angleDiff } from './config.js';
import { mulberry32 } from './random.js';

const ENEMY_NAMES = [
  'HMS Ironclad Gull', 'The Widow\'s Revenge', 'Blacktide Raider',
  'The Crown\'s Mercy', 'Grinning Shark',
];

// Seeded patrol retargeting, so enemy movement is deterministic run to run.
const patrolRand = mulberry32(77077);

export function createEnemies() {
  const rand = mulberry32(77);
  const enemies = [];
  const spots = [
    { x: 1900, y: 800 }, { x: 2600, y: 1600 }, { x: 1300, y: 2100 },
    { x: 3100, y: 900 }, { x: 2300, y: 2500 },
  ];
  for (let i = 0; i < CONFIG.enemyCount; i++) {
    const s = spots[i];
    enemies.push({
      name: ENEMY_NAMES[i % ENEMY_NAMES.length],
      x: s.x, y: s.y,
      heading: rand() * Math.PI * 2,
      speed: 0,
      hull: CONFIG.enemyHull,
      fireCooldown: 2 + rand() * 3,
      patrolX: s.x + (rand() - 0.5) * 700,
      patrolY: s.y + (rand() - 0.5) * 700,
      state: 'patrol',
      sunk: false,
    });
  }
  return enemies;
}

// One enemy's brain: patrol until the player comes close, then chase and fire.
export function updateEnemy(e, dt, player, wind, fireAt) {
  if (e.sunk) return;
  const dx = player.x - e.x;
  const dy = player.y - e.y;
  const dist = Math.hypot(dx, dy);
  e.state = dist < 520 ? 'engage' : 'patrol';
  let targetHeading;
  if (e.state === 'engage') {
    targetHeading = Math.atan2(dy, dx);
  } else {
    const px = e.patrolX - e.x;
    const py = e.patrolY - e.y;
    if (Math.hypot(px, py) < 60) {
      e.patrolX = e.x + (patrolRand() - 0.5) * 900;
      e.patrolY = e.y + (patrolRand() - 0.5) * 900;
    }
    targetHeading = Math.atan2(py, px);
  }
  const turn = clamp(angleDiff(targetHeading, e.heading), -1.1 * dt, 1.1 * dt);
  e.heading += turn;
  const targetSpeed = e.state === 'engage' ? 120 : 80;
  e.speed += clamp(targetSpeed * wind.sailFactor(e.heading) - e.speed, -40 * dt, 40 * dt);
  e.x = clamp(e.x + Math.cos(e.heading) * e.speed * dt, 60, 4200 - 60);
  e.y = clamp(e.y + Math.sin(e.heading) * e.speed * dt, 60, 3000 - 60);
  e.fireCooldown -= dt;
  if (e.state === 'engage' && dist < CONFIG.enemyFireRange && e.fireCooldown <= 0) {
    e.fireCooldown = CONFIG.enemyFireCooldown;
    fireAt(e, player);
  }
}
