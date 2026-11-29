// Cannon fire. One job: broadsides, the firing arc, and cannonball flight.
import { CONFIG, clamp } from './config.js';

export function createCannons() {
  return {
    balls: [],
    // Fire a broadside of 5 balls fanning across the visible arc, toward aimAngle.
    fire(x, y, aimAngle, speed, isPlayer) {
      for (let i = -2; i <= 2; i++) {
        const a = aimAngle + i * 0.16;
        this.balls.push({
          x, y,
          vx: Math.cos(a) * CONFIG.ballSpeed + Math.cos(aimAngle) * speed * 0.3,
          vy: Math.sin(a) * CONFIG.ballSpeed + Math.sin(aimAngle) * speed * 0.3,
          life: CONFIG.cannonRange / CONFIG.ballSpeed + 0.35,
          isPlayer,
        });
      }
    },
    // The arc cone drawn on the water: centre angle, half-width, range.
    arcPolygon(x, y, aimAngle) {
      const pts = [{ x, y }];
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const a = aimAngle - CONFIG.cannonArcHalf + (2 * CONFIG.cannonArcHalf * i) / steps;
        pts.push({ x: x + Math.cos(a) * CONFIG.cannonRange, y: y + Math.sin(a) * CONFIG.cannonRange });
      }
      return pts;
    },
    update(dt, player, enemies, onHit) {
      for (const b of this.balls) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
      }
      this.balls = this.balls.filter((b) => b.life > 0);
      // Hits: player balls sink enemies, enemy balls hole the player.
      for (const b of this.balls) {
        if (b.isPlayer) {
          for (const e of enemies) {
            if (!e.sunk && Math.hypot(b.x - e.x, b.y - e.y) < 34) {
              e.hull -= CONFIG.ballDamage;
              b.life = 0;
              onHit('enemy', e);
              if (e.hull <= 0) e.sunk = true;
            }
          }
        } else if (Math.hypot(b.x - player.x, b.y - player.y) < 36) {
          player.hull = Math.max(0, player.hull - CONFIG.ballDamage);
          b.life = 0;
          onHit('player', player);
        }
      }
      this.balls = this.balls.filter((b) => b.life > 0);
    },
  };
}

export function reloadBarWidth(reload, full) {
  return clamp(1 - reload / full, 0, 1);
}
