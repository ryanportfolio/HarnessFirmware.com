import { createFilm, chapters, duration, captions } from './film.js';

async function start() {
  if (matchMedia('(max-width: 550px)').matches) document.querySelector('details').open = true;
  const stage = document.querySelector('#stage');
  const button = document.querySelector('button');
  const range = document.querySelector('input');
  const speed = document.querySelector('select');
  const clock = document.querySelector('time');
  const at = new URLSearchParams(location.search).get('t');
  const faces = ['781 72px Lineal', '500 34px "Harness Text"', '400 26px "Departure Mono"', 'italic 600 34px Fraunces'];
  await Promise.all(faces.map(font => document.fonts.load(font)));
  const draw = createFilm(stage.getContext('2d'));
  range.max = duration;
  for (const t of chapters.slice(1)) {
    const tick = document.createElement('i');
    tick.style.left = `calc(${t / duration * 100}% + ${8 - 16 * t / duration}px)`;
    range.parentElement.append(tick);
  }
  let t = 0, running = false, last = 0, request;
  const stamp = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function show(seconds) {
    t = Math.round(Math.max(0, Math.min(duration, Number(seconds) || 0)) * 1e6) / 1e6;
    draw(t);
    range.value = t;
    clock.textContent = `${stamp(t)} / ${stamp(duration)}`;
    button.textContent = t >= duration ? 'Replay' : running ? 'Pause' : 'Play';
  }
  function pause() {
    running = false;
    cancelAnimationFrame(request);
    button.textContent = t >= duration ? 'Replay' : 'Play';
  }
  function loop(now) {
    if (!running) return;
    show(t + Math.max(0, now - last) * speed.value / 1000);
    last = now;
    if (t === duration) pause();
    else request = requestAnimationFrame(loop);
  }
  function play() {
    if (running) return;
    running = true;
    if (t === duration) show(0);
    button.textContent = 'Pause';
    last = performance.now();
    request = requestAnimationFrame(loop);
  }
  function seek(s) { pause(); show(s); }
  const toggle = () => running ? pause() : play();
  button.onclick = stage.onclick = toggle;
  range.oninput = () => seek(range.value);
  addEventListener('keydown', event => {
    if (event.target.closest('details') || event.target === speed || event.metaKey) return;
    // Some layouts produce brackets with AltGr (reported as Ctrl+Alt on Windows).
    const bracket = event.key === '[' || event.key === ']';
    if ((event.altKey || event.ctrlKey) && !(bracket && event.ctrlKey && event.altKey)) return;
    switch (event.key) {
      case ' ': if (!event.repeat) toggle(); break;
      case 'ArrowRight': seek(t + 1); break;
      case 'ArrowLeft': seek(t - 1); break;
      case '[': seek(chapters.filter(s => s < t - 0.15).pop() ?? 0); break;
      case ']': seek(chapters.find(s => s > t) ?? duration); break;
      default: return;
    }
    event.preventDefault();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  show(at);
  window.__anim = { seek, play, pause, get t() { return t; }, TOTAL: duration, captions, chapters };
  window.renderAt = seek;
  button.disabled = false;
  if (at === null) play();
}
start().catch(error => { document.querySelector('time').textContent = 'Could not load film'; console.error(error); });
