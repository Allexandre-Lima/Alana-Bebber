// Movimento do herbário (GSAP). Ideia: tudo é colocado no papel por uma mão leve.
// Regras (Emil + Choreograph):
// - um protagonista por cena; o resto acompanha ou fica parado;
// - entradas com ease-out forte e só uma vez; ações frequentes (filtros, ampliar) abaixo de 300 ms;
// - só transform, opacity, clip-path, filter curto e o desenho do SVG;
// - nada bloqueia o clique; com "reduzir movimento", tudo aparece no lugar.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText, CustomEase);
CustomEase.create('out', '.23,1,.32,1');
CustomEase.create('place', '.16,1,.3,1');
CustomEase.create('hand', '.45,.05,.35,1'); // ritmo de quem desenha: começa e termina com calma

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

export function initMotion() {
  // Topo ganha uma linha de base quando a página rola.
  ScrollTrigger.create({ start: 12, end: 'max', toggleClass: { targets: '.top', className: 'scrolled' } });
  if (reduced()) return;

  cover();
  inkWords();
  specimens();
  lightHand();
  growth();
  priceTag();
  envelope();
  petals();
  if (fine()) inkTrail();

  // Coleção: cada espécime pousa quando chega, sem atrasar o clique.
  ScrollTrigger.batch('.sheet-grid li', { start: 'top 94%', once: true,
    onEnter: (els) => gsap.from(els, { opacity: 0, y: 26, rotation: 2.5, duration: 0.9, ease: 'place', stagger: 0.05, overwrite: true }) });

  addEventListener('load', () => ScrollTrigger.refresh());
}

/* Folha de rosto: o título assenta como tinta, o lírio se desenha, a foto é colocada e só então a fita prende. */
function cover() {
  const title = new SplitText('.cover-title', { type: 'lines' });
  const lily = document.querySelector('.lily');
  const tl = gsap.timeline({ defaults: { ease: 'out' } });
  tl.from('.cover-label', { opacity: 0, duration: 0.6 }, 0)
    .from(title.lines, { opacity: 0, y: 18, filter: 'blur(10px)', duration: 1.1, stagger: 0.14 }, 0.05)
    .from('.cover-hand', { clipPath: 'inset(0 100% 0 0)', duration: 0.95, ease: 'hand' }, 0.55)
    .from('.cover-lede', { opacity: 0, y: 10, duration: 0.7 }, 0.75)
    .from('.women', { opacity: 0, y: 8, duration: 0.6 }, 0.86)
    .from('.cover-cta', { opacity: 0, y: 6, duration: 0.6 }, 0.94);
  // Lírio: caule, folhas, botão e pétalas em sequência (causa e efeito), como uma mão desenhando.
  const q = (s) => lily.querySelectorAll(s);
  tl.from(q('.stem'), { drawSVG: 0, duration: 1.1, ease: 'hand' }, 0.1)
    .from(q('.leaf, .leaf + .ln-thin'), { drawSVG: 0, duration: 0.9, ease: 'hand', stagger: 0.12 }, 0.45)
    .from(q('.branch, .bud, .bud ~ .ln-thin'), { drawSVG: 0, duration: 0.8, ease: 'hand' }, 0.6)
    .from(q('.petal'), { drawSVG: 0, duration: 0.85, ease: 'hand', stagger: { each: 0.09 } }, 0.8)
    .from(q('g .ln-thin'), { drawSVG: 0, duration: 0.6, ease: 'hand', stagger: 0.05 }, 1.2)
    .from(q('.st'), { drawSVG: 0, duration: 0.5, ease: 'hand', stagger: 0.04 }, 1.35)
    .from(q('.anther'), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%', duration: 0.4, stagger: 0.04 }, 1.6);
  // A foto pousa (protagonista visual), a fita vem logo depois, a anotação por último.
  tl.from('.spec-hero', { opacity: 0, y: 46, rotation: 3, duration: 1.1, ease: 'place' }, 0.35)
    .from('.spec-hero .tape', { opacity: 0, scaleX: 0.5, duration: 0.35, stagger: 0.08 }, 1.05)
    .from('.spec-hero figcaption', { opacity: 0, duration: 0.5 }, 1.25)
    .from('.note-fav', { clipPath: 'inset(0 100% 0 0)', duration: 0.8, ease: 'hand' }, 1.35);
}

/* Títulos e textos de capítulo: palavras assentam no papel, como tinta secando. */
function inkWords() {
  gsap.utils.toArray('[data-ink]').forEach((el) => {
    const split = new SplitText(el, { type: 'words', wordsClass: 'w' });
    const n = split.words.length;
    gsap.from(split.words, { opacity: 0, y: 10, filter: 'blur(8px)', duration: 0.85, ease: 'out',
      stagger: Math.min(0.045, 0.5 / n), scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
  });
}

/* Espécimes: a foto é colocada (desce girando um pouco) e a fita prende em seguida. Grupos em onda. */
function specimens() {
  const groups = new Map();
  gsap.utils.toArray('[data-spec]').forEach((el) => {
    const p = el.closest('.pressed, .studio, .flash') || el;
    if (!groups.has(p)) groups.set(p, []);
    groups.get(p).push(el);
  });
  const offs = [0, 0.12, 0.2, 0.26];
  groups.forEach((els, p) => {
    els.forEach((el, i) => {
      gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 78%', once: true }, delay: offs[Math.min(i, 3)] })
        .from(el, { opacity: 0, y: 56, rotation: '+=4', duration: 1.1, ease: 'place' }, 0)
        .from(el.querySelectorAll('.tape'), { opacity: 0, scaleX: 0.5, duration: 0.35, stagger: 0.08 }, 0.65)
        .from(el.querySelectorAll('figcaption'), { opacity: 0, duration: 0.5 }, 0.8);
    });
  });
  gsap.utils.toArray('.aside').forEach((el) => gsap.from(el, { clipPath: 'inset(0 100% 0 0)', duration: 1, ease: 'hand',
    scrollTrigger: { trigger: el, start: 'top 80%', once: true } }));
  // Paralaxe muito leve nas fotos soltas da página "mão leve" (decoração presa à rolagem).
  [['.s-a', -24], ['.s-b', 30], ['.s-c', -40]].forEach(([s, d]) => {
    gsap.fromTo(s, { y: -d / 2 }, { y: d / 2, ease: 'none', scrollTrigger: { trigger: '.pressed', start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* "mão leve": escrito uma vez; depois as letras flutuam perto do cursor (ou balançam com a rolagem, no celular). */
function lightHand() {
  const el = document.getElementById('leve');
  const split = new SplitText(el, { type: 'chars', charsClass: 'ch' });
  gsap.from(el, { clipPath: 'inset(-20% 100% -20% 0)', duration: 1.6, ease: 'hand', scrollTrigger: { trigger: el, start: 'top 80%', once: true } });
  const ys = split.chars.map((c) => gsap.quickTo(c, 'y', { duration: 0.9, ease: 'out' }));
  const rs = split.chars.map((c) => gsap.quickTo(c, 'rotation', { duration: 1.1, ease: 'out' }));
  if (fine()) {
    let rects = [];
    const measure = () => { rects = split.chars.map((c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); };
    el.addEventListener('pointerenter', measure);
    addEventListener('scroll', () => { rects = []; }, { passive: true });
    el.addEventListener('pointermove', (e) => {
      if (!rects.length) measure();
      rects.forEach(([cx, cy], i) => {
        const d = Math.hypot(e.clientX - cx, e.clientY - cy);
        const f = Math.max(0, 1 - d / 220);
        ys[i](-22 * f * f); rs[i]((e.clientX < cx ? 6 : -6) * f);
      });
    });
    el.addEventListener('pointerleave', () => split.chars.forEach((_, i) => { ys[i](0); rs[i](0); }));
  } else {
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: (self) => {
      const v = gsap.utils.clamp(-1, 1, self.getVelocity() / 2400);
      split.chars.forEach((_, i) => { rs[i](v * (i % 2 ? 5 : -4)); ys[i](-Math.abs(v) * 10 * ((i % 3) + 1) / 3); });
    } });
  }
}

/* Da semente à flor: o caule cresce com a rolagem (scrub) e cada botão abre quando o caule chega nele. */
function growth() {
  gsap.from('#stalk-path', { drawSVG: 0, ease: 'none', scrollTrigger: { trigger: '.growth', start: 'top 70%', end: 'bottom 75%', scrub: 0.6 } });
  gsap.utils.toArray('.steps li').forEach((li) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 66%', once: true } });
    tl.from(li.querySelector('.bud'), { scale: 0.35, rotation: -50, opacity: 0, duration: 0.9, ease: 'place' }, 0)
      .from(li.querySelectorAll('.bud i'), { scaleY: 0.4, duration: 0.8, ease: 'place', stagger: 0.04 }, 0.1)
      .from(li.querySelectorAll('b, span:not(.bud)'), { opacity: 0, y: 12, duration: 0.7, ease: 'out', stagger: 0.08 }, 0.1);
  });
}

/* Etiqueta de preço: o barbante se desenha e a etiqueta balança até parar. */
function priceTag() {
  gsap.timeline({ scrollTrigger: { trigger: '.price-tag', start: 'top 85%', once: true } })
    .from('.string path', { drawSVG: 0, duration: 0.6, ease: 'hand' }, 0)
    .from('.pt-card', { rotation: 28, opacity: 0, duration: 1.6, ease: 'elastic.out(1, .45)' }, 0.35);
}

/* Carta: o lacre sai, a aba abre e o cartão sobe de dentro do envelope. */
function envelope() {
  const flap = document.querySelector('.env-flap'), card = document.querySelector('.env-card'), wax = document.querySelector('.wax');
  gsap.set(flap, { rotationX: -180, zIndex: 5 });
  gsap.set(wax, { opacity: 1 });
  gsap.set(card, { y: 90, opacity: 0, clipPath: 'inset(0 0 100% 0)' });
  gsap.timeline({ scrollTrigger: { trigger: '.envelope', start: 'top 62%', once: true } })
    .to(wax, { opacity: 0, scale: 0.85, duration: 0.25, ease: 'power1.in' }, 0)
    .to(flap, { rotationX: 0, duration: 0.75, ease: 'power2.inOut' }, 0.15)
    .set(flap, { zIndex: 1 }, 0.52)
    .to(card, { y: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 1, ease: 'place' }, 0.6);
}

/* Pétalas: caem conforme a rolagem (nenhum loop parado), cada uma no seu ritmo. */
function petals() {
  const ps = gsap.utils.toArray('.petals i');
  const cfg = ps.map((p, i) => ({ k: 2.2 + i * 0.55, off: (i * 0.37) % 1, sw: 18 + (i % 3) * 14, set: { y: gsap.quickSetter(p, 'y', 'px'), x: gsap.quickSetter(p, 'x', 'px'), r: gsap.quickSetter(p, 'rotation', 'deg') } }));
  const draw = (pr) => {
    const H = innerHeight + 80;
    cfg.forEach((c, i) => {
      const t = (pr * c.k + c.off) % 1;
      c.set.y(t * H); c.set.x(Math.sin(t * Math.PI * 2 * 1.5 + i) * c.sw); c.set.r(t * 320 + i * 40);
    });
  };
  draw(0);
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => draw(self.progress) });
}

/* Rastro de agulha: um traço fino segue o cursor e some em 0,7 s. Só com mouse. */
function inkTrail() {
  const cv = document.getElementById('ink'); const ctx = cv.getContext('2d');
  let pts = [], raf = 0; const LIFE = 700;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  function tick() {
    const now = performance.now();
    pts = pts.filter((p) => now - p.t < LIFE);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 0.9;
    for (let i = 1; i < pts.length; i++) {
      const a = 1 - (now - pts[i].t) / LIFE;
      ctx.strokeStyle = `rgba(46,29,71,${(a * 0.4).toFixed(3)})`;
      ctx.beginPath();
      const p0 = pts[i - 1], p1 = pts[i];
      const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
      ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo(p0.x, p0.y, mx, my); ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    raf = pts.length ? requestAnimationFrame(tick) : 0;
  }
}

// Troca de filtro: as fotos visíveis aparecem juntas em 220 ms (ação frequente, sem stagger).
export function filterFade(items) {
  if (reduced()) return;
  gsap.fromTo(items, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.22, ease: 'out', overwrite: true });
  ScrollTrigger.refresh();
}
// Ampliada: entra em 240 ms, sai em 180 ms.
export function lbIn(el) {
  if (reduced()) return;
  gsap.fromTo(el.querySelector('figure'), { opacity: 0, y: 14, rotation: 1.2 }, { opacity: 1, y: 0, rotation: 0, duration: 0.24, ease: 'out' });
}
export function lbOut(el, done) {
  if (reduced()) return done();
  gsap.to(el.querySelector('figure'), { opacity: 0, y: 8, duration: 0.18, ease: 'power1.in', onComplete: done });
}
