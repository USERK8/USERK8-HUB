(() => {
  'use strict';
  const k8 = document.documentElement.dataset.theme === 'k8';
  const KEY = 'uk8_music';
  const STEP = 60 / (k8 ? 72 : 92) / 4;
  const CHORDS = [[50, 57, 60, 64, 65], [46, 53, 57, 62, 65], [41, 48, 57, 60, 64], [43, 50, 55, 59, 62]];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let ac, out, echo, timer, next = 0, step = 0;

  function voice(m, t, dur, type, peak, attack, cutoff, send) {
    const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = type;
    o.frequency.value = hz(m);
    o.detune.value = (Math.random() - 0.5) * (k8 ? 28 : 10);
    f.type = 'lowpass';
    f.frequency.value = cutoff;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(out);
    if (send) g.connect(echo);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function play(t) {
    const beat = step % 16, bar = Math.floor(step / 16);
    const chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];
    const part = Math.floor(bar / 8) % 4; // calm, moving, full, drifting
    if (step % 32 === 0) {
      chord.slice(1).forEach(m => voice(m, t, STEP * 36, k8 ? 'triangle' : 'sawtooth', k8 ? 0.035 : 0.022, 1.8, k8 ? 1400 : 700));
    }
    if (beat === 0 || (beat === 10 && part === 2)) voice(chord[0] - 12, t, STEP * 9, 'sine', 0.16, 0.05, 400);
    if (k8) {
      // slow music box, leaving random gaps
      if (beat % 4 === 0 && Math.random() < 0.7) {
        voice(chord[1 + Math.floor(Math.random() * 4)] + 12, t, 1.6, 'triangle', 0.09, 0.005, 2600, true);
      }
      return;
    }
    if (part > 0 && part < 3 && beat % 2 === 0) {
      const m = chord[1 + [0, 1, 2, 3, 2, 1, 3, 2][beat / 2]] + 12;
      voice(m, t, STEP * 3, 'square', 0.022, 0.01, part === 2 ? 2200 : 1100, true);
    }
    if (part === 2 && beat % 8 === 0) voice(26, t, 0.35, 'sine', 0.22, 0.01, 200);
    if (beat === 4 && Math.random() < 0.25) {
      voice(chord[2 + Math.floor(Math.random() * 3)] + 24, t, 2.2, 'sine', 0.05, 0.01, 6000, true);
    }
  }

  function start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || ac) return;
    ac = new AC();
    ac.resume();
    out = ac.createGain();
    out.gain.setValueAtTime(0.0001, ac.currentTime);
    out.gain.linearRampToValueAtTime(0.7, ac.currentTime + 2);
    out.connect(ac.destination);
    echo = ac.createDelay(2);
    echo.delayTime.value = STEP * 3;
    const fb = ac.createGain();
    fb.gain.value = 0.38;
    echo.connect(fb); fb.connect(echo); echo.connect(out);
    next = ac.currentTime + 0.1;
    step = 0;
    const fill = () => {
      if (next < ac.currentTime) next = ac.currentTime;
      // schedule ahead so background tabs do not stutter
      while (next < ac.currentTime + 1.5) { play(next); next += STEP; step++; }
    };
    fill();
    timer = setInterval(fill, 200);
  }

  function stop() {
    clearInterval(timer);
    if (ac) ac.close();
    ac = null;
  }

  const actions = document.querySelector('.orbital-actions');
  if (!actions) return;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'orbital-pill-btn';
  const label = () => {
    btn.textContent = ac ? '♪ on' : '♪';
    btn.classList.toggle('sfx-on', !!ac);
    btn.setAttribute('aria-label', ac ? 'Stop music' : 'Play music');
  };
  const save = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  btn.addEventListener('click', () => {
    if (ac) { stop(); save('0'); } else { start(); save('1'); }
    label();
  });
  actions.prepend(btn);
  label();

  // browsers block sound until the visitor interacts, so resume on the first tap or key
  let wanted = false;
  try { wanted = localStorage.getItem(KEY) === '1'; } catch (e) {}
  if (wanted) {
    const resume = e => {
      if (btn.contains(e.target)) return;
      removeEventListener('click', resume, true);
      removeEventListener('keydown', resume, true);
      start();
      label();
    };
    addEventListener('click', resume, true);
    addEventListener('keydown', resume, true);
  }
})();
