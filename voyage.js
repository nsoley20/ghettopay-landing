// Un seul téléphone pour toute la page. Chaque section lui garde une place
// (data-gare) ; ici on calcule son trajet entre ces places, et c'est le
// défilement lui-même qui le fait avancer.
const L = 400, H = L * 1224 / 601, EP = 46;
const entre = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const doux = t => t * t * t * (t * (6 * t - 15) + 10), sort = t => 1 - (1 - t) ** 3;
// Vitesse de départ et d'arrivée respectées : pas de secousse en se posant.
const herm = (a, b, ma, mb, t) => { const u = t * t, v = u * t; return (2 * v - 3 * u + 1) * a + (v - 2 * u + t) * ma + (3 * u - 2 * v) * b + (v - u) * mb; };
let natif = 'ScrollTimeline' in window && 'rangeStart' in Animation.prototype;

export function telephone(clips) {
  const v = document.createElement('div'); v.className = 'voy'; v.setAttribute('aria-hidden', 'true');
  // Les coins arrondis : trois facettes chacun, le long de la tranche. Rien de caché n'est dessiné.
  const R = 61, X = [5.4, L - 5.4], Y = [2, H - 2], long = 2 * R * Math.sin(Math.PI / 12) + 1.2, d = R * Math.cos(Math.PI / 12);
  const c = [[1, 0], [1, 1], [0, 1], [0, 0]].flatMap(([a, b], k) => [15, 45, 75].map(t => { const f = k * 90 + t, r = f * Math.PI / 180, x = X[a] + (a ? -R : R) + d * Math.sin(r), y = Y[b] + (b ? -R : R) - d * Math.cos(r); return `<i class="voy-c" style="width:${long.toFixed(2)}px;transform:translate(${(x - long / 2).toFixed(2)}px,${(y - 21).toFixed(2)}px) rotateZ(${f}deg) rotateX(90deg)"></i>`; })).join('');
  v.innerHTML = `<div class="voy-s"><div class="voy-e"><i class="voy-o"></i><div class="voy-r"><div class="voy-n">
    <img class="voy-d" src="img/tel/dos.webp" width="601" height="1224" alt=""/>${c}<i class="voy-b g"></i><i class="voy-b d"></i><i class="voy-b h"></i><i class="voy-b b"></i>
    <div class="voy-f"><div class="tel-e">${clips.map(k => `<video data-clip="${k}" width="402" height="869" muted loop playsinline preload="none" tabindex="-1"></video>`).join('')}<i class="voy-l"></i></div><img src="img/tel/face.webp" width="601" height="1224" alt=""/></div>
  </div></div></div></div>`;
  const q = s => v.querySelector(s), films = {}; v.querySelectorAll('video').forEach(f => { f.muted = true; films[f.dataset.clip] = f; });
  return { el: v, r: q('.voy-r'), n: q('.voy-n'), s: q('.voy-s'), l: q('.voy-l'), ecran: q('.tel-e'), o: q('.voy-o'), films };
}

export function voyage({ gares, surGare, surPas }) {
  const clips = [...new Set(gares.flatMap(g => g.pas || [g.clip]))], T = telephone(clips); document.body.append(T.el);
  let A = [], plan = [], cle = '', la = '', ici = -1, etape = 0, f = 0;

  /* L'écran : un film pousse l'autre ; quand on voit le dos, on change d'un coup. */
  const montre = (k, net) => {
    if (k === la) return; const i = clips.indexOf(k), j = clips.indexOf(la); la = k; T.ecran.classList.toggle('net', !!net); if (net) T.ecran.getBoundingClientRect();
    clips.forEach((c, x) => { const v = T.films[c]; v.classList.toggle('la', x === i); v.classList.toggle('av', x !== i && (x === j ? j < i : x < i)); v.classList.toggle('ap', x !== i && (x === j ? j > i : x > i)); if (x !== i) v.pause(); });
    for (const c of clips.slice(Math.max(0, i - 1), i + 3)) T.films[c].poster ||= `clips/${c}.webp`; const v = T.films[k]; if (!v.src) v.src = `clips/${k}.mp4`; try { v.currentTime = 0; } catch (_) {} if (!document.hidden) v.play().catch(() => {});
    // Deux films d'avance au plus : un téléphone modeste ne garde pas dix vidéos ouvertes.
    const s = clips[i + 1]; if (s && !T.films[s].src) { T.films[s].src = `clips/${s}.mp4`; T.films[s].preload = 'auto'; }
    clips.forEach((c, x) => { const w = T.films[c]; if (Math.abs(x - i) > 2 && w.src) { w.removeAttribute('src'); w.preload = 'none'; w.load(); } });
  };
  document.addEventListener('visibilitychange', () => { const v = T.films[la]; if (v) document.hidden ? v.pause() : v.play().catch(() => {}); });

  /* Où est chaque place, et de quel défilement à quel défilement on y reste. */
  const mesure = () => {
    const R = document.documentElement, vh = R.clientHeight, vw = R.clientWidth, o = x => Array.isArray(x) ? x[vw > 900 ? 0 : 1] : x, sy = scrollY, max = Math.max(1, R.scrollHeight - innerHeight), P = [];
    for (const g of gares) {
      const n = document.querySelector(g.q), r = n?.getBoundingClientRect(); if (!r || !r.width) continue; const w = r.width / L, x = r.left + r.width / 2;
      if (g.colle) {
        const st = n.closest(g.colle.filter(q => n.closest(q) && getComputedStyle(n.closest(q)).position === 'sticky')[0]), z = document.querySelector(g.piste).getBoundingClientRect(), s = st.getBoundingClientRect(), top = parseFloat(getComputedStyle(st).top) || 0, y = top + r.top - s.top + r.height / 2, a = z.top + sy - top;
        const b = Math.max(a + 10, z.bottom + sy - top - st.offsetHeight); P.push({ g, x, w, Y: y + b, y: s => y - Math.max(0, s - b), a, b, v: 0, h: H * w });
      } else { const Y = r.top + sy + r.height / 2; P.push({ g, x, w, Y, y: s => Y - s, a: Y - o(g.de) * vh, b: Y - o(g.a) * vh, v: -1, h: H * w }); }
    }
    P[0].a = 0; P[0].b = Math.max(.03 * vh, P[0].b); const F = P.at(-1); F.a = Math.min(F.a, max - 8); F.b = max;
    for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1]; q.m = (typeof q.g.vol === 'function' ? q.g.vol(vw <= 900) : q.g.vol) || {}; q.saut = !q.m.direct && q.a - p.b > (vw > 900 ? 1.65 : 1.25) * vh; if (!q.saut && q.a - p.b < .34 * vh) { const m = (p.b + q.a) / 2; p.b = Math.max(p.a + 2, m - .17 * vh); q.a = Math.max(p.b + .3 * vh, m + .17 * vh); q.b = Math.max(q.b, q.a + 2); } }
    return { P, vh, vw, max };
  };
  const trajet = ({ P, vh, vw, max }) => {
    const K = [], pose = (s, x, y, k, r, o = 1) => K.push({ s: Math.max(s, K.length ? K.at(-1).s + .01 : 0), x, y, k, r, o });
    P.forEach((p, i) => {
      const r = p.g.r, q = P[i + 1]; pose(p.a, p.x, p.y(p.a), p.w, r); if (p.b > p.a) pose(p.b, p.x, p.y(p.b), p.w, r); if (!q) return; const r2 = q.g.r, m = q.m, A2 = q.a;
      if (!q.saut) for (let j = 1, N = 22; j < N; j++) {
        const t = j / N, e = doux(t), b = Math.sin(Math.PI * t), D = A2 - p.b, s = p.b + D * t;
        pose(s, mix(p.x, q.x, e) + b * (m.x || 0) * vw, herm(p.y(p.b), q.y(A2), p.v * D, q.v * D, t) + b * (m.y || 0) * vh, mix(p.w, q.w, e) * (1 + (m.k ?? .1) * b), [mix(r[0], r2[0], e) + b * (m.rx || 0), mix(r[1], r2[1], e), mix(r[2], r2[2], e) + b * (m.rz || 0)]);
      } else {
        // Trop loin : il sort avec sa section, et revient par le côté.
        const sx = Math.max(p.b + 1, p.Y + p.h / 2 + 60), D = .62 * vh, si = Math.max(sx + 4, A2 - D), l = q.w * L, cote = (m.cote || 1) > 0 ? vw + l * .75 : -l * .75, t0 = [r2[0] + 14, r2[1] - 150 * (m.cote || 1), r2[2] + 16 * (m.cote || 1)];
        pose(sx, p.x, p.y(sx), p.w, r); pose(sx + 1, p.x, p.y(sx + 1), p.w, r, 0); pose(si - 1, cote, q.y(si - 1), q.w, t0, 0); pose(si, cote, q.y(si), q.w, t0);
        for (let j = 1, N = 14; j < N; j++) { const t = j / N, e = sort(t), s = si + (A2 - si) * t; pose(s, mix(cote, q.x, e), q.y(s) + (1 - e) * .1 * vh, q.w * (1 + .12 * Math.sin(Math.PI * t)), t0.map((n, x) => mix(n, r2[x], e))); }
      }
    });
    return K.filter((k, i) => !i || k.s > K[i - 1].s);
  };
  const angle = a => ((a + 180) % 360 + 360) % 360 - 180;

  const refait = () => {
    const M = mesure(), c = JSON.stringify([M.vh, M.vw, M.max, M.P.map(p => [Math.round(p.x), Math.round(p.a), Math.round(p.b), p.w.toFixed(3)])]); if (c === cle) return; cle = c; plan = M.P; plan.vh = M.vh;
    const K = trajet(M), fin = K.at(-1).s, o = K.map(k => entre(k.s / fin)), tl = natif && new ScrollTimeline({ source: document.documentElement, axis: 'block' });
    const joue = (el, img, long = fin) => { const a = el.animate(img, tl ? { timeline: tl, fill: 'both', rangeStart: '0px', rangeEnd: `${long}px` } : { duration: long, fill: 'both' }); if (!tl) a.pause(); return a; };
    const vieux = A; A = [
      joue(T.el, K.map((k, i) => ({ offset: o[i], opacity: k.o, transform: `translate3d(${(k.x - L / 2).toFixed(2)}px,${(k.y - H / 2).toFixed(2)}px,0) scale(${k.k.toFixed(4)})` }))),
      joue(T.r, K.map((k, i) => ({ offset: o[i], transform: `rotateX(${k.r[0].toFixed(2)}deg) rotateY(${k.r[1].toFixed(2)}deg) rotateZ(${k.r[2].toFixed(2)}deg)` }))),
      // L'ombre se resserre quand le téléphone tourne.
      joue(T.o, K.map((k, i) => ({ offset: o[i], transform: `scale(${Math.max(.2, Math.abs(Math.cos(k.r[1] * Math.PI / 180))).toFixed(3)},${Math.max(.2, Math.abs(Math.cos(k.r[0] * Math.PI / 180))).toFixed(3)})` }))),
      joue(T.l, K.map((k, i) => ({ offset: o[i], transform: `translateX(${entre(angle(k.r[1]) * 3.1 + angle(k.r[0]), -135, 135).toFixed(1)}%)` })))
    ];
    // Au marché, la photo s'ouvre depuis le téléphone, puis se referme sur lui.
    const m = plan.find(p => p.g.nom === 'main');
    if (m) {
      const z = document.querySelector('.main-p'), Z = z.getBoundingClientRect(), g = document.querySelector(m.g.q).getBoundingClientRect(), e = g.width * .012, i = [g.top - Z.top + e, Z.right - g.right + e, Z.bottom - g.bottom + e, g.left - Z.left + e].map(n => Math.max(0, n).toFixed(1) + 'px').join(' ');
      const ferme = `inset(${i} round ${(g.width * .145).toFixed(1)}px)`, ouvert = `inset(0px 0px 0px 0px round ${M.vw > 900 ? '0px 0px 110px 0px' : '34px'})`, S = plan[plan.indexOf(m) + 1], sort = S && !S.saut, d = Math.min(.3 * M.vh, (m.b - m.a) * .42), x = [[0, ferme, 0], [m.a - .05 * M.vh, ferme, 0], [m.a, ferme, 1], [m.a + d, ouvert, 1]];
      if (sort) x.push([m.b - d, ouvert, 1], [m.b - 4, ferme, 1], [m.b + .05 * M.vh, ferme, 0]); x.push([fin, sort ? ferme : ouvert, sort ? 0 : 1]);
      A.push(joue(z, x.map(([s, c, o]) => ({ offset: entre(s / fin), clipPath: c, opacity: o }))));
    }
    vieux.forEach(a => a.cancel()); suit(true);
  };

  const suit = force => {
    const s = scrollY; if (!natif) A.forEach(a => { a.currentTime = s; });
    let i = 0; for (let k = 1; k < plan.length; k++) { const p = plan[k - 1], q = plan[k]; if (s >= (q.saut ? q.a - .7 * plan.vh : (p.b + q.a) / 2)) i = k; }
    const p = plan[i]; if (!p) return; const pose = s >= p.a - 2 && s <= p.b + 2;
    const plat = pose && p.g.r.every(r => r % 360 === 0); if (plat !== T.plat) T.el.classList.toggle('plat', T.plat = plat);
    if (p.g.pas) { const e = entre((s - p.a) / (p.b - p.a)), n = Math.min(p.g.pas.length - 1, Math.floor(e * p.g.pas.length)); surPas?.(n, e, p.g.nom); if (i !== ici || n !== etape || force) { const sens = n > etape ? -1 : 1; if (i === ici && n !== etape) secoue(sens); montre(p.g.pas[n], i !== ici); etape = n; } }
    else if (i !== ici || force) montre(p.g.clip, i !== ici && ici >= 0 && !p.m?.pousse);
    if (i !== ici) { ici = i; surGare?.(p.g.nom); }
  };
  const secoue = s => T.n.animate([{ transform: 'none' }, { transform: `rotateY(${s * 17}deg) rotateX(3deg) translateY(-8px)`, offset: .3, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: `rotateY(${s * -4}deg)`, offset: .7 }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)' });
  const im = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => suit()); };
  addEventListener('scroll', im, { passive: true });
  let g = 0; const plus = () => { cancelAnimationFrame(g); g = requestAnimationFrame(refait); }; addEventListener('resize', plus); new ResizeObserver(plus).observe(document.body); document.fonts?.ready.then(plus); addEventListener('load', plus);
  refait();
  if (location.hostname === '127.0.0.1') window.__voy = { plan: () => plan.map(p => ({ nom: p.g.nom, q: p.g.q, a: p.a, b: p.b, w: p.w, saut: p.saut })) };
  return { T, secoue, pas: (n, nom) => { const p = plan.find(p => p.g.nom === nom); return p.a + (p.b - p.a) * (n + .5) / p.g.pas.length; }, montre: (nom, clip, sens = 1) => { const x = gares.find(g => g.nom === nom); x.clip = clip; if (plan[ici]?.g.nom === nom) { montre(clip); T.n.animate([{ transform: 'none' }, { transform: `translateY(-9%) rotateZ(${sens * 4}deg) rotateY(${sens * -14}deg)`, offset: .34, easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: `translateY(1.5%) rotateZ(${sens * -1}deg)`, offset: .72 }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.2,.8,.3,1)' }); } } };
}
