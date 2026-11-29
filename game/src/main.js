// Saltwind Corsairs — game loop and HUD wiring. One job: run the game.
import { CONFIG, clamp } from './config.js';
import { createInput } from './input.js';
import { createWind } from './wind.js';
import { createWorld } from './world.js';
import { createPlayerShip } from './ship.js';
import { createEnemies, updateEnemy } from './enemy.js';
import { createCannons } from './cannons.js';
import { createCargo } from './cargo.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CONFIG.canvasWidth;
canvas.height = CONFIG.canvasHeight;
const ctx = canvas.getContext('2d');

const input = createInput(canvas);
const wind = createWind();
const world = createWorld();
const ship = createPlayerShip();
const enemies = createEnemies();
const cannons = createCannons();
const cargo = createCargo();

const state = {
  ship, enemies, wind, world, cargo, cannons,
  time: 0,
  aimAngle: 0.6,
  messages: ['Welcome aboard the Saltwind Corsair. Make for Port Rum.'],
  shotMode: false,
  // Screens: title -> play <-> paused, and over when the hull gives out.
  screen: 'title',
};

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  applyShot(state, shotName);
  state.shotMode = true;
  state.screen = 'play';
}

// Camera shared with the aim math: the player sits centred unless near a chart edge.
function camera() {
  return {
    x: clamp(ship.x - CONFIG.canvasWidth / 2, 0, world.width - CONFIG.canvasWidth),
    y: clamp(ship.y - CONFIG.canvasHeight / 2, 0, world.height - CONFIG.canvasHeight),
  };
}

let tradeWasDown = false;
let pauseWasDown = false;

// One fixed 1/60s simulation step: helm, wind, enemies, balls, trade, treasure.
function update(dt) {
  state.time += dt;
  wind.update(dt);
  ship.update(dt, input, wind, cargo, world);
  // Aim follows the mouse: the cannon arc is drawn toward the cursor.
  const cam = camera();
  const px = ship.x - cam.x;
  const py = ship.y - cam.y;
  state.aimAngle = Math.atan2(input.mouseY - py, input.mouseX - px);
  if (input.firePressed && ship.canFire()) {
    ship.markFired(cargo);
    cannons.fire(ship.x, ship.y, state.aimAngle, ship.speed, true);
    state.messages.push('Broadside away!');
  }
  for (const e of enemies) {
    updateEnemy(e, dt, ship, wind, (from, target) => {
      cannons.fire(from.x, from.y, Math.atan2(target.y - from.y, target.x - from.x), 0, false);
    });
  }
  cannons.update(dt, ship, enemies, (kind, target) => {
    if (kind === 'enemy') {
      if (target.sunk) {
        cargo.gold += 45;
        state.messages.push(`${target.name} struck her colours! Prize +45g.`);
      } else {
        state.messages.push(`Hit on ${target.name} — hull ${Math.max(0, Math.round(target.hull))}.`);
      }
    } else {
      state.messages.push('We are hit! Hull taking water.');
    }
  });
  // Treasure barrels: sail over one to fish up its gold.
  for (const t of world.treasures) {
    if (!t.taken && Math.hypot(ship.x - t.x, ship.y - t.y) < 52) {
      t.taken = true;
      cargo.gold += t.gold;
      state.messages.push(`Fished up a treasure barrel: +${t.gold}g.`);
    }
  }
  // Trade at a port: E sells the manifest, or buys the local good.
  const near = world.nearestPort(ship.x, ship.y);
  if (input.trade && !tradeWasDown && near.dist < CONFIG.portTradeRadius) {
    if (cargo.crates > 0) {
      const earned = cargo.sell(near.port);
      state.messages.push(`Sold ${near.port.good} at ${near.port.name}: +${earned}g.`);
    } else {
      const bought = cargo.buy(near.port, 6);
      state.messages.push(bought > 0
        ? `Bought ${bought} crates of ${near.port.good} at ${near.port.name}.`
        : `No gold for ${near.port.good} — go and earn some.`);
    }
  }
  tradeWasDown = input.trade;
  // Hire hands with H when near a port.
  if (input.keys.has('h') && near.dist < CONFIG.portTradeRadius) {
    const hired = cargo.hire(1);
    if (hired > 0) state.messages.push('A new hand signed on. Reloads run faster.');
  }
  if (ship.hull <= 0) state.screen = 'over';
  if (state.messages.length > 6) state.messages.splice(0, state.messages.length - 6);
}

function refloat() {
  ship.hull = CONFIG.hullMax;
  ship.x = 1050; ship.y = 950; ship.speed = 0;
  state.screen = 'play';
  state.messages.push('A new brig, a fresh start.');
}

let last = performance.now();
let acc = 0;
let framesPainted = 0;
const STEP = 1 / 60;

function step(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  input.poll();
  if (state.shotMode) {
    // Scripted shots paint the frozen tableau, twice, then signal readiness.
    render(ctx, state);
    framesPainted++;
    if (framesPainted >= 2) {
      window.__shotReady = true;
      canvas.dataset.shotReady = '1';
    }
    requestAnimationFrame(step);
    return;
  }
  const pauseDown = input.keys.has('p') || input.keys.has('escape');
  if (state.screen === 'title') {
    // poll() already folded the click into firePressed.
    if (input.keys.has('enter') || input.firePressed) state.screen = 'play';
  } else if (state.screen === 'paused') {
    if (pauseDown && !pauseWasDown) state.screen = 'play';
  } else if (state.screen === 'over') {
    if (input.keys.has('r')) refloat();
  } else {
    if (pauseDown && !pauseWasDown) state.screen = 'paused';
    else {
      // Fixed timestep: the simulation always advances in 1/60s slices.
      acc += dt;
      let n = 0;
      while (acc >= STEP && n < 5) {
        update(STEP);
        acc -= STEP;
        n++;
      }
      if (n === 5) acc = 0;
    }
  }
  pauseWasDown = pauseDown;
  render(ctx, state);
  requestAnimationFrame(step);
}

requestAnimationFrame(step);
