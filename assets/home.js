// Homepage behaviour. Every section reads without this file; it adds the live scene, the speed replay, the checker and the map.
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
document.documentElement.classList.add('js');

// Top bar: solid after the first scroll, reading progress, current section.
const bar = $('.bar'); let queued = false;
const links = $$('.bar a[href^="#"]'), marks = links.map(a => $(a.getAttribute('href')));
function onScroll() {
  queued = false; const max = document.documentElement.scrollHeight - innerHeight;
  bar.classList.toggle('on', scrollY > 24); bar.style.setProperty('--read', max > 0 ? Math.min(1, scrollY / max) : 0);
  let cur = -1, best = -Infinity;
  marks.forEach((m, i) => { const r = m.getBoundingClientRect(); if (r.top < innerHeight * .4 && r.bottom > 0 && r.top > best) { best = r.top; cur = i; } });
  links.forEach((a, i) => i === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, {passive: true}); onScroll();

// Buttons lean toward the pointer and fill from where it came in. Write-up rows fill from the edge it crossed.
if (fine && !calm) {
  for (const b of $$('.btn')) {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      b.style.setProperty('--px', x + 'px'); b.style.setProperty('--py', y + 'px'); b.style.setProperty('--mx', (x / r.width - .5) * 10 + 'px'); b.style.setProperty('--my', (y / r.height - .5) * 8 + 'px'); });
    b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
  }
  for (const li of $$('.log li')) for (const ev of ['pointerenter', 'pointerleave']) li.addEventListener(ev, e => { const r = li.getBoundingClientRect(); li.style.setProperty('--from', e.clientY < r.top + r.height / 2 ? '0%' : '100%'); });
}

// Readouts over the scene count up once. The final numbers are already in the page.
if (!calm) for (const b of $$('.hud b')) { const to = +b.textContent, t0 = performance.now() + 500; (function f(now) { const p = Math.min(1, Math.max(0, now - t0) / 1100); b.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(f); })(0); }

// Coming up: finished, booked videos for the next 7 days, in the visitor's own time. A video leaves the list when its time passes.
(async () => {
  const sec = $('#next'); let videos;
  try { videos = (await (await fetch('data/coming-up.json', {cache: 'no-cache'})).json()).videos.map(v => ({...v, t: Date.parse(v.at)})).filter(v => v.t); } catch { return; }
  const day = new Intl.DateTimeFormat([], {weekday: 'short', month: 'short', day: 'numeric'}), hour = new Intl.DateTimeFormat([], {hour: 'numeric', minute: '2-digit'});
  let shown = '';
  function tick() {
    const now = Date.now(), list = videos.filter(v => v.t > now && v.t < now + 7 * 864e5).sort((a, b) => a.t - b.t), key = list.map(v => v.at).join();
    sec.hidden = !list.length; if (!list.length) return;
    if (key !== shown) { shown = key; $('.up', sec).replaceChildren(...list.map(v => { const li = document.createElement('li'), t = document.createElement('time'), h = document.createElement('h3'), k = document.createElement('em');
      t.dateTime = v.at; t.textContent = `${day.format(v.t)}, ${hour.format(v.t)}`; h.textContent = v.title; k.textContent = v.kind; li.append(t, h, k); return li; })); }
    const s = Math.floor((list[0].t - now) / 1000), n = {d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60};
    for (const k in n) $(`[data-u=${k}]`, sec).textContent = String(n[k]).padStart(2, '0');
  }
  tick(); setInterval(tick, 1000);
})();

// Speed replay: our own sample text, revealed at each machine's measured speed. About 4 characters to a token.
const RUNS = {
  qwen: {note: 'Qwen 4 35B-A3B, measured in our lab in December 2026.', link: ['qwen-4.html', 'Read the Qwen 4 test'], rows: [['Two RTX 3090s', '48 GB', 125], ['One RTX 3090', '24 GB', 117], ['Two RTX 3060s', '24 GB', 66], ['One RTX 3060', '12 GB, part in system memory', 36]]},
  llama: {note: 'llama3.1 8B, median of 3 runs. Measured in our lab in October and November 2026.', link: ['gpu-vs-cpu.html', 'Read the graphics card test'], rows: [['RTX 3060', '12 GB', 63.6], ['Tesla T4', '16 GB', 36.3], ['M1 MacBook Pro', '16 GB', 12.6], ['Two Xeon Silver 4214', 'Processor only', 12.1], ['Xeon W-2123', 'Processor only, 4 cores', 7.1]]}
};
const SAMPLE = 'An AI model writes in tokens. A token is a short piece of text, often a whole word and sometimes just part of one. Tokens a second is how fast those pieces arrive on your screen, and it changes how a model feels to use. Most people read somewhere around five tokens a second. A card that writes faster than that stays ahead of you. One that writes slower makes you wait for the end of every sentence. Speed matters even more when nobody is reading along. A long summary, a batch of log files or a script that checks its own work can run to thousands of tokens, and the gap between two cards turns from seconds into minutes. Graphics memory decides most of it. When the whole model fits on the card, every token comes from fast memory. When part of it spills over, the card has to wait for the rest of the computer. That is why a smaller model on a modest card can feel quicker than a big one on an expensive card. Pick the job first, then the model, then the card. If you already own a card, start there. You may find it does more than you expected, and you will know exactly what an upgrade would buy you.';
const TOTAL = Math.round(SAMPLE.length / 4);
(() => {
  const box = $('#lanes'), again = $('#again'); let lanes = [], raf = 0, seen = false, t0 = 0;
  function build(key) {
    const run = RUNS[key]; $('#speed-note').textContent = run.note; const a = $('#speed-link'); a.href = run.link[0]; a.textContent = run.link[1];
    box.replaceChildren(...run.rows.map(([name, sub, v]) => { const d = document.createElement('div'); d.className = 'lane';
      d.innerHTML = '<h3></h3><div class="out" aria-hidden="true"><p></p></div><div class="rate"><b></b><span>tokens a second</span></div><i></i>';
      $('h3', d).append(name, Object.assign(document.createElement('small'), {textContent: sub})); $('.rate b', d).textContent = v; return d; }));
    lanes = run.rows.map((r, i) => ({v: r[2], el: box.children[i], p: $('.out p', box.children[i]), s: $('.rate span', box.children[i]), n: -1}));
    calm ? lanes.forEach(l => finish(l)) : seen && start();
  }
  function finish(l) { l.p.textContent = SAMPLE; l.el.style.setProperty('--p', 1); l.el.classList.add('done'); l.s.textContent = `finished in ${(TOTAL / l.v).toFixed(1)} s`; l.n = TOTAL; }
  function start() { cancelAnimationFrame(raf); lanes.forEach(l => { l.n = -1; l.el.classList.remove('done'); l.s.textContent = 'tokens a second'; }); t0 = performance.now(); raf = requestAnimationFrame(step); }
  function step(now) {
    let busy = false;
    for (const l of lanes) { if (l.n === TOTAL) continue; const n = Math.min(TOTAL, Math.floor((now - t0) / 1000 * l.v)); if (n === TOTAL) { finish(l); continue; }
      busy = true; if (n !== l.n) { l.n = n; l.p.textContent = SAMPLE.slice(0, n * 4); l.el.style.setProperty('--p', n / TOTAL); } }
    if (busy) raf = requestAnimationFrame(step);
  }
  build('qwen'); again.addEventListener('click', start); if (calm) again.hidden = true;
  if (!calm) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { seen = true; o.disconnect(); start(); } }, {threshold: .35}).observe(box);
  $('#runs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('#runs button').forEach(x => x.setAttribute('aria-pressed', x === b)); build(b.dataset.run); });
})();

// Fit checker. Measured results only (data/2026-11-08-r640-vs-5820.csv). share = percent of the model held in graphics memory.
const LAB = {
  t4: {l8: ['37–38', 'fit', 100, 'All of the model fit on the T4.'], q30: ['42–45', 'fit', 99, '99% of the model fit on the T4.'], g27: ['4.8', 'spill', 76, '76% of the model fit on the T4. The rest ran from system memory.'], q32: ['4.0', 'spill', 67, '67% of the model fit on the T4. The rest ran from system memory.'], l70: ['1.4', 'crawl', 32, 'Only 32% fit on the T4. Most of it ran from system memory.']},
  3060: {l8: ['64.7', 'fit', 100, 'Fits easily in 24 GB.'], q30: ['112.1', 'fit', 100, 'Fits in 24 GB. This kind of model only uses part of itself per word, which makes it fast.'], g27: ['18.9', 'fit', 100, 'Fits in 24 GB, about 4 times faster than on the T4.'], q32: ['16.1', 'fit', 100, 'Fits in 24 GB, 4 times faster than on the T4.'], l70: ['1.5', 'crawl', 50, 'Too big for 24 GB. About half of it ran from system memory.']}
};
(() => {
  let card = '3060', model = 'q32', raf = 0;
  const label = {fit: 'Fits in graphics memory', spill: 'Part of it spills to system memory', crawl: 'Much of it runs from system memory'}, pic = {fit: 'thumbs', spill: 'idle', crawl: 'no'};
  const tank = $('#tank'), out = $('#ck-speed'), panel = $('.verdict');
  tank.innerHTML = Array.from({length: 40}, (_, i) => `<i style="--i:${i}"></i>`).join('');
  function roll(text) {
    cancelAnimationFrame(raf); if (calm || text.includes('–')) { out.textContent = text; return; }
    const to = +text, from = parseFloat(out.textContent) || 0, t0 = performance.now();
    (function f(now) { const p = Math.min(1, Math.max(0, now - t0) / 650), e = 1 - Math.pow(1 - p, 4); out.textContent = p < 1 ? (from + (to - from) * e).toFixed(1) : text; if (p < 1) raf = requestAnimationFrame(f); })(t0);
  }
  function render() {
    const [v, fit, share, note] = LAB[card][model]; panel.dataset.fit = fit; roll(v); $('#ck-state').textContent = label[fit]; $('#ck-note').textContent = note;
    const on = Math.round(share * .4); [...tank.children].forEach((c, i) => c.classList.toggle('in', i < on));
    $('#in-card').textContent = `${card === '3060' && share === 50 ? 'About half' : share + '%'} on the card`; $('#in-ram').textContent = share < 99 ? 'the rest in system memory' : '';
    const img = $('#ck-still'); if (img) img.src = `assets/benji-${pic[fit]}.webp`; dispatchEvent(new CustomEvent('benji', {detail: fit}));
  }
  for (const [id, set] of [['#ck-card', b => card = b.dataset.card], ['#ck-model', b => model = b.dataset.model]]) $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', e.currentTarget).forEach(x => x.setAttribute('aria-pressed', x === b)); set(b); render(); });
  render();
})();

// The lab: pick a machine on the map or from the row of names. Without JavaScript every machine is listed.
(() => {
  const ids = ['krate', 'w5820', 'r640', 'nuc', 'sent', 'mbp'], tabs = $$('.tabs button'), nodes = ids.map(i => $$(`[data-m=${i}]`)), panels = ids.map(i => $('#m-' + i));
  function pick(i, focus) {
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', i === j); t.tabIndex = i === j ? 0 : -1; }); panels.forEach((p, j) => p.hidden = i !== j); nodes.forEach((n, j) => n.forEach(x => x.setAttribute('aria-pressed', i === j)));
    if (focus) tabs[i].focus({preventScroll: true});
    const row = tabs[i].parentElement; row.scrollTo({left: tabs[i].offsetLeft - row.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth'});
  }
  tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { const n = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 5}[e.key]; if (n !== undefined) { e.preventDefault(); pick((n + 6) % 6, true); } }); });
  const show = i => { pick(i); $('.tabs').scrollIntoView({behavior: calm ? 'auto' : 'smooth', block: 'start'}); };
  nodes.forEach((n, i) => n.forEach(g => { g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', 'Show ' + tabs[i].textContent); g.addEventListener('click', () => show(i)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); } }); }));
  pick(0);
  if (!calm) for (const svg of $$('.topo-svg')) $$('.ln', svg).forEach((l, i) => { if (/ h\d+$/.test(l.getAttribute('d'))) return; // legend samples stay still
    for (let k = 0; k < (l.classList.contains('job') ? 2 : 1); k++) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'), m = document.createElementNS('http://www.w3.org/2000/svg', 'animateMotion'), d = 2.4 + i * .35; c.setAttribute('r', 4.5); c.setAttribute('class', 'pulse');
      for (const [a, v] of Object.entries({path: l.getAttribute('d'), dur: d + 's', begin: -(k * d / 2 + i * .4) + 's', repeatCount: 'indefinite'})) m.setAttribute(a, v); c.append(m); l.after(c); } });
})();

// 3D last, so text and controls never wait for it. Benji by the checker loads only when it is near the screen.
const url = p => new URL(p, import.meta.url).href;
async function hero() {
  const stage = $('#stage');
  try { const {startHero} = await import('./hero.js'), h = await startHero(stage, {still: calm}); if (h.play) { const hud = $('.hud'), play = () => { h.play(); hud.classList.add('busy'); setTimeout(() => hud.classList.remove('busy'), 1600); }; $('#poke').addEventListener('click', play); stage.addEventListener('click', play); } else $('#poke').hidden = true; }
  catch (e) { console.warn('Hero stays as a still image', e); }
}
async function benji() {
  const host = $('#ck-benji');
  try {
    const [THREE, {GLTFLoader}, {RoomEnvironment}, {loadBenji}] = await Promise.all([import('three'), import('./vendor/GLTFLoader.js'), import('./vendor/RoomEnvironment.js'), import('./benji.js')]);
    const r = new THREE.WebGLRenderer({antialias: true, alpha: true}); r.setPixelRatio(Math.min(2, devicePixelRatio)); r.toneMapping = THREE.ACESFilmicToneMapping;
    const sc = new THREE.Scene(); sc.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), .04).texture;
    sc.add(new THREE.HemisphereLight(0xdfeeea, 0x202428, 1.2)); const k = new THREE.DirectionalLight(0xffffff, 2.4); k.position.set(6, 12, 10); sc.add(k); const rim = new THREE.DirectionalLight(0x2fbf8f, 2); rim.position.set(-8, 6, -6); sc.add(rim);
    const cam = new THREE.PerspectiveCamera(30, 3 / 4, .1, 200), b = await loadBenji(THREE, GLTFLoader, sc, {height: 12, url: globalThis.BENJI_MODEL || url('./models/RobotExpressive.glb')});
    const c = new THREE.Box3().setFromObject(b.root).getCenter(new THREE.Vector3()); cam.position.set(c.x + 4, c.y + 2, c.z + 27); cam.lookAt(c);
    const map = {fit: ['ThumbsUp', 1 / 6, null], spill: ['Idle', .5, 'Surprised'], crawl: ['No', 1, 'Sad']}; let cur, t0;
    const set = f => { cur = map[f]; t0 = performance.now(); b.setStatus(cur[1]); b.setMood(cur[2], .7); if (calm) draw(.6); };
    function draw(t) { const d = b.acts[cur[0]].getClip().duration; b.pose({[cur[0]]: [1, t % d]}); b.root.rotation.y = .35 * Math.sin(t * .4) - .1; b.tick(t); r.render(sc, cam); }
    const size = () => { r.setSize(host.clientWidth, host.clientHeight, false); if (calm && cur) draw(.6); };
    size(); addEventListener('resize', size); addEventListener('benji', e => set(e.detail)); set($('.verdict').dataset.fit); draw(.6);
    host.replaceChildren(r.domElement); r.domElement.setAttribute('aria-hidden', 'true');
    if (!calm) { let on = true; const run = () => r.setAnimationLoop(on && !document.hidden ? () => draw((performance.now() - t0) / 1000) : null); new IntersectionObserver(e => { on = e[0].isIntersecting; run(); }).observe(host); document.addEventListener('visibilitychange', run); }
  } catch (e) { console.warn('Benji stays as a still image', e); }
}
(window.requestIdleCallback || setTimeout)(hero);
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); benji(); } }, {rootMargin: '500px'}).observe($('#ck-benji'));
