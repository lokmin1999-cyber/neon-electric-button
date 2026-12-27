const btn = document.getElementById('btn');
const canvas = document.getElementById('arcs');
const ctx = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H, hover = false, burst = 0, last = 0;

function resize() {
  const r = canvas.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  W = r.width; H = r.height;
  canvas.width = W * d; canvas.height = H * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}

// Point on the pill outline, t from 0 to 1, pushed outward by "off" pixels
function pillPoint(t, off) {
  const w = btn.offsetWidth, h = btn.offsetHeight, r = h / 2 + off;
  const x = btn.offsetLeft, cy = btn.offsetTop + h / 2;
  const s = w - h, arc = Math.PI * h / 2, total = 2 * s + 2 * arc;
  let d = (((t % 1) + 1) % 1) * total;
  if (d < s) return [x + h / 2 + d, cy - r];
  d -= s;
  if (d < arc) { const a = -Math.PI / 2 + d / arc * Math.PI; return [x + w - h / 2 + Math.cos(a) * r, cy + Math.sin(a) * r]; }
  d -= arc;
  if (d < s) return [x + w - h / 2 - d, cy + r];
  d -= s;
  const a = Math.PI / 2 + d / arc * Math.PI;
  return [x + h / 2 + Math.cos(a) * r, cy + Math.sin(a) * r];
}

function bolt(start, len, spread, color) {
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const fade = Math.sin(i / 12 * Math.PI);
    const p = pillPoint(start + len * i / 12, (Math.random() - .35) * spread * fade);
    i ? ctx.lineTo(...p) : ctx.moveTo(...p);
  }
  ctx.strokeStyle = ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.lineWidth = .8 + Math.random() * 1.2;
  ctx.stroke();
}

function frame(time) {
  requestAnimationFrame(frame);
  if (time - last < (calm ? 500 : 55)) return;   // flicker speed
  last = time;
  ctx.clearRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';

  const on = btn.getAttribute('aria-pressed') === 'true';
  const spread = 14 + (hover ? 5 : 0) + (on ? 8 : 0) + burst * 30;
  const drift = calm ? 0 : Math.sin(time / 900) * .03;
  const left = .87 + drift, right = .37 + drift;   // the two ends of the pill

  for (let i = 0; i < (on ? 4 : 2); i++) {
    bolt(left + Math.random() * .08 - .04, .11, spread, i % 2 ? '#ffb347' : '#8f7bff');
    bolt(right + Math.random() * .1 - .05, .13, spread, i % 2 ? '#ff7ae0' : '#ffb347');
  }
  if (on || burst > .05) {
    for (let i = 0; i < 4; i++) bolt(Math.random(), .09, spread, '#66d9ff');
  }
  burst *= .8;
}

btn.addEventListener('pointerenter', () => hover = true);
btn.addEventListener('pointerleave', () => hover = false);

btn.addEventListener('click', e => {
  btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') !== 'true');
  burst = 1;
  const box = document.createElement('i');
  const dot = document.createElement('i');
  box.className = 'ripple-box';
  dot.className = 'ripple';
  // keyboard clicks have no pointer position, so ripple from the center
  dot.style.left = (e.detail ? e.offsetX : btn.offsetWidth / 2) + 'px';
  dot.style.top = (e.detail ? e.offsetY : btn.offsetHeight / 2) + 'px';
  box.appendChild(dot);
  btn.appendChild(box);
  setTimeout(() => box.remove(), 650);
});
// let the click position refer to the button, not the text inside it
btn.querySelector('span').style.pointerEvents = 'none';

addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
