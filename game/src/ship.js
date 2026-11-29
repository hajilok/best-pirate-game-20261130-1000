// The player's brig. One job: helm, sails, and hull physics.
import { CONFIG, clamp, angleDiff } from './config.js';

export function createPlayerShip() {
  const ship = {
    name: 'Saltwind Corsair',
    x: 1050,
    y: 950,
    heading: 0.6,
    speed: 0,
    sail: 1.0,          // 0 = bare poles, 1 = full canvas
    hull: CONFIG.hullMax,
    reload: 0,          // seconds until the guns can fire again
    grounded: 0,
    // Steer and trim: helm turns the bow, W/S raise and lower sail.
    update(dt, input, wind, cargo, world) {
      if (input.left) this.heading -= CONFIG.turnRate * dt * (0.55 + 0.45 * Math.min(1, this.speed / 80));
      if (input.right) this.heading += CONFIG.turnRate * dt * (0.55 + 0.45 * Math.min(1, this.speed / 80));
      if (input.up) this.sail = clamp(this.sail + dt * 0.5, 0, 1);
      if (input.down) this.sail = clamp(this.sail - dt * 0.7, 0, 1);
      const target = CONFIG.maxSpeed * wind.sailFactor(this.heading) * this.sail * cargo.speedFactor();
      this.speed += clamp(target - this.speed, -CONFIG.accel * dt, CONFIG.accel * dt);
      this.speed -= this.speed * CONFIG.drag * 0.12 * dt;
      const nx = this.x + Math.cos(this.heading) * this.speed * dt;
      const ny = this.y + Math.sin(this.heading) * this.speed * dt;
      const land = world.onLand(nx, ny);
      if (land) {
        this.speed *= 0.25;
        this.hull = Math.max(0, this.hull - 6 * dt);
        this.grounded = 1;
      } else {
        this.grounded = Math.max(0, this.grounded - dt);
      }
      this.x = clamp(nx, 60, world.width - 60);
      this.y = clamp(ny, 60, world.height - 60);
      if (this.reload > 0) this.reload -= dt;
    },
    reloadTime(cargo) {
      return Math.max(0.9, CONFIG.reloadBase - cargo.crew * CONFIG.reloadPerCrew);
    },
    canFire() {
      return this.reload <= 0 && this.hull > 0;
    },
    markFired(cargo) {
      this.reload = this.reloadTime(cargo);
    },
  };
  return ship;
}

export function headingLabel(heading) {
  const dirs = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'];
  const deg = ((heading * 180 / Math.PI) % 360 + 360) % 360;
  return dirs[Math.round(deg / 45) % 8];
}

export { angleDiff };
