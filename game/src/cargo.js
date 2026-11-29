// Crew and cargo. One job: the hold, the trade-off, and the port market.
import { CONFIG, clamp } from './config.js';

export function createCargo() {
  const cargo = {
    gold: CONFIG.startGold,
    crew: CONFIG.startCrew,
    crates: CONFIG.startCargo,
    manifest: 'Rum',
    delivered: 0,
    // Heavy holds are slow holds: each crate costs speed.
    speedFactor() {
      return clamp(1 - (this.crates * CONFIG.speedPerCargo) / CONFIG.maxSpeed, 0.55, 1);
    },
    // Guns per broadside stay the same, but more hands reload faster.
    reloadSeconds() {
      return Math.max(0.9, CONFIG.reloadBase - this.crew * CONFIG.reloadPerCrew);
    },
    // Buy crates at a port: gold out, hold fuller, ship slower.
    buy(port, n) {
      const want = Math.min(n, CONFIG.cargoCapacity - this.crates);
      const afford = Math.floor(this.gold / port.buy);
      const count = Math.min(want, afford);
      if (count <= 0) return 0;
      this.crates += count;
      this.gold -= count * port.buy;
      this.manifest = port.good;
      return count;
    },
    // Sell the whole manifest at a port: a different good pays more.
    sell(port) {
      if (this.crates <= 0) return 0;
      const price = port.good === this.manifest ? port.sell : Math.floor(port.sell * 0.6);
      const earned = this.crates * price;
      this.gold += earned;
      this.delivered += this.crates;
      this.crates = 0;
      return earned;
    },
    // Hire hands at a port: faster reloads, more mouths to feed.
    hire(n, costPerHand = 8) {
      const afford = Math.floor(this.gold / costPerHand);
      const count = Math.min(n, CONFIG.crewMax - this.crew, afford);
      if (count <= 0) return 0;
      this.crew += count;
      this.gold -= count * costPerHand;
      return count;
    },
  };
  return cargo;
}
