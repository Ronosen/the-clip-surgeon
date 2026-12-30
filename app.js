{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const tall = innerHeight > innerWidth;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const span = (v, a, b) => clamp((v - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const soft = k => k * k * (3 - 2 * k);
const out = k => 1 - (1 - k) ** 4;
const reelFile = tall ? 'reel-tall' : 'reel';
document.documentElement.classList.toggle('calm', calm);

/* ---------- rings of ticks: the clock dial and the halo behind the contact logo ---------- */
const NS = 'http://www.w3.org/2000/svg';
const ring = (svg, r, n, every, len) => { for (let i = 0; i < n; i++) {
  const l = document.createElementNS(NS, 'line'), big = i % every === 0;
  for (const [k, v] of Object.entries({ y1: -r, y2: -r + (big ? len * 1.9 : len), 'stroke-width': big ? 5 : 2, stroke: big ? '#14d2e8' : '#7d959d', transform: `rotate(${i * 360 / n})` })) l.setAttribute(k, v);
  svg.append(l);
} };
ring($('ticks'), 492, 60, 5, 14);
ring($('halo'), 330, 60, 5, 14); ring($('halo'), 410, 120, 10, 12); ring($('halo'), 494, 180, 15, 10);

/* ---------- videos in orbit ---------- */
const orbit = $('orbit'), pin = $('pin'), label = $('label');
const rest = touch ? 'Tap a video to preview it' : 'Hover a video to preview it';
let face = 'am', tiles = [], popped = null, swap = 1, D = 0;
label.textContent = rest;
const ratio = v => v.shape === 'wide' ? 16 / 9 : v.shape === 'square' ? 1 : 9 / 16;
/* each video is a slice from the rim to the hub, cut with an even gap between neighbours */
const HUB = .112, RIM = .447, MID = .3, GAP = .0042;
const slice = n => {
  const half = Math.PI / n, pts = [], edge = r => half - Math.asin(GAP / r);
  for (let i = 0; i <= 14; i++) { const a = edge(RIM) * (i / 7 - 1); pts.push([RIM * Math.sin(a), -RIM * Math.cos(a)]); }
  for (let i = 6; i >= 0; i--) { const a = edge(HUB) * (i / 3 - 1); pts.push([HUB * Math.sin(a), -HUB * Math.cos(a)]); }
  return `polygon(${pts.map(([x, y]) => `${(50 + x * 100).toFixed(2)}% ${(50 + y * 100).toFixed(2)}%`).join()})`;
};
const card = $('card'), cardVid = $('card-video');
const build = () => {
  unpop(); orbit.replaceChildren();
  const shape = slice(SITE[face].length);
  tiles = SITE[face].map((v, i) => {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'tile'; el.setAttribute('aria-label', `${v.type}, play`);
    el.innerHTML = `<span class="slice" style="clip-path:${shape}"><video src="media/${v.id}-dot.mp4" poster="media/${v.id}-dot.jpg" muted loop playsinline preload="${SITE.movingSlices ? 'auto' : 'none'}" tabindex="-1"></video></span>`;
    const o = { el, v, i, x: 0, y: 0, vid: el.querySelector('video') };
    el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && docked && pop(o));
    el.addEventListener('pointerleave', e => e.pointerType === 'mouse' && !card.contains(e.relatedTarget) && unpop());
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) pop(o); });
    el.addEventListener('blur', () => { if (!touch && popped === o && !el.matches(':hover') && !card.matches(':hover')) unpop(); });
    el.addEventListener('click', e => { if (touch && popped !== o) return pop(o); play(SITE[face], i, e); });
    orbit.append(el); return o;
  });
  if (live) runDots(true);
};
const pop = o => {
  if (popped === o) return;
  popped?.el.classList.remove('pop'); popped = o;
  const r = ratio(o.v), wide = r > 1, W = pin.clientWidth, H = pin.clientHeight;
  const h = wide ? Math.min(D * .66, 480, W * .86) / r : Math.min(D * .7, 500, H * .62), w = h * r;
  const m = 14, top = 74, x = clamp(W / 2 + o.x, w / 2 + m, W - w / 2 - m), y = clamp(H / 2 + 34 + o.y, h / 2 + top, H - h / 2 - m);
  Object.assign(card.style, { width: w + 'px', height: h + 'px', left: x - w / 2 + 'px', top: y - h / 2 + 'px' });
  /* grow out of the slice itself */
  card.style.transformOrigin = `${W / 2 + o.x - x + w / 2}px ${H / 2 + 34 + o.y - y + h / 2}px`;
  o.el.classList.add('pop'); orbit.classList.add('busy'); label.classList.add('off');
  card.classList.remove('open'); void card.offsetWidth; card.classList.add('open');
  cardVid.poster = `media/${o.v.id}.jpg`; cardVid.src = `media/${o.v.id}-loop.mp4`; cardVid.play().catch(() => {});
  $('card-type').textContent = o.v.type;
};
function unpop() {
  if (!popped) return;
  popped.el.classList.remove('pop'); popped = null;
  orbit.classList.remove('busy'); label.classList.remove('off'); card.classList.remove('open'); cardVid.pause();
}
card.addEventListener('pointerleave', e => e.pointerType === 'mouse' && e.relatedTarget !== popped?.el && !popped?.el.contains(e.relatedTarget) && unpop());
card.addEventListener('click', e => popped && play(SITE[face], popped.i, e));
pin.addEventListener('click', e => { if (touch && popped && !e.target.closest('.tile,.play,.card')) unpop(); });
const runDots = on => SITE.movingSlices && tiles.forEach(o => { const v = o.vid; on && !calm ? v.play().catch(() => {}) : v.pause(); });

for (const b of document.querySelectorAll('[data-face]')) b.onclick = () => {
  if (b.dataset.face === face || swap < 1) return;
  for (const x of document.querySelectorAll('[data-face]')) x.setAttribute('aria-pressed', x === b);
  face = b.dataset.face; swap = calm ? 1 : -1; if (calm) build();
};


/* ---------- the tunnel: every video on the wall, moved only by the visitor's scroll ---------- */
const world = $('world'), walls = [], RINGS = 9, SIDES = 6;
const files = [...SITE.am, ...SITE.pm].map(v => v.id);
for (let k = 0; k < RINGS; k++) {
  const hoop = document.createElement('i'); hoop.className = 'hoop'; world.append(hoop); walls.push({ el: hoop, k: k + .5 });
  for (let s = 0; s < SIDES; s++) { const im = new Image(); im.src = `media/${files[(k * 5 + s * 7) % files.length]}-tile.jpg`; im.alt = ''; world.append(im); walls.push({ el: im, k, a: s * 60 + k * 11 }); }
}
['Shorts', 'Events', 'Brands'].forEach((t, i) => { const b = document.createElement('b'); b.textContent = t; world.append(b); walls.push({ el: b, k: 2.3 + i * 2.5, word: true }); });
let step = 0, lens = 0;
const layTunnel = () => {
  const W = pin.clientWidth, H = pin.clientHeight, R = Math.max(W * .36, H * .5), h = R * 1.0, w = h * 9 / 16; step = w * 1.16; lens = Math.max(W, H) * .5;
  $('tunnel').style.perspective = lens + 'px';
  for (const o of walls) {
    const z = `translateZ(${-o.k * step}px)`;
    if (o.word) o.el.style.transform = `translate(-50%,-50%) ${z}`;
    else if (o.a === undefined) { o.el.style.width = o.el.style.height = R * 2 + 'px'; o.el.style.transform = `translate(-50%,-50%) ${z}`; }
    else { o.el.style.width = w + 'px'; o.el.style.height = h + 'px';
      /* pictures on the left-hand wall are turned round so everyone stands upright */
      o.el.style.transform = `translate(-50%,-50%) ${z} rotateZ(${o.a}deg) translateX(${R}px) rotateY(-90deg)${Math.cos(o.a * Math.PI / 180) < -.01 ? ' rotateZ(180deg)' : ''}`; }
  }
};

/* ---------- the opening cut: the reel stops, a blade crosses it and the halves part ---------- */
const film = $('film'), reel = $('reel'), box = $('reelbox'), halves = [$('half-a'), $('half-b')], poster = new Image();
reel.poster = poster.src = `media/${reelFile}.jpg`; reel.src = `media/${reelFile}.mp4`;
let split = false, docked = false, live = false, turn = 0, speed = 1, last = performance.now(), seen = true, sizes = '';
const freeze = () => {
  const W = pin.clientWidth, H = pin.clientHeight, src = reel.readyState > 1 ? reel : poster, sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
  if (!sw) return false;
  const k = Math.max(W / sw, H / sh);
  for (const c of halves) { c.width = W; c.height = H; c.getContext('2d').drawImage(src, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k); }
  return true;
};
const watching = () => seen && !split && !calm && !$('dialog').open;
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) { reel.pause(); runDots(false); live = false; } }).observe(pin);

const frame = now => {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!seen) return;
  const W = pin.clientWidth, H = pin.clientHeight;
  D = Math.min(W * .98, H - 96);
  if (sizes !== W + 'x' + H) { sizes = W + 'x' + H; layTunnel(); if (split) freeze(); }
  const p = calm ? 1 : clamp(-film.getBoundingClientRect().top / (film.offsetHeight - H));

  const want = p > .004;
  if (want !== split && (!want || freeze() || p > .1)) { split = want; box.classList.toggle('split', split); }
  if (watching()) { if (reel.paused) reel.play().catch(() => {}); } else if (!reel.paused) reel.pause();
  const e = soft(span(p, .035, .2)), gone = e >= 1;
  box.style.visibility = gone ? 'hidden' : ''; 
  halves.forEach((c, i) => { const s = i ? 1 : -1; c.style.transform = `perspective(1200px) translate3d(0,${s * e * 64}%,${e * 260}px) rotateX(${s * e * 24}deg)`; });
  $('blade').style.transform = `rotate(-4deg) scaleX(${soft(span(p, .002, .035))})`; $('blade').style.opacity = 1 - span(p, .04, .09);
  $('over').style.opacity = 1 - span(p, .003, .03); $('over').inert = p > .02; $('over').style.visibility = p > .03 ? 'hidden' : '';

  /* through the tunnel; the clock waits at the far end */
  const q = span(p, .05, .74), cam = q * (RINGS + .4) * step, through = q > 0 && q < 1 && !calm;
  $('tunnel').style.visibility = through ? 'visible' : 'hidden';
  if (through) {
    world.style.transform = `translateZ(${cam}px) rotateZ(${q * 26 - 13}deg)`;
    for (const o of walls) { const d = o.k * step - cam;   /* distance still ahead of the lens */
      const on = d > -lens * .92 && d < step * 7; o.el.style.visibility = on ? '' : 'hidden';
      if (on) o.el.style.opacity = o.word ? span(d, step * 3.4, step * 2) * span(d, -lens * .25, step * .5) : span(d, step * 7, step * 2.5); }
  }
  const near = calm ? 1 : soft(span(p, .5, .8)), s = 1 / (1 + (1 - near) * 9);
  docked = near >= 1;
  const ck = $('clock'); ck.style.visibility = p > .5 ? 'visible' : 'hidden'; ck.style.opacity = span(p, .5, .6); ck.style.transform = `scale(${s})`; ck.inert = !docked;
  $('face').style.opacity = calm ? 1 : span(p, .78, .84); $('face').inert = !docked;

  /* one slow clockwise turn every 2.5 minutes, easing to a stop under the pointer */
  speed += ((popped ? 0 : 1) - speed) * Math.min(1, dt * 5);
  if (!calm) turn += dt * speed * Math.PI * 2 / 150;
  if (!docked) unpop();
  if (swap < 1) { const was = swap; swap = Math.min(1, swap + dt * 2.2); if (was < 0 && swap >= 0) build(); }
  if (p > .5) tiles.forEach(o => {
    const inn = calm ? 1 : out(span(p, .54 + o.i * .008, .72 + o.i * .008)), sw = clamp(Math.abs(swap) * 1.9 - o.i * .075);
    const a = turn + (o.i / tiles.length) * Math.PI * 2 - (1 - inn) * 1.2 - (1 - out(sw)) * .5 * Math.sign(swap || 1);
    o.x = Math.sin(a) * D * MID; o.y = -Math.cos(a) * D * MID;
    o.el.style.transform = `rotate(${a}rad) scale(${Math.max(.001, inn * sw) * (popped === o ? 1.035 : 1)})`;
    o.vid.style.transform = `rotate(${-a}rad)`;   /* people stay upright while the slice turns */
  });
  if (docked !== live) { live = docked; runDots(live); }
};
build(); requestAnimationFrame(frame);
/* "Work" lands on the finished clock */
for (const a of document.querySelectorAll('[href="#work"]')) a.onclick = e => {
  e.preventDefault(); scrollTo({ top: film.offsetTop + (film.offsetHeight - pin.clientHeight) * .92, behavior: calm ? 'auto' : 'smooth' });
};

/* ---------- player ---------- */
const dlg = $('dialog'), dv = $('d-video'); let list = [], at = 0;
const load = i => {
  at = (i + list.length) % list.length; const v = list[at];
  dv.poster = `media/${v.id}.jpg`; dv.src = `media/${v.id}.mp4`; dv.style.aspectRatio = v.reel && !tall ? '16/9' : ratio(v);
  $('d-type').textContent = v.type;
  if (v.credit) { const s = document.createElement('small'); s.textContent = v.credit; $('d-type').append(s); }
  $('d-prev').hidden = $('d-next').hidden = list.length < 2;
  dv.play().catch(() => {});
};
const play = (l, i, e) => {
  list = l;
  const r = e?.currentTarget?.getBoundingClientRect?.(), x = e?.clientX || (r ? r.left + r.width / 2 : innerWidth / 2), y = e?.clientY || (r ? r.top + r.height / 2 : innerHeight / 2);
  dlg.style.setProperty('--ox', x + 'px'); dlg.style.setProperty('--oy', y + 'px');
  dlg.showModal(); $('d-close').focus(); reel.pause(); runDots(false); load(i);
};
$('play').onclick = e => popped ? play(SITE[face], popped.i, e) : play([{ id: reelFile, type: 'Showreel', reel: true }], 0, e);
$('watch').onclick = e => play([{ id: reelFile, type: 'Showreel', reel: true }], 0, e);
$('d-prev').onclick = () => load(at - 1);
$('d-next').onclick = () => load(at + 1);
$('d-close').onclick = () => dlg.close();
dlg.addEventListener('keydown', e => { if (e.target === dv || list.length < 2) return; if (e.key === 'ArrowRight') load(at + 1); if (e.key === 'ArrowLeft') load(at - 1); });
dlg.onclose = () => { dv.pause(); dv.removeAttribute('src'); dv.load(); if (seen && !calm && live) runDots(true); last = performance.now(); };


/* ---------- the operating table: one shot opened into its layers by the scroll ---------- */
const craft = $('craft'), layers = $('layers'), sheets = [...layers.children], steps = [...$('steps').children];
$('wave').innerHTML = Array.from({ length: 34 }, (_, i) => { const h = 12 + 96 * Math.abs(Math.sin(i * 1.7) * Math.sin(i * .61 + 1)); return `<rect x="${i * 10 + 2}" y="${60 - h / 2}" width="4" height="${h}"/>`; }).join('');
const operate = () => {
  const r = craft.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const flat = calm || craft.offsetHeight < innerHeight * 1.6, p = flat ? .5 : clamp(-r.top / (craft.offsetHeight - innerHeight));
  const open = soft(span(p, .02, .2)) * (1 - soft(span(p, .86, .99))), at = flat ? -1 : Math.min(3, Math.floor(span(p, .1, .86) * 4));
  layers.style.transform = `rotateX(${open * 4}deg) rotateY(${mix(0, mix(-46, -30, p), open)}deg)`;
  const gap = layers.offsetWidth * .44;
  sheets.forEach((l, i) => { l.style.transform = `translateZ(${(i - 1.5) * gap * open + i}px)`; l.classList.toggle('on', at < 0 || i <= at || p > .86); l.classList.toggle('now', i === at && p <= .86); });
  layers.style.setProperty('--open', open);
  steps.forEach((s, i) => s.classList.toggle('now', at < 0 || i === at));
};

/* ---------- headings opened by the blade, a portrait rebuilt from tiles: each plays once ---------- */
const photo = $('photo'), CX = 9, CY = 11;
for (let i = 0; i < CX * CY; i++) { const t = document.createElement('i'), x = i % CX, y = Math.floor(i / CX); t.style.cssText = `--x:${x / (CX - 1) * 100}%;--y:${(y + 4.6) / 15 * 100}%;--d:${Math.round(Math.hypot(x - 4, y - 5) * 75 + (i * 37 % 11) * 12)}ms`; photo.append(t); }
const once = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); once.unobserve(e.target); } }), { threshold: .3 });
/* watch the block, not the heading: a fully clipped heading never counts as on screen */
document.querySelectorAll('.cut').forEach(el => once.observe(el.parentElement)); once.observe(photo);

/* ---------- before and after: shows itself once, then waits ---------- */
const wipe = $('wipe'), wiper = $('wiper'); let touched = calm, shown = 0;
const setWipe = v => wipe.style.setProperty('--x', v + '%');
wiper.onpointerdown = () => { touched = true; };
wiper.oninput = e => { touched = true; setWipe(e.target.value); };
const lower = now => {
  requestAnimationFrame(lower); operate();
  const c = $('contact').getBoundingClientRect(); if (c.top < innerHeight && !calm) $('halo').style.transform = `translate(-50%,-50%) rotate(${(innerHeight - c.top) * .03}deg)`;
  if (touched) return;
  const r = wipe.getBoundingClientRect(); if (!shown && r.top < innerHeight * .45 && r.bottom > 0) shown = now;
  if (shown) { const t = clamp((now - shown) / 2600), v = 50 + 30 * Math.sin(t * Math.PI * 2) * (1 - t); setWipe(v); wiper.value = v; if (t === 1) touched = true; }
};
requestAnimationFrame(lower);
const mark = $('mark');
new IntersectionObserver(([e]) => { if (e.isIntersecting && !calm) { mark.currentTime = 0; mark.play().catch(() => {}); } }, { threshold: .6 }).observe(mark);
mark.ontimeupdate = () => { if (mark.currentTime > 4.6) mark.pause(); };

/* ---------- contact: only channels filled in content.js appear ---------- */
const c = SITE.contact, wa = c.whatsapp.replace(/\D/g, '');
const handle = u => decodeURIComponent(u.split('/').filter(Boolean).pop());
for (const [href, name, text] of [
  wa && ['https://wa.me/' + wa, 'WhatsApp', '+' + wa.replace(/^(254)(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3 $4')],
  c.email && ['mailto:' + c.email, 'Email', c.email],
  c.instagram && ['https://instagram.com/' + c.instagram.replace('@', ''), 'Instagram', '@' + c.instagram.replace('@', '')],
  c.tiktok && ['https://tiktok.com/@' + c.tiktok.replace('@', ''), 'TikTok', '@' + c.tiktok.replace('@', '')],
  c.youtube && [c.youtube, 'YouTube', handle(c.youtube)],
].filter(Boolean)) {
  const a = document.createElement('a'), s = document.createElement('span'); a.href = href; s.textContent = name; a.append(s, text);
  if (!href.startsWith('mailto')) { a.target = '_blank'; a.rel = 'noopener'; }
  $('links').append(a);
}
$('how').textContent = wa || c.email ? 'Or write here. Your message opens in ' + [wa && 'WhatsApp', c.email && 'your email app'].filter(Boolean).join(' or ') + ', ready to send.' : 'Write your message, copy it and send it to me.';
const brief = () => { const f = new FormData($('brief')); return `Hi TCS, I'm ${f.get('name')}.\nI need: ${f.get('type')}\n\n${f.get('msg')}`; };
const acts = [
  wa && ['Send on WhatsApp', () => window.open(`https://wa.me/${wa}?text=${encodeURIComponent(brief())}`, '_blank', 'noopener')],
  c.email && ['Send by email', () => { location.href = `mailto:${c.email}?subject=${encodeURIComponent('Message from your website')}&body=${encodeURIComponent(brief())}`; }],
  !(wa || c.email) && ['Copy message', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(brief()); } catch {
      const t = document.createElement('textarea'); t.value = brief(); t.setAttribute('aria-label', 'Your message');
      $('send').append(t); t.select(); ok = document.execCommand('copy'); if (ok) t.remove();
    }
    $('sent').textContent = ok ? 'Copied. Paste it into a message to me.' : 'Your browser blocked copying, so here is the text to copy by hand.';
  }],
].filter(Boolean);
for (const [text, fn] of acts.reverse()) { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.onclick = () => $('brief').reportValidity() && fn(); $('send').prepend(b); }
$('brief').onsubmit = e => e.preventDefault();
}
