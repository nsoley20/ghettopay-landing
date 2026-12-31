// Le site : la flèche du logo relie tout, et les téléphones montrent l'app filmée.
import { Fleche, doux } from './fleche.js';
import { voyage } from './voyage.js';
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const petit = matchMedia('(max-width:900px)'), entre = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

window.__site = 1;

/* Titres : chaque mot monte de sa ligne. Le lecteur d'écran lit la phrase entière. */
const MV = document.documentElement.classList.contains('mv');
const mots = (h, d = 0) => {
  const t = h.textContent.trim().split(/ +/); h.setAttribute('aria-label', h.textContent.replace(/\u00a0/g, ' ').trim()); h.classList.add('mots'); h.style.setProperty('--d', d + 'ms');
  h.replaceChildren(...t.flatMap((m, i) => { const a = document.createElement('span'), b = document.createElement('span'); a.className = 'mot'; a.setAttribute('aria-hidden', 'true'); a.style.setProperty('--i', i); b.textContent = m; a.append(b); return i ? [' ', a] : [a]; }));
};
if (MV) {
  const vue = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); vue.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('main h1,main h2:not(.doc h2)').forEach(h => { mots(h, h.tagName === 'H1' ? 260 : 0); if (h.tagName !== 'H1') vue.observe(h); });
  const g = q => $$(q).forEach(p => [...p.children].forEach((n, i) => { n.style.setProperty('--i', i); n.classList.add('mo'); vue.observe(n); }));
  $$('.doc-h .lead,.doc-kicker,.tete>p,.mar-t>p,.mar-t>.or,.sec-t>div,.sec-t>p,.tarifs,.sans,.fin p,.fin .cta').forEach(n => { n.classList.add('mo'); vue.observe(n); }); g('.faits'); g('.faq-l'); g('.summary');
  // La brume se repose quand on ne la voit pas.
  const rep = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('dort', !e.isIntersecting))); $$('.br').forEach(b => rep.observe(b));
}
/* Lever de rideau : dès que les lettres du titre sont prêtes, une seconde au plus. */
const pret = new Promise(ok => { const f = () => requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.classList.add('pret'); $('main h1')?.classList.add('vu'); ok(); })); if (!MV) return f(); Promise.race([document.fonts.load("italic 400 60px 'Instrument Serif'", 'Envoie').catch(() => {}), new Promise(r => setTimeout(r, 800))]).then(f); });

/* Navigateur sans animation liée au défilement : même mouvement, calculé ici. */
if (!RM && !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
  let f = 0;
  const suit = () => $$('.sd').forEach(n => {
    const c = getComputedStyle(n), tl = c.getPropertyValue('--tl').trim(), [m, a, , b] = c.getPropertyValue('--ra').trim().split(/\s+/); if (!m) return;
    const z = tl.startsWith('view') ? n.closest('li') : n.closest(`[data-tl=${tl.slice(2)}]`) || $(`[data-tl=${tl.slice(2)}]`), r = z.getBoundingClientRect(), H = innerHeight;
    const p = tl.startsWith('view') ? (innerWidth - r.left) / (innerWidth + r.width) : m === 'cover' ? (H - r.top) / (H + r.height) : m === 'entry' ? (H - r.top) / Math.min(H, r.height) : -r.top / r.height;
    n.style.setProperty('--k', entre((p * 100 - parseFloat(a)) / (parseFloat(b) - parseFloat(a))));
  });
  const im = () => { cancelAnimationFrame(f); f = requestAnimationFrame(suit); }; addEventListener('scroll', im, { passive: true, capture: true }); addEventListener('resize', im); setTimeout(suit); setTimeout(suit, 500);
}

/* Tout ce qui suit la page passe par ici : une seule lecture par image. */
const fil = [], auFil = f => { fil.push(f); f(scrollY); }; { let a = 0; const va = () => { a = 0; const y = scrollY; fil.forEach(f => f(y)); }; addEventListener('scroll', () => { a ||= requestAnimationFrame(va); }, { passive: true }); }

/* La place d'un élément dans la page, relue seulement quand la page change de taille. */
const places = new Map(), place = n => places.get(n) || (() => { const r = n.getBoundingClientRect(), p = { y: r.top + scrollY, h: r.height }; places.set(n, p); return p; })();
new ResizeObserver(() => { places.clear(); fil.forEach(f => f(scrollY)); }).observe(document.body);

/* Le voyage : un seul téléphone, de la première section à la dernière. */
const auPas = {}; let auQuai = null;
const V = MV && $('.accueil .hero') ? voyage({
  surPas: (n, e, nom) => auPas[nom]?.(n, e), surGare: n => auQuai?.(n),
  gares: [
    { nom: 'hero', q: '.t34 .gare', clip: 'accueil', r: [4, -30, 2.5], de: 1, a: [.5, .5] },
    { nom: 'fon', q: '.fon-tel .tel', pas: $$('.pas li').map(n => n.dataset.clip), colle: ['.fon-s'], piste: '.fon-g', r: [0, 360, 0], vol: p => ({ x: p ? .62 : .05, k: p ? -.12 : .1, rz: 7 }) },
    { nom: 'main', q: '.main-i .gare', clip: 'marchand', r: [-360, 360, 0], de: [.66, .64], a: [.16, .3], vol: p => ({ k: .16, rz: -16, x: p ? .1 : 0 }) },
    { nom: 'lieux', q: '.lx-s .gare', pas: $$('.lx-l li').map(n => n.dataset.clip), colle: ['.lx-s'], piste: '.lx-g', r: [-358, 710, 2], vol: p => ({ x: p ? .3 : .06, k: .06, rz: 9, cote: 1 }) },
    { nom: 'fra', q: '.fra .gare', clip: 'envoyer', r: [-356, 1064, 3], de: [.62, .66], a: [.24, .24], vol: p => ({ k: .08, rz: 8, x: p ? .6 : .04 }) },
    { nom: 'sec', q: '.sec-tel .gare', clip: 'codei', r: [-355, 1098, -3], de: [.62, .6], a: [.34, .34], vol: { direct: 1, k: 0 } },
    { nom: 'faq', q: '.faq .gare', clip: 'aide', r: [-357, 1422, 2], de: .66, a: .4, vol: { k: .06, rz: -8, x: -.3 } },
    { nom: 'fin', q: '.fin .gare', clip: 'accueil', r: [-356, 1770, 2.5], de: .62, a: 0, vol: { k: .1, rz: 8, cote: 1 } }
  ]
}) : null;

/* Compteur : une colonne de chiffres par rang, en partant de la droite. */
const roue = el => {
  const lu = document.createElement('span'), vu = document.createElement('span'), cols = []; lu.className = 'lu'; vu.className = 'roue-v'; vu.setAttribute('aria-hidden', 'true'); el.classList.add('roue'); el.replaceChildren(lu, vu);
  // DM Sans n'a pas de chiffres de largeur fixe : chaque colonne prend la largeur du chiffre montré.
  let L = []; const mesure = () => { const s = document.createElement('span'), t = parseFloat(getComputedStyle(el).fontSize); s.style.cssText = 'position:absolute;visibility:hidden;white-space:pre'; s.innerHTML = [...'0123456789'].map(x => `<span style="display:inline-block;font-size:1em">${x}</span>`).join(''); vu.append(s); L = [...s.children].map(x => x.getBoundingClientRect().width / t); s.remove(); cols.forEach(n => { if (n.r) n.style.width = L[n.c] + 'em'; }); };
  mesure(); document.fonts?.ready.then(mesure);
  return txt => {
    if (lu.textContent === txt) return; lu.textContent = txt; const c = [...txt].reverse();
    c.forEach((ch, i) => {
      let n = cols[i]; const d = /\d/.test(ch); if (!n) { n = cols[i] = document.createElement('span'); n.className = 'rc'; n.style.setProperty('--i', i); vu.prepend(n); }
      if (!d) { n.r = null; n.style.width = ''; n.textContent = ch; return; }
      if (!n.r) { n.innerHTML = '<i>' + [...'0123456789'].map(x => `<span>${x}</span>`).join('') + '</i>'; n.r = n.firstChild; n.r.getBoundingClientRect(); }
      n.c = +ch; n.style.width = L[n.c] + 'em'; n.r.style.transform = `translateY(${-ch * 10}%)`;
    });
    while (cols.length > c.length) cols.pop().remove();
  };
};

/* Un élément qui monte encore est mesuré là où il va s'arrêter. */
const monte = n => parseFloat(getComputedStyle(n).translate.split(' ')[1]) || 0;

/* Menu */
const haut = $('#haut'), menu = $('#menu');
if (haut) { const acc = document.body.classList.contains('accueil'); let la = null; auFil(y => { const p = y > 24 || !acc; if (p !== la) haut.classList.toggle('plein', la = p); }); }
if (menu) { const b = $('.haut .menu-b'); b.onclick = () => { menu.showModal(); b.setAttribute('aria-expanded', 'true'); }; menu.addEventListener('close', () => b.setAttribute('aria-expanded', 'false')); menu.addEventListener('click', e => { if (e.target.closest('[data-ferme],nav a')) menu.close(); }); }

/* Un film ne se charge et ne joue que lorsqu'on le voit. */
const film = v => { if (!v.src && v.dataset.clip) { v.src = `clips/${v.dataset.clip}.mp4`; } if (!RM) v.play().catch(() => {}); };
const oeil = new IntersectionObserver(l => l.forEach(e => { const v = e.target; v.dataset.vu = e.isIntersecting ? 1 : ''; if (e.isIntersecting && v.dataset.attend !== '1') film(v); else v.pause(); }), { threshold: .25 });
const veille = v => { v.muted = true; oeil.observe(v); };

/* Écran incliné : les quatre coins mesurés sur la photo du téléphone. */
function incline(v, w, h, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
  v.style.transform = `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1]})`;
}
const t34 = $('.t34');
if (t34) {
  const v = t34.querySelector('video'), pose = () => { const e = t34.offsetWidth / 351, m = 1.5; incline(v, 402, 869, [[50 - m, 8 - m], [340 + m, 87.3 - m], [340 + m, 964 + m], [50 - m, 964 + m]].map(p => p.map(n => n * e))); };
  if (!V) { pose(); new ResizeObserver(pose).observe(t34); veille(v); }
}

/* Un reflet parcourt la flèche de temps en temps, tant qu'on la voit. */
const reflet = (F, svg, tous = 6500) => {
  if (RM) return; let vu = false; const N = 7;
  // Sept traits superposés, du plus long au plus court : un bord doux sans flou à calculer.
  const E = Array.from({ length: N }, () => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.classList.add('fl-e'); F.h.before(e); return e; });
  new IntersectionObserver(l => vu = l[0].isIntersecting).observe(svg);
  const va = () => { if (!vu || document.hidden || F.k < .99) return; const L = F.tot, g = F.w * 15, d = F.t.getAttribute('d'); E.forEach((e, i) => { const s = g * (N - i) / N, m = (g - s) / 2; e.setAttribute('d', d); e.setAttribute('stroke-width', F.w); e.setAttribute('stroke-dasharray', `${s} ${L + g * 2}`); e.animate([{ strokeDashoffset: g - m, opacity: .2 }, { strokeDashoffset: -L - m, opacity: .2 }], { duration: 1350, easing: 'cubic-bezier(.45,.1,.45,1)' }).finished.then(() => e.setAttribute('d', '')).catch(() => {}); }); };
  setInterval(va, tous); return va;
};

/* Héros : la flèche part du bord, fait demi-tour et passe derrière le téléphone. */
const trace = (svg, F, pts, ms, retard) => { let vu = 0; const f = () => { const p = pts(); if (!p) return; F.trace(p[0], p[1]); if (!vu) { vu = 1; F.pose(RM ? 1 : 0); if (!RM) setTimeout(() => F.va(1, ms, doux), retard); } }; new ResizeObserver(f).observe(svg); document.fonts?.ready.then(f); f(); };
const h1 = $('.fl-hero'), Fh = h1 && new Fleche(h1);
if (h1) trace(h1, Fh, () => {
  const z = h1.getBoundingClientRect(), t = $('.hero-t').getBoundingClientRect(), p = t34.getBoundingClientRect(), W = z.width, e = p.top > t.bottom - 40;
  const w = entre(W * .017, 11, 24), y = e ? p.top - z.top + p.height * .3 : Math.min(z.height - 60, $('.ops').getBoundingClientRect().bottom - monte($('.ops')) - z.top + 74), h = w * 4.2, c = e ? (p.left - z.left) + p.width * .5 : t.left - z.left + (p.left - t.left) * .56, d = h * 1.75;
  return [[[-60, y], [c + d / 2, y], [c - d / 2, y - h], [W - (e ? 14 : Math.max(24, W * .035)), y - h]], w];
}, 1700, 1150);
if (h1 && V) {
  // Quand la pointe ressort derrière le téléphone, il encaisse le choc.
  const p0 = Fh.pose.bind(Fh), tel = V.T.n; let fait = false;
  Fh.pose = k => { p0(k); if (fait || !Fh.xy || k < .5) return; const r = t34.getBoundingClientRect(), z = h1.getBoundingClientRect(); if (Fh.xy[0] > r.right - z.left - r.width * .12) { fait = true; tel.animate([{ transform: 'none' }, { transform: 'translateX(2.6%) rotate(1.6deg)', offset: .22, easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: 'translateX(-.8%) rotate(-.6deg)', offset: .58 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' }); } };
  reflet(Fh, h1);
  // À la souris, les plans se décalent : la photo recule, le téléphone avance.
  if (matchMedia('(hover:hover) and (min-width:901px)').matches) { const f = $('.hero-f'), l = $('.br.loin'); let x = 0, y = 0, a = 0, b = 0, run = 0; const pas = () => { a += (x - a) * .07; b += (y - b) * .07; f.style.translate = `${-a * 12}px ${-b * 8}px`; l.style.translate = `${a * 18}px 0`; V.T.s.style.translate = `${a * 20}px ${b * 12}px`; run = Math.abs(x - a) + Math.abs(y - b) > .004 ? requestAnimationFrame(pas) : 0; }; const va = () => { run ||= requestAnimationFrame(pas); }; let la = 'hero'; $('.hero').addEventListener('pointermove', e => { if (la !== 'hero') return; x = e.clientX / innerWidth * 2 - 1; y = e.clientY / innerHeight * 2 - 1; va(); }); auQuai = n => { la = n; if (n !== 'hero') { x = y = 0; va(); } }; }
}

/* Fonctions : sur ordinateur la flèche descend avec la page, sur téléphone elle suit le doigt. */
const pas = $('.pas');
if (pas && V) {
  // Sur téléphone, le lien « L'application » mène à l'écran déjà posé de face.
  const S = $('#fonctions'), but = () => { S.style.scrollMarginTop = innerWidth <= 900 ? Math.round(S.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) - V.pas(0, 'fon')) + 'px' : ''; };
  new ResizeObserver(() => requestAnimationFrame(but)).observe(document.body);
  // Une scène fixe : la page défile, les écrans se poussent, la flèche avance.
  const li = [...pas.children], rail = $('.fl-rail'), F = new Fleche(rail, { piste: true }); let la = -1, k = 0; pas.removeAttribute('tabindex');
  li.forEach((n, i) => { const h = n.querySelector('h3'), b = document.createElement('button'), d = document.createElement('div'); b.type = 'button'; b.textContent = h.textContent; b.onclick = () => scrollTo({ top: V.pas(i, 'fon'), behavior: 'smooth' }); h.replaceChildren(b); d.append(n.querySelector('p')); n.append(d); });
  const pose = () => F.pose(.05 + k * .95);
  auPas.fon = (n, e) => { k = e; pose(); if (n === la) return; la = n; li.forEach((x, i) => { x.classList.toggle('la', i === n); x.classList.toggle('av', i < n); x.classList.toggle('ap', i > n); }); };
  const forme = () => { const W = rail.clientWidth, H = rail.clientHeight; if (!W) return; if (W > H * .5) { const w = entre(W * .02, 9, 16), h = Math.min(H * .34, W * .3), y = H / 2 + h / 2, c = W / 2; F.trace([[-30, y], [c + h * .8, y], [c - h * .8, y - h], [W - 6, y - h]], w); } else { const w = 13, c = H / 2; F.trace([[W * .28, 0], [W * .28, c + 26], [W * .78, c - 26], [W * .78, H - 4]], w); } pose(); };
  auPas.fon(0, 0); new ResizeObserver(forme).observe(rail);
} else if (pas) {
  const li = [...pas.children], rail = $('.fl-rail'), F = new Fleche(rail, { piste: true }), grand = $('.fon-tel .tel-e');
  li.forEach(n => {
    const c = n.dataset.clip, nom = n.querySelector('h3').textContent, faire = () => { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', width: 402, height: 869, poster: `clips/${c}.webp` }); v.dataset.clip = c; v.setAttribute('aria-label', 'L’écran ' + nom); return v; };
    const v = faire(); v.dataset.attend = '1'; grand.append(v); n.film = v; veille(v);
    const t = document.createElement('div'); t.className = 'tel sd'; t.innerHTML = '<div class="tel-e"></div><img src="img/tel/face.webp" width="601" height="1224" alt="" loading="lazy"/>'; const v2 = faire(); t.firstChild.append(v2); n.prepend(t); n.film2 = v2; veille(v2);
  });
  let la = -1; const secoue = s => { if (!RM && !petit.matches) grand.parentElement.animate([{ rotate: 'y 0deg' }, { rotate: `y ${s * 13}deg`, offset: .3, easing: 'cubic-bezier(.3,0,.2,1)' }, { rotate: `y ${s * -3}deg`, offset: .72 }, { rotate: 'y 0deg' }], { duration: 950, easing: 'cubic-bezier(.2,.7,.3,1)' }); };
  const montre = i => { if (i === la) return; if (la >= 0) secoue(i > la ? -1 : 1); la = i; li.forEach((n, k) => { n.classList.toggle('la', k === i); const v = n.film; v.classList.toggle('la', k === i); v.classList.toggle('av', k < i); v.classList.toggle('ap', k > i); v.dataset.attend = k === i ? '' : '1'; if (petit.matches) { if (k === i) film(n.film2); else n.film2.pause(); return; } if (k === i) { try { v.currentTime = 0; } catch (_) {} if (v.dataset.vu) film(v); } else v.pause(); }); };
  const forme = () => {
    const r = rail.getBoundingClientRect(), W = r.width, H = r.height; if (!W) return;
    if (petit.matches) { const w = 9, y = H * .72, h = H * .44, c = W / 2; F.trace([[-30, y], [c + 34, y], [c - 34, y - h], [W - 6, y - h]], w); }
    else { const w = 13, c = H / 2; F.trace([[W * .28, 0], [W * .28, c + 26], [W * .78, c - 26], [W * .78, H - 30]], w); }
    suit();
  };
  const suit = () => {
    if (petit.matches) { const m = pas.scrollWidth - pas.clientWidth, k = m > 0 ? pas.scrollLeft / m : 0; F.pose(.1 + entre(k) * .9); montre(Math.round(entre(k) * (li.length - 1))); }
    else { const r = pas.getBoundingClientRect(), y = innerHeight * .5; F.pose(entre((y - r.top) / r.height, .01)); montre(entre(Math.floor((y - r.top) / r.height * li.length), 0, li.length - 1)); }
  };
  let f = 0; const image = () => { cancelAnimationFrame(f); f = requestAnimationFrame(suit); };
  addEventListener('scroll', image, { passive: true }); pas.addEventListener('scroll', image, { passive: true }); new ResizeObserver(forme).observe(rail.parentElement); petit.addEventListener('change', () => { la = -1; forme(); });
  pas.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || !petit.matches) return; e.preventDefault(); li[entre(la + d, 0, li.length - 1)].scrollIntoView({ inline: 'center', block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); });
}
/* Chez les commerçants : la photo change en zigzag, le téléphone scanne le QR qu'on y voit. */
if (V) {
  const li = $$('.lx-l li'), P = $('.lx-p'); let la = -1;
  li.forEach((n, i) => { const f = document.createElement('figure'), m = n.querySelector('img'); f.innerHTML = '<b></b><span><i></i></span>'; m.decoding = 'async'; f.querySelector('i').append(m); P.append(f); const h = n.querySelector('h3'), b = document.createElement('button'), d = document.createElement('div'); b.type = 'button'; b.textContent = h.textContent; b.onclick = () => scrollTo({ top: V.pas(i, 'lieux'), behavior: 'smooth' }); h.replaceChildren(b); d.append(n.querySelector('p')); n.append(d); });
  auPas.lieux = n => { if (n === la) return; la = n; [li, [...P.children]].forEach(l => l.forEach((x, i) => { x.classList.toggle('la', i === n); x.classList.toggle('av', i < n); x.classList.toggle('ap', i > n); })); }; auPas.lieux(0);
  // La brume passe aussi devant le téléphone, et s'efface avant le bord.
  const b = $('.hero .br.pres'), c = b.cloneNode(true); c.classList.replace('pres', 'devant'); b.after(c); new IntersectionObserver(l => c.classList.toggle('dort', !l[0].isIntersecting)).observe(c);
}

$$(V ? '.sec-tel video' : '.main-i video,.sec-tel video').forEach(veille);

/* Le rideau : la section suivante monte en zigzag, tirée par la flèche. */
$$('.rid').forEach((z, n) => {
  const s = z.firstElementChild, F = new Fleche(s), P = document.createElementNS('http://www.w3.org/2000/svg', 'polygon'); P.setAttribute('fill', 'currentColor'); s.prepend(P);
  new ResizeObserver(() => { const W = z.clientWidth, H = z.clientHeight, w = entre(W * .015, 9, 20), y = H - w * 1.4, t = w * 1.8, d = (y - t) * .62, c = W * (n ? .6 : .4), p = [[c + d, y], [c - d, t]]; P.setAttribute('points', [[0, H + 2], [0, y], ...p, [W, t], [W, H + 2]].join(' ')); F.trace([[-40, y], ...p, [W - 14, t]], w); }).observe(z);
  if (RM) F.pose(1); else { const H = document.documentElement; let vh = H.clientHeight, der = -1; addEventListener('resize', () => { vh = H.clientHeight; }); auFil(y => { const p = place(z), t = p.y - y, k = entre((vh * .94 - t) / (vh * .66)); if (k !== der && t + p.h > -99) F.pose(der = k); }); }
});

/* Calculateur : même arrondi que l'application et le serveur
   (taux en millionièmes, moitié arrondie vers le haut). */
const amt = $('#amt');
if (amt) {
  const ORD = $$('input[name=op]').map(i => i.value), TX = { send: .015, payin: .025, payout: .02, merchant: .01, coffre: .02 }, frais = (a, t) => { const r = Math.round(t * 1e6); return a > 0 ? Math.floor((a * r + 500000) / 1e6) : 0; };
  // Part de l'opérateur sur un retrait : 1 % de la somme envoyée, pour que le montant tapé arrive entier.
  const partOp = a => { if (!(a > 0)) return 0; let g = Math.ceil(a * 1e6 / 99e4); while (g - Math.ceil(g / 100) < a) g++; return g - a; };
  const nb = n => new Intl.NumberFormat('fr-FR').format(n).replace(/\s/g, '\u00a0'), f = n => nb(n) + '\u00a0F', lu = () => Math.min(5000000, parseInt(amt.value.replace(/\D/g, ''), 10) || 0);
  const svg = $('.fl-calc'), F = new Fleche(svg, { piste: true }); let der = '', ouvert = RM, tard = 0; const R1 = roue($('#de-m')), R2 = roue($('#ve-m'));
  let forme; const calcule = () => {
    const op = $('input[name=op]:checked').value, a = lu(), A = f(a), o = op === 'payout' ? partOp(a) : 0, x = frais(a, TX[op] || 0) + o;
    const [q1, m1, q2, m2, n] = {
      send: ['Débité de ton solde', a + x, 'Ton proche reçoit', a, `Frais : ${f(x)} (1,5 %), ajoutés au montant. La personne reçoit exactement ce que tu as tapé.`],
      payin: ['Débité de ton Airtel ou Moov', a, 'Crédité sur GhettoPay', a - x, `Frais de l’opérateur : ${f(x)} (2,5 %), retirés du montant qui arrive sur ton solde.`],
      payout: ['Débité de ton solde', a + x, 'Reçu sur Airtel ou Moov', a, `Frais : ${f(x - o)} GhettoPay (2 %) et ${f(o)} opérateur (1 %). Pour retirer tout ton solde, garde de quoi les couvrir : avec ${f(a + x)}, tu retires ${A}.`],
      merchant: ['Débité de ton solde', a, 'Le commerçant reçoit', a - x, `Tu paies le prix affiché, sans frais. Le commerçant paie une commission de 1 % (${f(x)}).`],
      bill: ['Débité de ton solde', a, 'Ta facture est payée', a, 'Factures (SEEG…) et crédit téléphonique : tu paies le montant exact, rien de plus.'],
      coffre: ['Dans ton coffre', a, 'Revient sur ton solde', a - x, `Frais : ${f(x)} (2 %) si tu le casses avant la date. À la date que tu as choisie, il s’ouvre sans frais : les ${A} reviennent en entier.`]
    }[op];
    $('#de-q').textContent = q1; const neuf = op !== der && der; clearTimeout(tard); if (!ouvert) { R1(f(0)); R2(f(0)); } else { R1(f(m1)); if (neuf && !RM) tard = setTimeout(() => R2(f(m2)), 620); else R2(f(m2)); } $('#ve-q').textContent = q2; $('#note').textContent = n; forme?.(); $$('.vite button').forEach(b => b.toggleAttribute('data-la', +b.dataset.v === a));
    if (op !== der && der) { F.pose(0); F.va(1, 900, doux); if (der !== '-') V?.montre('fra', { send: 'envoyer', payin: 'transfert', payout: 'transfert', merchant: 'marchand', bill: 'accueil', coffre: 'coffre' }[op], ORD.indexOf(op) > ORD.indexOf(der) ? 1 : -1); } der = op;
  };
  forme = () => { const W = svg.clientWidth, H = svg.clientHeight; if (!W) return; const w = entre(W * .018, 9, 17), a = $('.de').offsetWidth + 26, b = W - $('.vers').offsetWidth - 24, y1 = H - 20, y2 = 24, l = entre((y1 - y2) * .62, 40, W * .24), c = W < 560 ? W / 2 : (a + b) / 2; F.trace([[W < 560 ? 4 : a, W < 560 ? H * .5 + (y1 - y2) * .17 : y1 - 6], [c + l, W < 560 ? H * .5 + (y1 - y2) * .17 : y1 - 6], [c - l, W < 560 ? H * .5 - (y1 - y2) * .13 : y2 + 6], [W < 560 ? W - 4 : b, W < 560 ? H * .5 - (y1 - y2) * .13 : y2 + 6]], w); };
  F.pose(RM ? 1 : 0); new ResizeObserver(forme).observe(svg);
  if (!RM) new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); ouvert = true; der = '-'; calcule(); } }, { threshold: .6 }).observe(svg);
  amt.addEventListener('input', () => { const n = lu(), fin = amt.value.length - amt.selectionStart; amt.value = n ? nb(n) : ''; try { amt.setSelectionRange(amt.value.length - fin, amt.value.length - fin); } catch (_) {} calcule(); });
  $$('input[name=op]').forEach(r => r.addEventListener('change', () => { calcule(); r.nextElementSibling.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' }); }));
  $$('.vite button').forEach(b => b.addEventListener('click', () => { amt.value = nb(+b.dataset.v); calcule(); }));
  calcule();
}

/* Dernière section : la flèche s'avance avec la page et montre le bouton. */
const ff = $('.fl-fin');
if (ff) {
  const F = new Fleche(ff), avance = (y = scrollY) => { const p = place(ff), vh = innerHeight, t = p.y - y; if (t < vh + 200) F.pose(RM ? 1 : entre((vh - t - 60) / (Math.min(p.h, vh) * .9))); };
  const forme = () => { const z = ff.getBoundingClientRect(), b0 = $('.fin .or').getBoundingClientRect(), m = monte($('.fin .cta')), b = { top: b0.top - m, bottom: b0.bottom - m, left: b0.left, right: b0.right, height: b0.height }, W = z.width, w = entre(W * .016, 10, 22), y = b.top - z.top + b.height / 2, h = petit.matches ? 78 : 150, x = b.right - z.left + 14, c = Math.min(W - w * 3, petit.matches ? W - 30 : x + (W - x) * .5); if (petit.matches) F.trace([[W + 40, b.bottom - z.top + 74], [W * .3, b.bottom - z.top + 74], [W * .72, b.bottom - z.top + 34], [b.left - z.left + 34, b.bottom - z.top + 34]], w); else F.trace([[W + 60, y - h], [c - h * .7, y - h], [c + h * .7, y], [x, y]], w); avance(); };
  new ResizeObserver(forme).observe(ff); document.fonts?.ready.then(forme); auFil(avance);
}

/* Pages de texte : le sommaire suit la lecture, la flèche souligne le titre. */
const toc = $$('.toc a');
if (toc.length) {
  const T = toc.map(a => document.getElementById(a.hash.slice(1))); let f = 0;
  const suit = () => { let k = 0; T.forEach((h, i) => { if (h && h.getBoundingClientRect().top < innerHeight * .35) k = i; }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 40) k = T.length - 1; toc.forEach((a, i) => { a.classList.toggle('la', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); };
  addEventListener('scroll', () => { cancelAnimationFrame(f); f = requestAnimationFrame(suit); }, { passive: true }); suit();
}
const fd = $('.fl-doc');
if (fd) trace(fd, new Fleche(fd), () => { const W = fd.clientWidth, H = fd.clientHeight, w = entre(W * .013, 9, 18), h = w * 3.6, c = petit.matches ? W * .55 : W * .7, y = H - (petit.matches ? 92 : 128); return [[[-40, y], [c + h, y], [c - h, y - h], [W - 22, y - h]], w]; }, 1500, 300);
