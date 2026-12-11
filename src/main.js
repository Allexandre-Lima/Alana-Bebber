import * as THREE from 'three';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { WORKS, START_INDEX, pad, igLink, waLink } from './works.js';
import GALLERY from './gallery.json';
import { initMotion, filterFade, lbIn, lbOut } from './motion.js';

gsap.registerPlugin(CustomEase);
// Cada curva da especificação vira um CustomEase com o nome do movimento.
CustomEase.create('arrow', '.45,0,.12,1');
CustomEase.create('open', '.25,1,.5,1');
CustomEase.create('roll', '.86,0,.07,1');
CustomEase.create('text', '.22,1,.36,1');
CustomEase.create('ink', '.22,.24,.6,.84');
CustomEase.create('closeText', '.4,0,1,1');
CustomEase.create('close', '.65,.04,.4,1');
CustomEase.create('caption', '.16,1,.3,1');

const N = WORKS.length;
const STEP = (Math.PI * 2) / N;
const $ = (s) => document.querySelector(s);
const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = mqReduce.matches;
mqReduce.addEventListener('change', (e) => (reduced = e.matches));
const T = (s) => (reduced ? 0.01 : s); // durações
const Dl = (s) => (reduced ? 0 : s); // atrasos
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const approach = (rate, dt) => 1 - Math.exp(-rate * dt);
const wrapPi = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* ---------- Links do WhatsApp ---------- */
document.querySelectorAll('.js-wa').forEach((a) => { a.href = waLink(a.dataset.msg); });

/* ---------- Menu (celular) ---------- */
const nav = $('#nav'), menuBtn = $('#menu-btn');
menuBtn.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'Fechar' : 'Índice';
});
nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.textContent = 'Índice'; } });

/* ---------- Galeria com filtros ---------- */
const CATS = [['todos', 'Todos'], ['floral', 'Floral'], ['delicadas', 'Delicadas'], ['escrita', 'Escrita'], ['animais', 'Animais'], ['pontilhismo', 'Pontilhismo'], ['figuras', 'Figuras']];
const grid = $('#grid'), filters = $('#filters');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ROT = [-1.8, 1.2, -0.6, 2.1, -2.4, 0.8, 1.7, -1.1, 0.4, -1.5, 2.4, -0.3];
grid.innerHTML = GALLERY.map((g, i) => `<li data-cat="${esc(g.c)}" style="--rot:${ROT[i % ROT.length]}deg"><button class="g-item spec" data-i="${i}" aria-label="Ampliar: ${esc(g.t)}">
  <span class="tape ${i % 3 ? 't1' : 't2'}" aria-hidden="true"></span>
  <img src="./galeria/${pad(i + 1)}.webp" alt="${esc(g.t)}" loading="lazy" decoding="async" width="${g.w}" height="${g.h}">
  <span class="g-cap label">Nº ${pad(i + 1)} · ${esc(g.t)} · ${esc(g.y)}</span></button></li>`).join('');
filters.innerHTML = CATS.map(([k, label]) => {
  const n = k === 'todos' ? GALLERY.length : GALLERY.filter((g) => g.c === k).length;
  return `<button class="chip" data-f="${k}" aria-pressed="${k === 'todos'}">${label}<sup>${n}</sup></button>`;
}).join('');
let currentFilter = 'todos', expanded = false;
const LIMIT = 16;
const showAll = $('#show-all');
function setFilter(f) {
  currentFilter = f;
  filters.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.f === f)));
  let n = 0, total = 0;
  grid.querySelectorAll('li').forEach((li) => {
    const match = f === 'todos' || li.dataset.cat === f;
    if (match) total++;
    li.hidden = !match || (!expanded && ++n > LIMIT && match);
    if (!match) return;
  });
  showAll.hidden = expanded || total <= LIMIT;
  filterFade([...grid.querySelectorAll('li:not([hidden])')]);
  showAll.textContent = `Mostrar todos (${total})`;
}
showAll.addEventListener('click', () => { expanded = true; setFilter(currentFilter); });
setFilter('todos');
filters.addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (c) setFilter(c.dataset.f); });
document.querySelectorAll('.style-card').forEach((b) => b.addEventListener('click', () => {
  setFilter(b.dataset.filter);
  $('#galeria').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}));

/* ---------- Visualização ampliada ---------- */
const lb = $('#lightbox'), lbImg = $('#lb-img');
let lbIndex = 0;
const lightboxOpen = () => lb.open;
const visibleIdx = () => [...grid.querySelectorAll('li:not([hidden]) .g-item')].map((b) => +b.dataset.i);
function showLb(i) {
  lbIndex = i;
  const g = GALLERY[i];
  lbImg.src = `./galeria/${pad(i + 1)}-g.webp`;
  lbImg.alt = g.t;
  $('#lb-title').textContent = g.t;
  $('#lb-meta').textContent = `${CATS.find((c) => c[0] === g.c)?.[1] || ''} · ${g.y}`;
  $('#lb-ig').href = `https://www.instagram.com/p/${g.code}/`;
}
function stepLb(d) { const v = visibleIdx(); const k = v.indexOf(lbIndex); showLb(v[(k + d + v.length) % v.length]); }
grid.addEventListener('click', (e) => { const b = e.target.closest('.g-item'); if (!b) return; showLb(+b.dataset.i); lb.showModal(); lbIn(lb); });
const closeLb = () => lbOut(lb, () => lb.close());
$('#lb-close').addEventListener('click', closeLb);
$('#lb-prev').addEventListener('click', () => stepLb(-1));
$('#lb-next').addEventListener('click', () => stepLb(1));
lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
lb.addEventListener('cancel', (e) => { e.preventDefault(); closeLb(); });
lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') stepLb(-1); if (e.key === 'ArrowRight') stepLb(1); });
let tx = null;
lb.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', (e) => { if (tx === null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) stepLb(d < 0 ? 1 : -1); tx = null; });

/* ---------- Selo: some só sobre o rodapé ---------- */
// Some onde a mesma mensagem já está na tela (início, faixa e rodapé) e sobre o varal, para não cobrir os controles.
const seal = $('#seal');
const sealHide = new Set();
seal.style.transition = 'opacity 200ms ease';
const sealIO = new IntersectionObserver((ents) => {
  ents.forEach((en) => { if (en.isIntersecting) sealHide.add(en.target); else sealHide.delete(en.target); });
  const hide = sealHide.size > 0;
  seal.style.opacity = hide ? '0' : '1';
  seal.style.pointerEvents = hide ? 'none' : '';
}, { threshold: 0.12 });
['.cover', '.foot', '#favoritas', '#contato'].forEach((q) => sealIO.observe($(q)));

/* ---------- WebGL2 ou grade simples ---------- */
const canvas = $('#ring');
let renderer = null;
try {
  if (!canvas.getContext('webgl2')) throw new Error('sem WebGL2');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { renderer = null; }
buildList(!renderer);
setupTheme();
if (renderer) initRing();
initMotion();

function buildList(asGrid) {
  const list = $('#sr-list');
  if (asGrid) $('#favoritas').classList.add('no-webgl');
  WORKS.forEach((w, i) => {
    const el = document.createElement(asGrid ? 'a' : 'button');
    el.className = 'grid-item';
    if (asGrid) { el.href = igLink(w); el.target = '_blank'; el.rel = 'noopener'; }
    else el.dataset.index = i;
    el.innerHTML = `<img src="./works/${pad(i + 1)}-s.webp" alt="" loading="lazy" width="576" height="720"><span>${pad(i + 1)} · ${w.title}</span>`;
    list.appendChild(el);
  });
}

/* ---------- Tema escuro (gota, 1,9s) ---------- */
let onThemeChange = () => {};
function setupTheme() { document.documentElement.dataset.theme = 'light'; }
function applyTheme(t) { document.documentElement.dataset.theme = t; onThemeChange(); }

/* =================================================================== */
/*  Anel de trabalhos                                                   */
/* =================================================================== */
function initRing() {
  const sec = $('#favoritas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 40000);
  renderer.setClearColor(0x000000, 0);
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loader = new THREE.TextureLoader();

  const S = { // estado
    theta: -START_INDEX * STEP, omega: 0, goal: -START_INDEX * STEP, target: -START_INDEX * STEP, alpha: 0,
    tilt: 0, tiltV: 0, tiltTarget: 0,
    open: 0, sel: START_INDEX, isOpen: false, arrowing: false, dragging: false,
    lift: 0,
  };
  const L = {}; // layout

  /* ----- Peças ----- */
  const vert = /* glsl */`
    uniform float uSway, uFlare, uRoll, uPh;
    varying vec2 vUv;
    varying float vShade;
    void main() {
      vUv = uv;
      vec3 p = position;
      float d = -p.y;                     // 0 no topo, uPh embaixo
      float t = d / uPh;
      p.z += uFlare * uPh * 0.2 * t * t;  // abertura do papel
      vShade = 0.0;
      float Lr = uPh * (1.0 - uRoll);     // enrolar de baixo para cima
      float rc = uPh * 0.035 + 2.0;
      if (d > Lr) {
        float s = d - Lr;
        float a = s / rc;
        p.y = -(Lr + rc * sin(a));
        p.z += rc * (1.0 - cos(a));
        vShade = 0.25 * (1.0 - cos(a)) * 0.5;
      }
      float c = cos(uSway), sn = sin(uSway); // balanço preso no topo
      p.xy = vec2(c * p.x - sn * p.y, sn * p.x + c * p.y);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`;
  const frag = /* glsl */`
    uniform sampler2D uMap, uMap2;
    uniform float uHas, uMix;
    uniform vec3 uAvg, uPage;
    varying vec2 vUv;
    varying float vShade;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), u.x), u.y);
    }
    void main() {
      vec2 uv = vUv;
      if (!gl_FrontFacing) uv.x = 1.0 - uv.x;
      vec3 col = uHas > 0.5 ? texture2D(uMap, uv).rgb : uAvg;
      if (uMix > 0.0) { // troca de foto como tinta se espalhando
        float n = noise(uv * 4.0) * 0.6 + noise(uv * 15.0) * 0.4;
        float e = smoothstep(n - 0.06, n + 0.02, uMix * 1.1);
        col = mix(col, texture2D(uMap2, uv).rgb, e);
      }
      col *= 1.0 - vShade;
      if (!gl_FrontFacing) col = mix(col, uPage, 0.72);
      gl_FragColor = vec4(col, 1.0);
    }`;

  const hex3 = (h) => { const c = parseInt(h.replace('#', ''), 16); return new THREE.Vector3(((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255); };
  const pageVec = new THREE.Vector3();
  const readPage = () => pageVec.copy(hex3(cssVar('--page') || '#F6F3FB'));
  readPage();

  const pieces = WORKS.map((w, i) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: null }, uMap2: { value: null }, uHas: { value: 0 }, uMix: { value: 0 },
        uAvg: { value: hex3(w.avg) }, uPage: { value: pageVec },
        uSway: { value: 0 }, uFlare: { value: 0 }, uRoll: { value: 0 }, uPh: { value: 1 },
      },
    });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    mesh.userData.index = i;
    scene.add(mesh);
    return { mesh, mat, phi: 0, phiV: 0, flare: 0, roll: 0, tex: {}, current: 1 };
  });

  function loadTex(i, j, cb) {
    const p = pieces[i];
    if (p.tex[j]) return cb?.(p.tex[j]);
    const name = j === 1 ? `${pad(i + 1)}${L.small ? '-s' : ''}` : `${pad(i + 1)}-${j}`;
    loader.load(`./works/${name}.webp`, (t) => {
      t.anisotropy = maxAniso;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      p.tex[j] = t;
      cb?.(t);
    });
  }

  /* ----- Trilho (pontos decagonais) e rótulos ----- */
  const dotGeo = new THREE.CircleGeometry(1, 10);
  const dotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(cssVar('--dots')), side: THREE.DoubleSide });
  const dots = new THREE.InstancedMesh(dotGeo, dotMat, N);
  scene.add(dots);
  const labelsEl = $('#labels');
  const labels = WORKS.map((w, i) => { const s = document.createElement('span'); s.className = 'num'; s.textContent = pad(i + 1); labelsEl.appendChild(s); return s; });
  const marker = $('#marker');

  onThemeChange = () => { readPage(); dotMat.color.set(cssVar('--dots')); };

  /* ----- Layout ----- */
  function layout() {
    const vw = Math.max(1, sec.clientWidth), vh = Math.max(1, sec.clientHeight);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    L.vw = vw; L.vh = vh;
    L.portrait = vw < vh * 0.85;
    L.small = Math.min(vw, vh) * Math.min(devicePixelRatio, 2) < 820;
    let pw = L.portrait ? clamp(vw * 0.5, 140, 280) : clamp(vw * 0.15, 140, 300);
    pw = Math.min(pw, vh * 0.29);
    L.pw = pw; L.ph = pw * 1.25;
    L.D = vh / 2 / Math.tan(THREE.MathUtils.degToRad(15));
    L.R = Math.max((N * pw * 1.62) / (Math.PI * 2), 420 * (pw / 216));
    L.railY = L.ph / 2;
    // trabalho aberto: grande à esquerda (desktop) ou em cima (celular)
    if (L.portrait || vw <= 720) {
      const top = vw <= 720 ? 104 : 96, bottom = vh * 0.46 - 8;
      L.selH = Math.min(bottom - top, (vw * 0.7) * 1.25);
      L.selX = 0; L.selCY = vh / 2 - (top + bottom) / 2;
    } else {
      L.selH = Math.min(vh * 0.66, vw * 0.42 * 1.25);
      L.selX = -vw * 0.18; L.selCY = -4;
    }
    L.selS = L.selH / L.ph;
    const g = new THREE.PlaneGeometry(pw, L.ph, 12, 48);
    g.translate(0, -L.ph / 2, 0); // origem no topo (preso no trilho)
    pieces.forEach((p) => { p.mesh.geometry.dispose(); p.mesh.geometry = g; p.mat.uniforms.uPh.value = L.ph; });
    camera.updateProjectionMatrix();
  }

  /* ----- Câmera ----- */
  const tmpV = new THREE.Vector3();
  function placeCamera() {
    const t = smooth(S.tilt);
    const pitchRing = lerp(0.2, 1.08, t);
    const lookZ = lerp(L.R, 0, t);
    // vista de cima: o círculo inteiro cabe na tela
    const fitW = (2.3 * L.R * L.D) / L.vw;
    const fitH = (2 * L.R * Math.sin(1.08) + L.ph) * L.D / (L.vh * 0.62);
    const dist = lerp(L.D, Math.max(L.D, fitW, fitH), t);
    const o = S.open;
    const pitch = lerp(pitchRing, 0, o);
    const lz = lerp(lookZ, L.R, o);
    const d = lerp(dist, L.D, o);
    camera.position.set(0, Math.sin(pitch) * d, lz + Math.cos(pitch) * d);
    camera.lookAt(0, 0, lz);
  }

  /* ----- Pose de cada peça ----- */
  const dummy = new THREE.Object3D();
  function poseAll(dt) {
    const o = S.open;
    const flareTarget = reduced ? 0 : clamp(Math.abs(S.omega) * 0.35, 0, 0.7);
    const swayTarget = reduced ? 0 : clamp(-S.alpha * 0.012, -0.32, 0.32);
    const liftTarget = reduced ? 0 : clamp(Math.abs(S.alpha) * 0.9, 0, 14);
    S.lift = lerp(S.lift, liftTarget, approach(8, dt));
    const lineTop = L.selCY + (L.ph * L.selS) / 2;
    pieces.forEach((p, i) => {
      // física do papel: balanço sub-amortecido preso no topo
      const K = 60, C = 2 * 0.42 * Math.sqrt(K);
      const delay = Math.abs(wrapPi(i * STEP + S.theta)) * 0.15; // ondulação atrasada
      const drive = swayTarget * (1 - delay);
      p.phiV += (K * (drive - p.phi) - C * p.phiV) * dt;
      p.phi += p.phiV * dt;
      p.flare = lerp(p.flare, flareTarget, approach(6, dt));
      if (reduced) { p.phi = 0; p.phiV = 0; p.flare = 0; }

      const a = i * STEP + S.theta;
      const aw = wrapPi(a);
      // pose no anel
      const rx = L.R * Math.sin(a), rz = L.R * Math.cos(a), ry = L.railY + S.lift * (0.5 + 0.5 * Math.cos(a));
      // pose em linha (trabalho aberto)
      let k = i - S.sel; if (k > N / 2) k -= N; if (k < -N / 2) k += N;
      const isSel = i === S.sel;
      const selHalf = (L.pw * L.selS) / 2;
      const lx = isSel ? L.selX : L.selX + Math.sign(k) * (selHalf + L.pw * 0.3 + (Math.abs(k) - 0.5) * L.pw * 0.62);
      const ly = lineTop;
      const lz = L.R;
      const sc = isSel ? lerp(1, L.selS, o) : 1;
      const x = lerp(rx, lx, o), y = lerp(ry, ly, o), z = lerp(rz, lz, o);
      p.mesh.position.set(x, y, z);
      p.mesh.rotation.set(0, lerp(aw, 0, o), 0);
      p.mesh.scale.setScalar(sc);
      const u = p.mat.uniforms;
      u.uSway.value = p.phi * (1 - o);
      u.uFlare.value = p.flare * (1 - o);
      u.uRoll.value = p.roll;
      // ponto do trilho
      dummy.position.set(x, y + 1, z + 0.5);
      dummy.rotation.set(0, lerp(aw, 0, o), 0);
      dummy.scale.setScalar(Math.max(3, L.pw * 0.022));
      dummy.updateMatrix();
      dots.setMatrixAt(i, dummy.matrix);
    });
    dots.instanceMatrix.needsUpdate = true;
  }

  /* ----- Rótulos, marcador, legenda ----- */
  let frontIndex = -1;
  function frontOf(theta) { return ((Math.round(-theta / STEP) % N) + N) % N; }
  function project(x, y, z) { tmpV.set(x, y, z).project(camera); return [(tmpV.x + 1) / 2 * L.vw, (1 - tmpV.y) / 2 * L.vh, tmpV.z]; }
  function updateOverlay() {
    const o = S.open;
    const fi = frontOf(S.theta);
    pieces.forEach((p, i) => {
      const a = wrapPi(i * STEP + S.theta);
      const pos = p.mesh.position;
      const [sx, sy] = project(pos.x, pos.y + Math.max(10, L.pw * 0.07), pos.z);
      const facing = smooth((Math.cos(a) - 0.15) / 0.5);
      const op = facing * (1 - o) * (1 - smooth(S.tilt * 1.4) * 0.6);
      labels[i].style.opacity = op.toFixed(3);
      labels[i].style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -100%)`;
      labels[i].classList.toggle('active', i === fi);
    });
    const [mx, my] = project(0, L.railY, L.R);
    marker.style.transform = `translate(${mx - 9}px, ${my - 9}px)`;
    marker.style.opacity = ((1 - o) * (1 - smooth(S.tilt * 2))).toFixed(3);
    if (fi !== frontIndex) setCaption(fi);
  }
  const capN = $('#cap-n'), capTitle = $('#cap-title');
  function setCaption(i) {
    const first = frontIndex === -1;
    frontIndex = i;
    capN.textContent = pad(i + 1);
    capTitle.textContent = WORKS[i].title;
    if (!first) gsap.fromTo(capTitle, { yPercent: 100 }, { yPercent: 0, duration: T(0.9), ease: 'caption', overwrite: true });
  }

  /* ----- Simulação (2 passos por quadro) ----- */
  let lastOmega = 0;
  function step(dt) {
    if (S.isOpen || S.arrowing) {
      // durante tween de seta ou com trabalho aberto, o ângulo é dirigido diretamente
      if (S.arrowing) { /* theta atualizado pelo tween */ }
      else { S.goal = S.target; const k = 30; const acc = k * (S.target - S.theta) - 2 * Math.sqrt(k) * S.omega; S.omega += acc * dt; S.theta += S.omega * dt; }
    } else if (reduced && !S.dragging) {
      S.theta = S.goal = S.target; S.omega = 0;
    } else {
      S.goal = S.dragging ? S.target : lerp(S.goal, S.target, approach(5, dt));
      const k = S.dragging ? 140 : 30;
      const acc = k * (S.goal - S.theta) - 2 * Math.sqrt(k) * S.omega;
      S.omega += acc * dt;
      S.theta += S.omega * dt;
    }
    S.alpha = lerp(S.alpha, (S.omega - lastOmega) / dt, approach(10, dt));
    lastOmega = S.omega;
    // inclinação: mola criticamente amortecida, ω 5
    if (reduced) { S.tilt = S.tiltTarget; S.tiltV = 0; }
    else { const w = 5; S.tiltV += (w * w * (S.tiltTarget - S.tilt) - 2 * w * S.tiltV) * dt; S.tilt += S.tiltV * dt; }
  }

  let prevTheta = S.theta;
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { rootMargin: '100px' }).observe(sec);
  function frame(time, deltaMs) {
    if (!visible) return;
    const dt = clamp(deltaMs / 1000, 1 / 240, 1 / 30);
    if (S.arrowing) { S.omega = (S.theta - prevTheta) / dt; }
    step(dt / 2); step(dt / 2);
    prevTheta = S.theta;
    placeCamera();
    poseAll(dt);
    updateOverlay();
    renderer.render(scene, camera);
  }

  /* ----- Interação ----- */
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pick(cx, cy) {
    ndc.set((cx / L.vw) * 2 - 1, -(cy / L.vh) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(pieces.map((p) => p.mesh), false);
    return hits.length ? hits[0].object.userData.index : -1;
  }
  const snap = (v) => Math.round(v / STEP) * STEP;
  let wheelTimer = 0;
  const interacted = () => {};
  const viewBtn = $('#view-btn');
  const rel = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function setTilt(v) {
    S.tiltTarget = clamp(v, 0, 1);
    viewBtn.textContent = S.tiltTarget > 0.5 ? 'Vista de frente' : 'Ver o círculo';
  }
  viewBtn.addEventListener('click', () => setTilt(S.tiltTarget > 0.5 ? 0 : 1));
  $('#ring-prev').addEventListener('click', () => rotateBy(1));
  $('#ring-next').addEventListener('click', () => rotateBy(-1));

  canvas.addEventListener('wheel', (e) => {
    // só o gesto horizontal gira; a rolagem vertical continua rolando a página
    if (S.isOpen || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? L.vh : 1;
    const d = e.deltaX * k;
    S.arrowing = false; arrowTween?.kill();
    S.target -= clamp(d, -240, 240) * 0.0016;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { S.target = snap(S.target); }, 160);
  }, { passive: false });

  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (down) return; // ignora segundo dedo
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), vx: 0, id: e.pointerId };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!down) {
      if (e.pointerType === 'mouse' && !S.isOpen) canvas.classList.toggle('over', pick(...rel(e)) >= 0);
      return;
    }
    if (e.pointerId !== down.id) return;
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
    if (!S.dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 && !S.isOpen) {
      S.dragging = true; canvas.setPointerCapture(e.pointerId); canvas.classList.add('dragging');
      S.arrowing = false; arrowTween?.kill(); S.target = S.theta; interacted();
    }
    if (S.dragging) {
      const now = performance.now();
      S.target += dx / L.R;
      if (e.pointerType === 'mouse') setTilt(S.tiltTarget + dy / (L.vh * 0.55));
      down.vx = lerp(down.vx, dx / Math.max(1, now - down.t), 0.4);
      down.t = now;
    }
    down.lx = e.clientX; down.ly = e.clientY;
  });
  const endPointer = (e) => {
    if (!down || e.pointerId !== down.id) return;
    if (S.dragging) {
      S.dragging = false; canvas.classList.remove('dragging');
      S.target = snap(S.target + (down.vx * 1000 / L.R) * 0.22);
    } else if (e.type === 'pointerup' && !S.isOpen) {
      const i = pick(...rel(e));
      if (i >= 0) { interacted(); openWork(i); }
    }
    down = null;
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  let arrowTween = null;
  function rotateBy(n) {
    const from = S.arrowing && arrowTween?.isActive() ? arrowTween.vars.theta : snap(S.theta);
    S.arrowing = true;
    arrowTween?.kill();
    S.target = from + n * STEP;
    arrowTween = gsap.to(S, { theta: S.target, duration: T(0.6), ease: 'arrow', onComplete: () => { S.arrowing = false; S.goal = S.target; S.omega = 0; } });
  }
  canvas.addEventListener('keydown', (e) => {
    if (S.isOpen) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); rotateBy(1); interacted(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); rotateBy(-1); interacted(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setTilt(0); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setTilt(1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWork(frontOf(S.theta)); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && S.isOpen && !lightboxOpen()) { e.preventDefault(); closeWork(); }
  });
  document.querySelectorAll('#sr-list [data-index]').forEach((b) => b.addEventListener('click', () => openWork(+b.dataset.index)));

  /* ----- Página do trabalho ----- */
  const workEl = $('#work');
  const lineEls = () => [...workEl.querySelectorAll('.w-line > span, .w-line > a')];
  let openTl = null, closeTl = null;
  function fillWork(i) {
    const w = WORKS[i];
    $('#w-n').textContent = pad(i + 1);
    $('#w-title').textContent = w.title;
    $('#w-cat').textContent = w.cat; $('#w-local').textContent = w.local;
    $('#w-year').textContent = w.year; $('#w-tech').textContent = w.tech;
    $('#w-note').textContent = w.note;
    $('#w-wa').href = waLink(`Olá, Alana! Vim pelo site e quero uma tatuagem parecida com "${w.title}".`);
    const ig = $('#w-ig'); ig.href = igLink(w); ig.textContent = w.video ? 'Ver o vídeo no Instagram' : 'Ver no Instagram';
    const th = $('#w-thumbs'); th.innerHTML = '';
    for (let j = 1; j <= w.thumbs; j++) {
      const b = document.createElement('button');
      b.className = 'w-thumb'; b.setAttribute('aria-pressed', String(j === 1));
      b.setAttribute('aria-label', `Foto ${j} de ${w.thumbs}`);
      b.innerHTML = `<img src="./works/${pad(i + 1)}-t${j}.webp" alt="" width="320" height="400">`;
      let hoverT = 0;
      const go = (delay) => { clearTimeout(hoverT); hoverT = setTimeout(() => swapPhoto(i, j, b), delay); };
      b.addEventListener('click', () => go(0));
      if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
        b.addEventListener('pointerenter', () => go(60));
        b.addEventListener('pointerleave', () => clearTimeout(hoverT));
      }
      th.appendChild(b);
    }
    // pré-carrega as fotos extras
    for (let j = 2; j <= w.thumbs; j++) loadTex(i, j);
  }
  let inkTween = null;
  function swapPhoto(i, j, btn) {
    const p = pieces[i];
    if (p.current === j) return;
    document.querySelectorAll('.w-thumb').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    loadTex(i, j, (t) => {
      inkTween?.progress(1);
      const u = p.mat.uniforms;
      u.uMap2.value = t; u.uMix.value = 0;
      p.current = j;
      inkTween = gsap.to(u.uMix, { value: 1, duration: T(2), ease: 'ink', onComplete: () => { u.uMap.value = t; u.uHas.value = 1; u.uMix.value = 0; } });
    });
  }
  function resetPhoto(i) {
    const p = pieces[i];
    inkTween?.kill();
    p.mat.uniforms.uMix.value = 0;
    if (p.tex[1]) { p.mat.uniforms.uMap.value = p.tex[1]; }
    p.current = 1;
  }
  function rollOrder(sel) {
    return pieces.map((_, i) => i).filter((i) => i !== sel).sort((a, b) => {
      const da = Math.abs(wrapPi((a - sel) * STEP)), db = Math.abs(wrapPi((b - sel) * STEP));
      return da - db;
    });
  }

  function openWork(i) {
    if (S.isOpen && i === S.sel && !closeTl?.isActive()) return;
    if (closeTl?.isActive() && i === S.sel) { // reabrir no meio do fechamento: inverte a partir do ponto atual
      closeTl.reverse(); S.isOpen = true; workEl.setAttribute('aria-hidden', 'false'); sec.classList.add('is-open');
      return;
    }
    if (S.isOpen) return;
    closeTl?.kill();
    arrowTween?.kill(); S.arrowing = false; S.dragging = false;
    S.sel = i; S.isOpen = true;
    S.target = snap(S.theta) + wrapPi(-i * STEP - snap(S.theta));
    setTilt(S.tiltTarget);
    sec.classList.add('is-open');
    fillWork(i);
    workEl.classList.add('open'); workEl.setAttribute('aria-hidden', 'false');
    canvas.classList.remove('over');
    const lines = lineEls();
    const thumbs = [...workEl.querySelectorAll('.w-thumb')];
    gsap.set(lines, { yPercent: 110 });
    gsap.set(thumbs, { yPercent: 0, opacity: 0, y: 14 });
    openTl = gsap.timeline({ onComplete: () => $('#w-close').focus({ preventScroll: true }) });
    openTl.to(S, { open: 1, tiltTarget: 0, duration: T(2.4), ease: 'open' }, 0);
    rollOrder(i).forEach((k, r) => openTl.to(pieces[k], { roll: 1, duration: T(1.75), ease: 'roll' }, Dl(0.06 * r)));
    // textos: 1,5s + 0,055s × linha com intervalos decrescentes
    let t = Dl(1.5);
    lines.forEach((el, n) => { openTl.to(el, { yPercent: 0, duration: T(1), ease: 'text' }, t); t += Dl(0.055 * Math.max(0.45, 1 - n * 0.06)); });
    thumbs.forEach((el, n) => openTl.to(el, { opacity: 1, y: 0, duration: T(1.1), ease: 'text' }, Dl(1.8 + 0.07 * n)));
  }

  function closeWork() {
    if (!S.isOpen) return;
    S.isOpen = false;
    workEl.setAttribute('aria-hidden', 'true');
    if (openTl?.isActive()) { // fechar no meio da abertura: inverte a timeline em curso
      openTl.eventCallback('onReverseComplete', afterClose);
      openTl.timeScale(1.4).reverse();
      return;
    }
    openTl?.kill();
    const lines = lineEls();
    const thumbs = [...workEl.querySelectorAll('.w-thumb')];
    closeTl = gsap.timeline({ onComplete: afterClose, onReverseComplete: () => { $('#w-close').focus({ preventScroll: true }); } });
    closeTl.to([...lines, ...thumbs], { yPercent: 110, opacity: 0, duration: T(0.28), ease: 'closeText' }, 0);
    closeTl.to(S, { open: 0, duration: T(2.8), ease: 'close' }, Dl(0.15));
    rollOrder(S.sel).forEach((k, r) => closeTl.to(pieces[k], { roll: 0, duration: T(2), ease: 'close' }, Dl(0.4 + 0.07 * r)));
    closeTl.call(() => sec.classList.remove('is-open'), null, Dl(1.6));
  }
  function afterClose() {
    if (S.isOpen) return;
    workEl.classList.remove('open');
    sec.classList.remove('is-open');
    resetPhoto(S.sel);
    openTl?.timeScale(1);
    canvas.focus({ preventScroll: true });
  }
  $('#w-close').addEventListener('click', closeWork);

  /* ----- Início ----- */
  layout();
  new ResizeObserver(() => { layout(); }).observe(sec);
  // carrega a da frente primeiro, depois as vizinhas
  const order = [START_INDEX, ...rollOrder(START_INDEX)];
  order.forEach((i, n) => setTimeout(() => loadTex(i, 1, (t) => { const u = pieces[i].mat.uniforms; u.uMap.value = t; u.uHas.value = 1; }), n * 30));
  setCaption(frontOf(S.theta));
  // primeiro quadro já é o anel pronto e parado
  placeCamera(); poseAll(1 / 60); updateOverlay(); renderer.render(scene, camera);
  gsap.ticker.add(frame);
}
