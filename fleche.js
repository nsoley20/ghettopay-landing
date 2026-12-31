// La flèche en zigzag du logo : une barre, un retour en arrière, et ça repart.
// Un seul tracé, dessiné au fur et à mesure, avec sa pointe qui suit.
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const doux = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const freine = t => 1 - Math.pow(1 - t, 3);
export const accelere = t => t * t;
let num = 0;

export class Fleche {
  constructor(svg, { w = 10, piste = false, plein = false } = {}) {
    const id = 'fl' + (++num);
    svg.setAttribute('aria-hidden', 'true'); svg.classList.add('fl');
    svg.innerHTML = `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#D4A017"/><stop offset=".55" stop-color="#F0C040"/><stop offset="1" stop-color="#FBD968"/></linearGradient></defs>${piste ? '<path class="fl-p"/>' : ''}<path class="fl-t"/><path class="fl-h"/>`;
    this.svg = svg; this.g = svg.querySelector('linearGradient'); this.p = svg.querySelector('.fl-p'); this.t = svg.querySelector('.fl-t'); this.h = svg.querySelector('.fl-h');
    if (!plein) { this.t.setAttribute('stroke', `url(#${id})`); this.h.setAttribute('fill', `url(#${id})`); }
    this.w = w; this.k = 0; this.pts = [];
  }
  // Les points du trajet ; la pointe finit pile sur le dernier.
  trace(pts, w = this.w) {
    // Retour en arrière trop plat (écran très large) : l'angle se casserait.
    if (pts.length === 4) { const [, p, q] = pts, d = q[0] - p[0], m = 3.7 * Math.abs(q[1] - p[1]); if (Math.abs(d) > m && m) { const c = (p[0] + q[0]) / 2, s = Math.sign(d) * m / 2; pts = [pts[0], [c - s, p[1]], [c + s, q[1]], pts[3]]; } }
    this.pts = pts; this.w = w; this.L = [0];
    for (let i = 1; i < pts.length; i++) this.L.push(this.L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    this.tot = Math.max(1, this.L.at(-1) - 2.1 * w);
    const xs = pts.map(p => p[0]), a = Math.min(...xs), b = Math.max(...xs);
    [['x1', a], ['y1', 0], ['x2', b], ['y2', 0]].forEach(([k, v]) => this.g.setAttribute(k, v));
    this.t.setAttribute('stroke-width', w); this.p?.setAttribute('d', 'M' + pts.map(p => p.join(' ')).join('L')); this.p?.setAttribute('stroke-width', w);
    this.h.setAttribute('d', `M${2.1 * w} 0L${-.25 * w} ${-1.5 * w}L${.45 * w} ${-.5 * w}H${-.12 * w}V${.5 * w}H${.45 * w}L${-.25 * w} ${1.5 * w}z`);
    this.pose(this.k); return this;
  }
  // Longueur, de 0 à 1, à laquelle la pointe touche une abscisse d'un segment.
  a(i, x) { const p = this.pts[i], q = this.pts[i + 1], n = Math.hypot(q[0] - p[0], q[1] - p[1]); return clamp((this.L[i] + n * (x - p[0]) / ((q[0] - p[0]) || 1)) / this.tot); }
  pose(k) {
    this.k = k; if (this.pts.length < 2) return; const { pts, L } = this; let d = clamp(k, 0, 9) * this.tot, i = 1;
    while (i < pts.length - 1 && L[i] < d) i++;
    const a = pts[i - 1], b = pts[i], u = (d - L[i - 1]) / (L[i] - L[i - 1]), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
    const o = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; let r = o(a, b);
    // La pointe tourne vite après chaque coin, sans sauter.
    if (i > 1) { const v = (d - L[i - 1]) / (this.w * 1.6); if (v < 1) { let r0 = o(pts[i - 2], a), e = r - r0; e = ((e + 540) % 360) - 180; r = r0 + e * freine(v); } }
    this.t.setAttribute('d', k <= 0 ? '' : 'M' + pts.slice(0, i).map(p => p.join(' ')).join('L') + `L${x} ${y}`);
    this.h.setAttribute('transform', `translate(${x} ${y}) rotate(${r})`); this.h.style.opacity = k <= 0 ? 0 : 1; this.xy = [x, y, r];
  }
  va(k, ms = 600, ease = doux) {
    cancelAnimationFrame(this.f); this.but = k;
    if (RM || !ms) { this.pose(k); return Promise.resolve(); }
    const k0 = this.k, t0 = performance.now();
    return new Promise(ok => { const pas = () => { const t = clamp((performance.now() - t0) / ms); this.pose(k0 + (k - k0) * ease(t)); if (t < 1) this.f = requestAnimationFrame(pas); else ok(); }; this.f = requestAnimationFrame(pas); });
  }
  stop() { cancelAnimationFrame(this.f); }
}
