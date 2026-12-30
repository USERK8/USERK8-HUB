(() => {
'use strict';
const root = document.documentElement, k8 = root.dataset.theme === 'k8';
const framed = window.name === 'uk8frame';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let frame = null;

/* ---------- robot + frame styles ---------- */
const css = document.createElement('style');
css.textContent = `
#uk8bot{position:fixed;left:0;top:0;width:48px;height:56px;z-index:10003;pointer-events:none;image-rendering:pixelated}
#uk8say{position:fixed;z-index:10003;max-width:220px;padding:8px 10px;background:#fff;color:#000;font:600 13px/1.4 monospace;pointer-events:none;box-shadow:4px 4px 0 #4da3ff}
#uk8say[hidden]{display:none}
#uk8frame{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:20000;background:#000}`;
document.head.appendChild(css);

const add = (tag, props) => document.body.appendChild(Object.assign(document.createElement(tag), props));

/* ---------- solar system ---------- */
if (k8) {
  const c = add('canvas', {});
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  const g = c.getContext('2d');
  const size = () => { c.width = innerWidth; c.height = innerHeight; if (still) draw(0); };
  const planets = [['#a9a29a',3,4],['#e3b96f',5,7],['#4da3ff',5.5,10],['#ff6a3d',4,15],['#d8a47f',13,30],['#f4c95d',11,48],['#8be0c9',8,70],['#5670e8',8,100]];
  const stars = Array.from({length:90}, () => [Math.random(), Math.random()]);
  const dot = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  function draw(ms) {
    if (frame) return requestAnimationFrame(draw);
    const w = c.width, h = c.height, cx = w * .5, cy = h * .55, max = Math.max(w * .55, 320);
    g.clearRect(0, 0, w, h);
    stars.forEach(s => dot(s[0] * w, s[1] * h, 1.1, '#bbb'));
    dot(cx, cy, 34, '#ffb000'); dot(cx, cy, 24, '#ffd95a');
    planets.forEach(([col, r, period], i) => {
      const R = 60 + (max - 60) * i / 7, a = i * 2.4 + ms / 1000 * 6.283 / (period * 3);
      g.strokeStyle = '#4a4a66'; g.lineWidth = 1.5;
      g.beginPath(); g.ellipse(cx, cy, R, R * .42, -.15, 0, 7); g.stroke();
      const ex = Math.cos(a) * R, ey = Math.sin(a) * R * .42;
      const x = cx + ex * Math.cos(-.15) - ey * Math.sin(-.15), y = cy + ex * Math.sin(-.15) + ey * Math.cos(-.15);
      dot(x, y, r, col);
      if (i === 5) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, r * 2, r * .6, -.3, 0, 7); g.stroke(); }
    });
    if (!still) requestAnimationFrame(draw);
  }
  addEventListener('resize', size);
  size();
  if (!still) requestAnimationFrame(draw);
}

/* ---------- pixel robot ---------- */
const bot = add('canvas', { id: 'uk8bot', width: 12, height: 14 });
const say = add('div', { id: 'uk8say', hidden: true });
bot.setAttribute('aria-hidden', 'true');
const b = bot.getContext('2d');
const lines = [
  'Oh good, a statue. I was hoping to follow one.',
  '20 seconds of nothing. Truly gripping content.',
  'Did you fall asleep, or is this your "thinking"?',
  'Your mouse called. It feels abandoned.',
  'Take your time. I only have a battery.',
  'Buffering... oh wait, that\'s you.',
  '84 tabs open and you picked staring.',
  'I\'ve seen loading screens move more than this.'
];
let mx = innerWidth * .7, my = innerHeight * .5, x = mx, y = my, idle = performance.now(), n = -1, hideAt = 0;
const wake = e => { mx = e.clientX; my = e.clientY; idle = performance.now(); say.hidden = true; };
addEventListener('pointermove', wake, { passive: true });
addEventListener('pointerdown', wake, { passive: true });
['keydown', 'scroll'].forEach(t => addEventListener(t, () => { idle = performance.now(); say.hidden = true; }, { passive: true }));
document.addEventListener('visibilitychange', () => { idle = performance.now(); });
const px = (col, ...r) => { b.fillStyle = col; b.fillRect(...r); };
function tick(t) {
  requestAnimationFrame(tick);
  if (frame) { idle = t; return; }
  const tx = Math.min(mx + 30, innerWidth - 56), ty = Math.min(my + 20, innerHeight - 64);
  const dx = tx - x, dy = ty - y, k = still ? 1 : .07;
  x += dx * k; y += dy * k;
  const step = Math.hypot(dx, dy) > 4 ? Math.floor(t / 130) % 2 : 0;
  const lookX = Math.sign(Math.round((mx - x - 24) / 40)), lookY = my < y ? 0 : 1;
  const blink = t % 3200 < 140, bored = t - idle > 20000;
  b.clearRect(0, 0, 12, 14);
  px(bored ? '#ff6a3d' : '#4da3ff', 5, 0, 2, 2);
  px('#fff', 1, 2, 10, 7); px('#000', 2, 3, 8, 5);
  [3, 7].forEach(ex => px('#8be0c9', ex + lookX, 4 + lookY + (blink || bored ? 1 : 0), 2, blink || bored ? 1 : 2));
  px('#aaa', 3, 9, 6, 3); px('#aaa', 1, 9 + step, 1, 3); px('#aaa', 10, 10 - step, 1, 3);
  px('#fff', 3, 12, 2, 2 - step); px('#fff', 7, 12, 2, 1 + step);
  bot.style.transform = `translate(${x}px,${y}px)`;
  if (bored) {
    n = (n + 1) % lines.length;
    say.textContent = lines[n]; say.hidden = false;
    idle = t; hideAt = t + 7000;
  }
  if (t > hideAt) say.hidden = true;
  say.style.left = Math.max(8, Math.min(x - 80, innerWidth - 230)) + 'px';
  say.style.top = (y > 90 ? y - 70 : y + 64) + 'px';
}
requestAnimationFrame(tick);

/* ---------- music that survives page changes ----------
   While music plays, other pages open in a full-screen frame,
   so this page (and its audio) never unloads. */
const musicBtn = () => document.querySelector('.orbital-actions [aria-label$="music"]');
if (framed) {
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'orbital-pill-btn'; btn.textContent = '♪';
  btn.onclick = () => parent.postMessage({ uk8: 'toggle' }, '*');
  document.querySelector('.orbital-actions')?.prepend(btn);
  addEventListener('message', e => {
    if (e.source !== parent || e.data?.uk8 !== 'state') return;
    btn.textContent = e.data.on ? '♪ on' : '♪';
    btn.classList.toggle('sfx-on', e.data.on);
  });
  parent.postMessage({ uk8: 'page', url: location.href, title: document.title }, '*');
} else {
  window.UK8Go = url => {
    if (!frame && !musicBtn()?.classList.contains('sfx-on')) return false;
    if (!frame) { frame = add('iframe', { id: 'uk8frame', name: 'uk8frame', title: 'Page' }); root.style.overflow = 'hidden'; }
    frame.src = url;
    return true;
  };
  addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.target === '_blank' || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const u = new URL(a.href);
    if (u.protocol !== location.protocol || u.host !== location.host || !u.pathname.endsWith('.html') || u.pathname === location.pathname) return;
    if (window.UK8Go(u.href)) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow) return;
    if (e.data?.uk8 === 'toggle') musicBtn()?.click();
    if (e.data?.uk8 === 'page') {
      document.title = e.data.title;
      try { history.replaceState(null, '', e.data.url); } catch (err) {}
      frame.focus();
    }
    e.source.postMessage({ uk8: 'state', on: !!musicBtn()?.classList.contains('sfx-on') }, '*');
  });
}
})();
