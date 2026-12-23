// Preview only: the switch for the looks. The choice stays in the address (#a, #b, #c) so a link opens on it.
const KEYS = {a: 'hud', b: 'day', c: 'bold', first: 'night'}, bar = document.querySelector('.looks');
const now = () => KEYS[location.hash.slice(1)] ? location.hash.slice(1) : null;
let current = now() || 'a', scene;
function show(k) {
  current = k; document.documentElement.dataset.look = KEYS[k]; for (const b of bar.children) b.setAttribute('aria-pressed', b.dataset.k === k);
  scene?.setLook(KEYS[k]);
}
bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { show(b.dataset.k); history.replaceState(null, '', '#' + b.dataset.k); } });
addEventListener('hashchange', () => now() && show(now()));
addEventListener('scene', e => { scene = e.detail; show(current); });
show(current);
