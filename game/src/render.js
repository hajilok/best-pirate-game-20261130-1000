// Canvas rendering. One job: paint the charted sea, the ships, and the HUD.
import { CONFIG, PALETTE, clamp } from './config.js';
import { headingLabel } from './ship.js';

function drawShip(ctx, x, y, heading, opts) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading);
  ctx.scale(1.3, 1.3);
  // Hull: long tapered brig with a raised sterncastle.
  ctx.fillStyle = opts.hull;
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.quadraticCurveTo(18, -13, -18, -11);
  ctx.quadraticCurveTo(-32, -6, -34, 0);
  ctx.quadraticCurveTo(-32, 6, -18, 11);
  ctx.quadraticCurveTo(18, 13, 34, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Deck stripe and sterncastle.
  ctx.fillStyle = opts.trim;
  ctx.fillRect(-34, -9, 12, 18);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(-16, -8, 40, 3);
  // Masts and sails: fore, main, and a lateen mizzen.
  ctx.strokeStyle = '#3a2417';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, 0); ctx.lineTo(14, -34);
  ctx.moveTo(-12, 0); ctx.lineTo(-12, -30);
  ctx.stroke();
  ctx.fillStyle = opts.sail;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath(); // main sail
  ctx.moveTo(16, -34); ctx.lineTo(26, -4); ctx.lineTo(6, -4); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath(); // fore sail
  ctx.moveTo(-10, -30); ctx.lineTo(0, -4); ctx.lineTo(-20, -4); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = opts.trim;
  ctx.beginPath(); // mizzen pennant
  ctx.moveTo(-12, -30); ctx.lineTo(-26, -26); ctx.lineTo(-12, -22); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawIsland(ctx, isle, time) {
  ctx.save();
  ctx.translate(isle.x, isle.y);
  ctx.fillStyle = PALETTE.sand;
  ctx.beginPath();
  ctx.moveTo(isle.coast[0].x, isle.coast[0].y);
  for (const p of isle.coast) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.palm;
  for (const p of isle.palms) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.arc(-isle.r * 0.25, -isle.r * 0.15, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(isle.name, 0, -isle.r * 0.85);
  ctx.restore();
}

function drawPort(ctx, port, time, labelAbove, labelVisible) {
  ctx.save();
  ctx.translate(port.x, port.y);
  ctx.fillStyle = 'rgba(255, 215, 106, 0.18)';
  ctx.beginPath();
  ctx.arc(0, 0, 64 + Math.sin(time * 2) * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Jetty and harbour houses.
  ctx.fillStyle = '#8a6b42';
  ctx.fillRect(-8, -6, 44, 12);
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(-26, -22, 22, 18);
  ctx.fillRect(2, -28, 20, 18);
  ctx.fillStyle = '#b03030';
  ctx.beginPath();
  ctx.moveTo(-26, -22); ctx.lineTo(-15, -32); ctx.lineTo(-4, -22);
  ctx.moveTo(2, -28); ctx.lineTo(12, -38); ctx.lineTo(22, -28);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  // Labels flip above the harbour when the port sits low on the screen,
  // so the controls strip never covers the port's name or prices. They are
  // skipped entirely when the port centre itself is off screen, so no stray
  // label peeks out from behind a HUD panel.
  if (labelVisible) {
    const nameY = labelAbove ? -88 : 92;
    const priceY = labelAbove ? -70 : 110;
    ctx.fillText(port.name, 0, nameY);
    ctx.font = '13px Georgia, serif';
    ctx.fillText(`${port.good} ${port.buy}g / ${port.sell}g`, 0, priceY);
  }
  ctx.restore();
}

// A floating treasure barrel, bobbing on the swell with gold showing.
function drawTreasure(ctx, t, time) {
  const bob = Math.sin(time * 1.6 + t.x * 0.01) * 3;
  ctx.save();
  ctx.translate(t.x, t.y + bob);
  ctx.fillStyle = 'rgba(255, 215, 106, 0.25)';
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2417';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-11, -4); ctx.lineTo(11, -4);
  ctx.moveTo(-11, 4); ctx.lineTo(11, 4);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(-3, -3, 3, 0, Math.PI * 2);
  ctx.arc(4, 1, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCompassRose(ctx, cx, cy, r, wind) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = PALETTE.chartInk;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const len = i % 2 === 0 ? r : r * 0.55;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c2118';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -r - 6);
  // Wind arrow: points where the wind blows toward.
  ctx.rotate(wind.direction);
  ctx.fillStyle = '#ffbe3c';
  ctx.beginPath();
  ctx.moveTo(r + 16, 0); ctx.lineTo(r - 6, -7); ctx.lineTo(r - 6, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function render(ctx, s) {
  const { ship, enemies, wind, world, cargo, cannons, time } = s;
  const W = CONFIG.canvasWidth;
  const H = CONFIG.canvasHeight;
  const camX = clamp(ship.x - W / 2, 0, world.width - W);
  const camY = clamp(ship.y - H / 2, 0, world.height - H);
  const toScreenX = (x) => x - camX;
  const toScreenY = (y) => y - camY;

  // Sea: deep gradient with a slow swell.
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, PALETTE.seaShallow);
  grad.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Chart grid and dotted rhumb lines.
  ctx.strokeStyle = PALETTE.chartLine;
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= world.width; gx += 200) {
    ctx.beginPath();
    ctx.moveTo(toScreenX(gx), toScreenY(0));
    ctx.lineTo(toScreenX(gx), toScreenY(world.height));
    ctx.stroke();
  }
  for (let gy = 0; gy <= world.height; gy += 200) {
    ctx.beginPath();
    ctx.moveTo(toScreenX(0), toScreenY(gy));
    ctx.lineTo(toScreenX(world.width), toScreenY(gy));
    ctx.stroke();
  }

  // Swell: faint travelling wave arcs that never steer the ship.
  ctx.strokeStyle = 'rgba(191, 232, 224, 0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const wx = ((i * 397 + time * 12) % (world.width + 400)) - 200;
    const wy = ((i * 251) % world.height);
    ctx.beginPath();
    ctx.arc(toScreenX(wx), toScreenY(wy), 26 + (i % 5) * 6, 0.3, 2.4);
    ctx.stroke();
  }

  // Compass rose pinned to the chart, top-left of the world — only when the
  // whole rose fits on screen, so no stray arrow pokes in from an edge.
  const roseX = toScreenX(240);
  const roseY = toScreenY(240);
  if (roseX - 80 > 0 && roseX + 80 < W && roseY - 80 > 46 && roseY + 80 < H) {
    drawCompassRose(ctx, roseX, roseY, 52, wind);
  }

  // Islands, ports, and treasure live in world coordinates: translate by the
  // camera so they scroll with the chart instead of staying pinned to the screen.
  ctx.save();
  ctx.translate(-camX, -camY);
  for (const isle of world.islands) drawIsland(ctx, isle, time);
  for (const port of world.ports) {
    // Port labels flip above the harbour when the port sits low on screen,
    // and hide when the port centre is off screen.
    const psx = toScreenX(port.x);
    const psy = toScreenY(port.y);
    drawPort(ctx, port, time, psy + 112 > H - 48,
      psx >= 0 && psx <= W && psy >= 46 && psy <= H);
  }
  for (const t of world.treasures) if (!t.taken) drawTreasure(ctx, t, time);
  ctx.restore();

  // Cannon arc drawn on the water, from the player's bow toward the mouse aim.
  const aim = s.aimAngle;
  const arcPts = cannons.arcPolygon(ship.x, ship.y, aim);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(toScreenX(arcPts[0].x), toScreenY(arcPts[0].y));
  for (const p of arcPts.slice(1)) ctx.lineTo(toScreenX(p.x), toScreenY(p.y));
  ctx.closePath();
  ctx.fillStyle = PALETTE.arcFill;
  ctx.fill();
  ctx.strokeStyle = PALETTE.arcEdge;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Enemy sails: dark silhouettes, visible on the horizon.
  for (const e of enemies) {
    if (e.sunk) continue;
    drawShip(ctx, toScreenX(e.x), toScreenY(e.y), e.heading, {
      hull: PALETTE.enemyHull, sail: PALETTE.enemySail, trim: PALETTE.enemyTrim,
    });
    ctx.fillStyle = '#ffd76a';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(e.name, toScreenX(e.x), toScreenY(e.y) - 62);
    // Enemy hull bar.
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(toScreenX(e.x) - 26, toScreenY(e.y) - 56, 52, 5);
    ctx.fillStyle = PALETTE.hullBad;
    ctx.fillRect(toScreenX(e.x) - 26, toScreenY(e.y) - 56, 52 * (e.hull / CONFIG.enemyHull), 5);
  }

  // Player ship under sail.
  drawShip(ctx, toScreenX(ship.x), toScreenY(ship.y), ship.heading, {
    hull: PALETTE.playerHull, sail: PALETTE.playerSail, trim: PALETTE.playerTrim,
  });
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ship.name, toScreenX(ship.x), toScreenY(ship.y) - 62);

  // Cannonballs.
  ctx.fillStyle = '#1a1a1a';
  for (const b of cannons.balls) {
    ctx.beginPath();
    ctx.arc(toScreenX(b.x), toScreenY(b.y), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Wake behind the player ship.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(toScreenX(ship.x - Math.cos(ship.heading) * 34), toScreenY(ship.y - Math.sin(ship.heading) * 34));
  ctx.lineTo(toScreenX(ship.x - Math.cos(ship.heading) * (34 + ship.speed * 0.35)), toScreenY(ship.y - Math.sin(ship.heading) * (34 + ship.speed * 0.35)));
  ctx.stroke();

  drawHud(ctx, s);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panelBg;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function drawHud(ctx, s) {
  const { ship, wind, cargo, time } = s;
  const W = CONFIG.canvasWidth;
  const H = CONFIG.canvasHeight;

  // Top bar: title, gold, hull, score.
  panel(ctx, 0, 0, W, 46);
  ctx.fillStyle = PALETTE.chartInk;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SALTWIND CORSAIRS', 16, 30);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(`Gold: ${cargo.gold}g`, 300, 29);
  ctx.fillStyle = PALETTE.chartInk;
  ctx.fillText(`Delivered: ${cargo.delivered} crates`, 470, 29);
  ctx.fillText(`Hull:`, 680, 29);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(730, 16, 140, 14);
  ctx.fillStyle = ship.hull > 40 ? PALETTE.hullGood : PALETTE.hullBad;
  ctx.fillRect(730, 16, 140 * (ship.hull / CONFIG.hullMax), 14);
  ctx.fillStyle = PALETTE.chartInk;
  ctx.fillText(`${Math.round(ship.hull)}`, 878, 29);
  ctx.fillText(`Course ${headingLabel(ship.heading)}  Speed ${Math.round(ship.speed)}`, 950, 29);

  // Crew & cargo panel, left side: the trade-off at a glance.
  panel(ctx, 14, 60, 236, 232);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('CREW & CARGO', 28, 86);
  ctx.fillStyle = PALETTE.chartInk;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Crew: ${cargo.crew} / ${CONFIG.crewMax} hands`, 28, 112);
  ctx.fillText(`Reload: ${cargo.reloadSeconds().toFixed(1)}s per broadside`, 28, 134);
  ctx.fillText(`Cargo: ${cargo.crates} / ${CONFIG.cargoCapacity} crates`, 28, 158);
  ctx.fillText(`Manifest: ${cargo.manifest}`, 28, 180);
  const speedPct = Math.round(cargo.speedFactor() * 100);
  ctx.fillText(`Sail speed: ${speedPct}% (heavy hold)`, 28, 202);
  ctx.fillText(`Guns ready: ${ship.canFire() ? 'YES — SPACE' : `${ship.reload.toFixed(1)}s`}`, 28, 224);
  ctx.fillStyle = ship.canFire() ? PALETTE.hullGood : PALETTE.hullBad;
  ctx.beginPath();
  ctx.arc(36, 242, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.chartInk;
  ctx.fillText(ship.canFire() ? 'Broadside loaded' : 'Guns reloading…', 50, 247);
  // Sail trim meter.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(28, 258, 180, 8);
  ctx.fillStyle = PALETTE.seaFoam;
  ctx.fillRect(28, 258, 180 * ship.sail, 8);
  ctx.fillStyle = PALETTE.chartInk;
  ctx.fillText(`Sail: ${Math.round(ship.sail * 100)}%  (W raise / S lower)`, 28, 282);

  // Wind compass, top right.
  panel(ctx, W - 252, 60, 238, 118);
  drawCompassRose(ctx, W - 200, 118, 34, wind);
  ctx.fillStyle = PALETTE.chartInk;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`WIND ${wind.compassLabel()}`, W - 150, 92);
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`${Math.round(wind.speed)} kn`, W - 150, 114);
  ctx.fillText(wind.speed > 18 ? 'Fresh gale' : wind.speed > 11 ? 'Fair breeze' : 'Light airs', W - 150, 134);
  ctx.fillText('Wind fills the sails', W - 150, 154);

  // Controls strip, bottom.
  panel(ctx, 14, H - 44, 700, 30);
  ctx.fillStyle = PALETTE.chartInk;
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD steer & trim sail · Mouse aims cannons · SPACE fires · E trade at port · P pause', 26, H - 24);

  // Nearest port hint.
  const near = s.world.nearestPort(ship.x, ship.y);
  if (near.dist < CONFIG.portTradeRadius + 60) {
    panel(ctx, W - 330, H - 84, 316, 40);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`Near ${near.port.name} — press E to trade ${near.port.good}`, W - 316, H - 58);
  }

  // Message log, bottom right above the hint: a dark backing keeps the cream
  // text readable wherever it lands — over open sea, sail or sand alike.
  const shown = s.messages.slice(-3);
  ctx.font = '15px Georgia, serif';
  const logW = Math.max(0, ...shown.map((m) => ctx.measureText(m).width)) + 24;
  ctx.fillStyle = 'rgba(6, 26, 40, 0.72)';
  ctx.fillRect(W - 16 - logW, H - 96 - (shown.length - 1) * 22 - 20, logW, shown.length * 22 + 12);
  ctx.textAlign = 'right';
  shown.forEach((m, i) => {
    ctx.fillStyle = 'rgba(232, 220, 192, 0.95)';
    ctx.fillText(m, W - 16, H - 96 - (shown.length - 1 - i) * 22);
  });
  ctx.textAlign = 'left';

  if (s.screen === 'over') {
    ctx.fillStyle = 'rgba(10, 10, 20, 0.72)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE CORSAIR WENT DOWN', W / 2, H / 2 - 10);
    ctx.fillStyle = PALETTE.chartInk;
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press R to set sail again', W / 2, H / 2 + 30);
    ctx.textAlign = 'left';
  }

  if (s.screen === 'title') {
    // Title chart: the scene stays visible around the edges.
    panel(ctx, W / 2 - 320, H / 2 - 150, 640, 300);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SALTWIND CORSAIRS', W / 2, H / 2 - 96);
    ctx.fillStyle = PALETTE.chartInk;
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Trade rum for spice across a charted sea —', W / 2, H / 2 - 56);
    ctx.fillText('and answer every enemy sail with a broadside.', W / 2, H / 2 - 30);
    ctx.font = '16px Georgia, serif';
    ctx.fillText('WASD steer & trim sail · Mouse aims cannons · SPACE fires', W / 2, H / 2 + 12);
    ctx.fillText('E trades at a port · H hires crew · P pauses · sail over barrels for gold', W / 2, H / 2 + 38);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('Press ENTER or click to set sail', W / 2, H / 2 + 88);
    ctx.textAlign = 'left';
  }

  if (s.screen === 'paused') {
    panel(ctx, W / 2 - 220, H / 2 - 70, 440, 140);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('BECALMED — PAUSED', W / 2, H / 2 - 12);
    ctx.fillStyle = PALETTE.chartInk;
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Press P to catch the wind again', W / 2, H / 2 + 28);
    ctx.textAlign = 'left';
  }
}
