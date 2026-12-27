// The same model as in src/sachet/model.py. A test checks that both give equal results.
export class Luck {
  constructor(s) { this.s = Math.imul(s, 2654435761) >>> 0 }
  u() { this.s = (this.s + 0x6D2B79F5) >>> 0; let t = this.s; t = Math.imul(t ^ t >>> 15, t | 1) >>> 0; t = (t ^ t + (Math.imul(t ^ t >>> 7, t | 61) >>> 0)) >>> 0; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
  n() { return Math.sqrt(-2 * Math.log(1 - this.u())) * Math.cos(2 * Math.PI * this.u()) }
  count(mean) { if (mean > 60) return Math.max(0, Math.floor(mean + Math.sqrt(mean) * this.n() + .5)); let k = 0, p = this.u(); const stop = Math.exp(-mean); while (p > stop) { k++; p *= this.u() } return k }
}
export const grains = (c, w) => { const q = c.ways[w]; return c.dose / (c.density * Math.PI / 6 * q.grain ** 3 * 1e-6 * q.share) }
export const extra = (c, w, m) => Math.hypot(c.start * Math.exp(-m / c.tau), c.sift * Math.abs(Math.log(c.ways[w].grain / c.main)))
export function sachet(c, w, m, r) { const mean = grains(c, w), e = extra(c, w, m), k = r.count(mean * Math.exp(e * r.n() - e * e / 2)); return { grains: k, dose: k / mean } }
