// Wind model. One job: a living wind that changes how the ship sails.
import { clamp } from './config.js';

export function createWind(seedDirection = -0.9, seedSpeed = 14) {
  const wind = {
    direction: seedDirection, // radians; the direction the wind blows TOWARD
    speed: seedSpeed,         // knots-ish, 6..26
    gust: 0,
    time: 0,
    // Advance the wind: slow veer plus a breathing gust cycle.
    update(dt) {
      this.time += dt;
      this.direction += Math.sin(this.time * 0.05) * 0.05 * dt;
      this.gust = Math.sin(this.time * 0.35) * 0.5 + Math.sin(this.time * 0.13) * 0.5;
      this.speed = clamp(14 + this.gust * 9, 6, 26);
    },
    // How well the sails catch the wind on this heading: 1.0 running before it,
    // ~0.3 close-hauled into it, never dead in irons.
    sailFactor(heading) {
      let d = heading - this.direction;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      const point = Math.abs(d) / Math.PI; // 0 = running, 1 = straight into the wind
      return clamp(1.05 - point * 0.75, 0.3, 1.05);
    },
    // Compass label for the HUD wind rose.
    compassLabel() {
      const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      const deg = ((this.direction * 180 / Math.PI) % 360 + 360) % 360;
      return dirs[Math.round(deg / 45) % 8];
    },
  };
  return wind;
}
