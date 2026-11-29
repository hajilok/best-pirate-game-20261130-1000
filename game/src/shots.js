// Scripted demo states. One job: set up distinct, deterministic game moments for screenshots.
import { CONFIG } from './config.js';

// Each shot is a fixed tableau: same coordinates, same wind, same balls, every run.
export function applyShot(state, name) {
  const { ship, enemies, wind, cargo, cannons } = state;
  cannons.balls = [];
  state.messages = [];
  if (name === 'cover') {
    // Mid-battle: our brig under full sail, an enemy sail on the horizon inside
    // the drawn cannon arc, balls already in the air, cargo panel full.
    // Camera centres on the ship, so Port Rum and a treasure barrel sit below.
    ship.x = 950; ship.y = 450; ship.heading = -0.5; ship.speed = 132; ship.sail = 1;
    ship.hull = 84; ship.reload = 0;
    wind.direction = -0.9; wind.speed = 18; wind.time = 12.5;
    cargo.gold = 342; cargo.crew = 26; cargo.crates = 14; cargo.manifest = 'Rum'; cargo.delivered = 9;
    const foe = enemies[0];
    foe.x = 1150; foe.y = 280; foe.heading = 2.4; foe.hull = 38; foe.sunk = false; foe.state = 'engage';
    enemies[1].x = 2050; enemies[1].y = 760; enemies[1].heading = 2.8; enemies[1].sunk = false;
    state.aimAngle = Math.atan2(foe.y - ship.y, foe.x - ship.x);
    cannons.fire(ship.x, ship.y, state.aimAngle, ship.speed, true);
    for (const b of cannons.balls) { b.x += b.vx * 0.28; b.y += b.vy * 0.28; }
    state.messages = ['Broadside away! The Widow\'s Revenge is taking water.', 'Rum sold at Port Rum: +84g.'];
  } else if (name === 'sail') {
    // Quiet sailing toward Port Rum, hold half full, an enemy sail on the horizon.
    ship.x = 950; ship.y = 650; ship.heading = -2.8; ship.speed = 118; ship.sail = 1;
    ship.hull = 100; ship.reload = 0;
    wind.direction = -0.6; wind.speed = 15; wind.time = 12.5;
    cargo.gold = 210; cargo.crew = 20; cargo.crates = 10; cargo.manifest = 'Sugar'; cargo.delivered = 4;
    enemies[0].x = 1250; enemies[0].y = 500; enemies[0].heading = 1.2; enemies[0].sunk = false;
    // Aim up the chart at Port Rum, so the arc sweeps over the harbour.
    state.aimAngle = Math.atan2(560 - ship.y, 640 - ship.x);
    state.messages = ['Fair breeze. Port Rum lies ahead — sugar fetches 14g there.'];
  } else {
    // Battle: three enemy sails closing in a fresh gale, hull dented, guns hot.
    ship.x = 2400; ship.y = 1750; ship.heading = 2.2; ship.speed = 96; ship.sail = 0.85;
    ship.hull = 62; ship.reload = 0;
    wind.direction = 0.7; wind.speed = 24; wind.time = 12.5;
    cargo.gold = 518; cargo.crew = 31; cargo.crates = 18; cargo.manifest = 'Spice'; cargo.delivered = 17;
    const foe = enemies[2];
    foe.x = 2520; foe.y = 1530; foe.heading = -0.9; foe.hull = 22; foe.sunk = false; foe.state = 'engage';
    enemies[3].x = 2100; enemies[3].y = 1920; enemies[3].heading = 0.4; enemies[3].sunk = false; enemies[3].state = 'engage';
    enemies[0].x = 2700; enemies[0].y = 1900; enemies[0].heading = 0.4; enemies[0].sunk = false; enemies[0].state = 'engage';
    enemies[1].x = 3100; enemies[1].y = 900; enemies[1].heading = 1.2; enemies[1].sunk = false;
    state.aimAngle = Math.atan2(foe.y - ship.y, foe.x - ship.x);
    cannons.fire(ship.x, ship.y, state.aimAngle, ship.speed, true);
    for (const b of cannons.balls) { b.x += b.vx * 0.22; b.y += b.vy * 0.22; }
    cannons.fire(foe.x, foe.y, Math.atan2(ship.y - foe.y, ship.x - foe.x), 0, false);
    state.messages = ['Three sails on the horizon — and they mean business.', 'Spice hold is heavy: sail speed 78%.'];
  }
  state.time = 12.5;
  return state;
}

export const SHOT_NAMES = ['cover', 'sail', 'battle'];
