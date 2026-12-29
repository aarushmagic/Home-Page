const $ = (selector) => document.querySelector(selector);
const icon = (name) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fan = $('.fan');
const pager = $('.pager');
const shuffle = $('#shuffle');
const pageSize = 5;
let offset = 0;
let hand = [];

const ranks = ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'];
const suits = ['heart', 'spade', 'diamond', 'club'];

// Pre-bake fine background grain and a single HiDPI card-back bitmap so 47
// animating sleeves composite from one GPU texture instead of re-rasterizing SVG.
(() => {
  try {
    const grain = document.createElement('canvas');
    grain.width = grain.height = 160;
    const gctx = grain.getContext('2d');
    if (gctx) {
      const img = gctx.createImageData(160, 160);
      const data = img.data;
      let seed = 1337;
      for (let i = 0; i < data.length; i += 4) {
        seed = (seed * 16807) % 2147483647;
        const v = seed & 255;
        data[i] = data[i + 1] = data[i + 2] = v;
        data[i + 3] = 255;
      }
      gctx.putImageData(img, 0, 0);
      document.documentElement.style.setProperty('--grain-img', `url(${grain.toDataURL('image/png')})`);
    }
  } catch {}

  for (const project of projects) {
    if (!project.picture) continue;
    const base = new Image();
    base.src = 'assets/magic/' + project.picture;
    const moving = new Image();
    moving.src = 'assets/magic/' + project.picture + '#play';
  }

  // Only rasterize back.svg on http(s) where canvas export is not tainted.
  if (location.protocol !== 'file:') {
    const backImg = new Image();
    backImg.onload = async () => {
      try {
        if (backImg.decode) await backImg.decode();
        if (!backImg.naturalWidth || !backImg.naturalHeight) return;
        const c = document.createElement('canvas');
        c.width = 400;
        c.height = 580;
        const cctx = c.getContext('2d');
        if (!cctx) return;
        cctx.drawImage(backImg, 0, 0, c.width, c.height);
        const sample = cctx.getImageData(0, 0, 40, 40).data;
        let hasInk = false;
        for (let i = 3; i < sample.length; i += 4) {
          if (sample[i] > 16) {
            hasInk = true;
            break;
          }
        }
        if (!hasInk) return;
        cctx.globalCompositeOperation = 'destination-over';
        cctx.fillStyle = '#a32130';
        cctx.fillRect(0, 0, c.width, c.height);
        document.documentElement.style.setProperty('--card-back-img', `url(${c.toDataURL('image/png')})`);
      } catch {}
    };
    backImg.src = 'assets/magic/back.svg';
  }
})();

function card(project) {
  const index = projects.indexOf(project);
  const suit = project.suit || suits[index % 4];
  const pip = (project.rank || ranks[index % 13]) + icon(suit);
  const art = project.picture
    ? `<span class="art" style="--picture:url('${project.picture}');--moving:url('${project.picture}#play')"></span>`
    : `<span class="art">${icon(suit)}</span>`;
  const size = Math.min(11.5, 132 / project.title.length) / 100;
  return `<span class="face ${suit}" aria-hidden="true">
    ${icon('rule')}
    <span class="pip">${pip}</span>
    ${art}
    <span class="caption" style="--size:calc(var(--width) * ${size})">${project.title}</span>
    <span class="pip bottom">${pip}</span>
  </span>`;
}

function renderHand(randomize) {
  const batch = projects.slice(offset, offset + pageSize);
  // Put the first project in the middle of a full hand.
  const order = [[0], [0, 1], [1, 0, 2], [2, 0, 1, 3], [3, 1, 0, 2, 4]][batch.length - 1];
  if (!randomize) hand = order.map((i) => batch[i]);
  else if (hand.length > 1) {
    const first = hand[0];
    shuffleCards(hand);
    if (first === hand[0]) [hand[0], hand[1]] = [hand[1], hand[0]];
  }

  fan.innerHTML = hand
    .map(
      (project) => `<a class="pick" href="#${project.id}" aria-label="${project.title}">
      <span class="lift">${card(project)}<span class="hover-title" aria-hidden="true">${project.title}</span></span></a>`,
    )
    .join('');
  fan.insertAdjacentHTML(
    'beforeend',
    '<span class="sleeve" aria-hidden="true"><span class="lift"></span></span>'.repeat(52 - hand.length),
  );
  picks = [...fan.querySelectorAll('.pick')];
  shuffle.hidden = hand.length < 2;
  pager.hidden = projects.length <= pageSize;
  pager.textContent = `More cards (${offset / pageSize + 1}/${Math.ceil(projects.length / pageSize)})`;
  placeCards();
}

function shuffleCards(cards) {
  for (let i = cards.length - 1; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
}

const deck = $('#deck');
let picks = [];
const sleeves = fan.getElementsByClassName('sleeve');
const details = $('#projects');
const back = $('#return');
const compact = matchMedia('(orientation:portrait), (max-width:630px)');
const pageTitle = document.title;
let selected = null;

function projectView(project) {
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  const previous = projects[(index + projects.length - 1) % projects.length];
  const copy = project.summary || [project.lead, project.story, project.result];
  details.innerHTML = `<article aria-labelledby="project-title">
   <div class="packet" aria-hidden="true"></div>
   <div class="copy">
    <p class="tools">${project.tools}</p>
    <h2 tabindex="-1" id="project-title">${project.title}</h2>
    ${copy.map((line) => `<p>${line}</p>`).join('')}
    <div class="links">${projectLinks(project, { showArrow: false })}
     ${project.id === 'aarush-magic' ? '<button id="practice" aria-haspopup="dialog">Try a card trick</button>' : ''}
    </div>
    <nav aria-label="Project navigation">
     ${projects.length > 2 ? `<a href="#${previous.id}">Previous project</a>` : ''}
     ${projects.length > 1 ? `<a href="#${next.id}">Next project</a>` : ''}
    </nav>
   </div>
 </article>`;
  if ($('#practice')) $('#practice').onclick = startTrick;
}

// Store the tumbled scatter stream and foreground project cards. The 47
// crimson backs cascade in a rich, layered, tumbled ribbon across the table
// while all 5 face-up project cards float cleanly in front with equal emphasis.
let layout;
function pose(x, y, angle, scale = 1) {
  const { cw, ch } = layout;
  return `translate(${(x - cw / 2).toFixed(2)}px,${(y - ch / 2).toFixed(2)}px) rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
}

// Deterministic hash in [0, 1) so the tumbled scatter looks effortlessly
// tossed yet always balanced and well-framed across resizes.
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// Gentle sweeping ribbon spine framing the arched title above and the
// invitation below (slightly asymmetric flow, never a rigid mirror arc).
function streamAt(u) {
  const { w, h, ch } = layout;
  const x = w * (0.095 + 0.81 * u);
  // Subtle organic wave centered cleanly between subtitle and invitation.
  const arch = -Math.sin(u * Math.PI) * ch * 0.2;
  const sway = Math.sin(u * Math.PI * 1.85 - 0.35) * ch * 0.11;
  const y = h * 0.545 + arch + sway;
  return { x, y };
}

function arcPose(u) {
  const { x, y } = streamAt(u);
  const slope = (u - 0.5) * 26;
  return pose(x, y, slope, 0.9);
}

function placeCards() {
  if (!fan.firstElementChild) return;
  const w = fan.clientWidth,
    h = fan.clientHeight;
  const cw = parseFloat(getComputedStyle(picks[0]).width);
  if (!w || !h || !cw) return;
  const ch = cw / 0.705;
  const mobile = compact.matches;
  const cy = h * 0.526;
  layout = { w, h, cw, ch, mobile, cy, items: [] };
  const faces = picks;
  const count = sleeves.length;
  // Keep all of each project face visible on phones. The central card
  // of the first group sits a little higher than its neighbours.
  if (mobile) {
    const first = faces.length === 4 ? 2 : Math.min(3, faces.length);
    const split = first < faces.length;
    faces.forEach((el, i) => {
      const lower = i >= first;
      const n = lower ? faces.length - first : first;
      const slot = (lower ? i - first : i) - (n - 1) / 2;
      const x = w / 2 + slot * cw * (n === 3 ? 1.06 : 1.16);
      const y = cy + ch * ((split ? (lower ? 0.535 : -0.57) : 0) + Math.abs(slot) * 0.085);
      const angle = slot * (n === 3 ? 8 : 14) + (lower ? 1.5 : -1);
      const rest = pose(x, y, angle);
      layout.items.push({ el, face: true, rest });
      el.style.setProperty('--rest', rest);
      el.style.setProperty('--layer', i + 1);
    });
  } else {
    // Clamp every card's exact rotated vertical bounding box cleanly between
    // the subtitle above (29.5% h) and "Pick a card, any card." below (75% h).
    const topWall = h * 0.295;
    const bottomWall = h * 0.75;
    const clampCardY = (y, angle, scale) => {
      const r = (angle * Math.PI) / 180;
      const halfH = 0.5 * scale * (Math.abs(Math.sin(r)) * cw + Math.abs(Math.cos(r)) * ch);
      const lo = topWall + halfH;
      const hi = bottomWall - halfH;
      if (lo > hi) return (topWall + bottomWall) * 0.5;
      return Math.max(lo, Math.min(hi, y));
    };

    // 1. Build the 5 face-up project cards first (equal visual emphasis,
    //    poised individual tilts, generous spacing across the stream).
    const faceConfigs = [
      [{ u: 0.5, dy: -0.04, angle: -4, scale: 1.04 }],
      [
        { u: 0.33, dy: -0.06, angle: -8, scale: 1.02 },
        { u: 0.67, dy: 0.04, angle: 7, scale: 1.02 },
      ],
      [
        { u: 0.22, dy: 0.06, angle: -10, scale: 1.01 },
        { u: 0.5, dy: -0.06, angle: 4, scale: 1.04 },
        { u: 0.78, dy: 0.05, angle: -7, scale: 1.01 },
      ],
      [
        { u: 0.16, dy: 0.06, angle: -11, scale: 1.01 },
        { u: 0.39, dy: -0.07, angle: 6, scale: 1.03 },
        { u: 0.62, dy: 0.05, angle: -6, scale: 1.02 },
        { u: 0.84, dy: -0.04, angle: 9, scale: 1.0 },
      ],
      [
        { u: 0.095, dy: 0.04, angle: -11, scale: 1.01 },
        { u: 0.3, dy: -0.08, angle: 7, scale: 1.03 },
        { u: 0.505, dy: 0.03, angle: -6, scale: 1.04 },
        { u: 0.71, dy: -0.075, angle: 9, scale: 1.02 },
        { u: 0.905, dy: 0.035, angle: -8, scale: 1.0 },
      ],
    ];
    const specs = faceConfigs[faces.length - 1];
    const placedFaces = faces.map((el, i) => {
      const spec = specs[i];
      const pt = streamAt(spec.u);
      const y = clampCardY(pt.y + spec.dy * ch, spec.angle, spec.scale);
      const rad = (spec.angle * Math.PI) / 180;
      return {
        el,
        distance: spec.u,
        x: pt.x,
        y,
        angle: spec.angle,
        scale: spec.scale,
        cos: Math.cos(rad),
        sin: Math.sin(rad),
        face: true,
      };
    });

    // Exact oriented-box vs axis-aligned box intersection test (SAT) in a
    // face card's local unscaled coordinates.
    function boxHits(sleeve, f, sxMin, sxMax, syMin, syMax) {
      const dx = (sleeve.x - f.x) / f.scale;
      const dy = (sleeve.y - f.y) / f.scale;
      const cx = dx * f.cos + dy * f.sin;
      const cy = -dx * f.sin + dy * f.cos;
      const rel = ((sleeve.angle - f.angle) * Math.PI) / 180;
      const rc = Math.cos(rel),
        rs = Math.sin(rel);
      const hw = (0.5 * cw * sleeve.scale) / f.scale;
      const hh = (0.5 * ch * sleeve.scale) / f.scale;
      const ex = Math.abs(rc) * hw + Math.abs(rs) * hh;
      const ey = Math.abs(rs) * hw + Math.abs(rc) * hh;
      if (cx + ex <= sxMin || cx - ex >= sxMax || cy + ey <= syMin || cy - ey >= syMax) return false;
      const scx = (sxMin + sxMax) * 0.5,
        scy = (syMin + syMax) * 0.5;
      const shw = (sxMax - sxMin) * 0.5,
        shh = (syMax - syMin) * 0.5;
      const dux = scx - cx,
        duy = scy - cy;
      const pu = Math.abs(dux * rc + duy * rs);
      const pv = Math.abs(-dux * rs + duy * rc);
      const ru = Math.abs(rc) * shw + Math.abs(rs) * shh;
      const rv = Math.abs(rs) * shw + Math.abs(rc) * shh;
      return pu < hw + ru && pv < hh + rv;
    }

    // Two tight sacred zones per card: (1) top-left pip, (2) art + caption.
    // Leaves the outer flanks & corners open so neighboring crimson cards can
    // naturally fall over the edges without hiding any pip, drawing, or title.
    function intrudesSafeZone(sleeve, f) {
      return (
        boxHits(sleeve, f, -0.5 * cw, -0.26 * cw, -0.5 * ch, -0.16 * ch) ||
        boxHits(sleeve, f, -0.32 * cw, 0.32 * cw, -0.22 * ch, 0.26 * ch)
      );
    }

    // Check that a sleeve genuinely overlaps the white card's outer corner/rim
    // by at least a visible sliver (~12% of card width).
    function overlapsCard(sleeve, f) {
      return boxHits(sleeve, f, -0.42 * cw, 0.42 * cw, -0.45 * ch, 0.45 * ch);
    }

    // 2. Build the 47 tumbled crimson backs and interleave the special cards
    //    naturally into the deck order.
    const placedSleeves = [];
    for (let i = 0; i < count; i++) {
      const baseU = i / (count - 1);
      const u = Math.max(0, Math.min(1, baseU + (hash(i * 3 + 1) - 0.5) * 0.055));
      const pt = streamAt(u);
      const band = ch * (0.36 - 0.1 * u);
      const rawDy = (hash(i * 5 + 2) * 2 - 1) * band;
      const stray = i % 9 === 3 ? (hash(i + 17) > 0.5 ? 1 : -1) * ch * 0.12 : 0;
      const x = pt.x + (hash(i * 7 + 3) - 0.5) * cw * 0.52;
      const angle = (hash(i * 11 + 4) * 2 - 1) * 52 + (u - 0.5) * 14;
      const scale = 0.8 + hash(i * 13 + 5) * 0.15;
      const y = clampCardY(pt.y + rawDy + stray, angle, scale);
      placedSleeves.push({ el: sleeves[i], distance: u, x, y, angle, scale, face: false });
    }

    // Interleave faces and sleeves naturally along the stream first so we know
    // each face card's depth order in the pile.
    const combined = [...placedSleeves, ...placedFaces].sort(
      (a, b) => a.distance - (a.face ? 0.015 : 0) - (b.distance - (b.face ? 0.015 : 0)),
    );
    const faceOrder = new Map();
    combined.forEach((entry, idx) => {
      if (entry.face) faceOrder.set(entry, idx);
    });

    // Naturally weave 1 neighboring crimson card right over a safe outer edge
    // or corner of each special card (layered just above that face, and still
    // beneath the next face to the right so cards physically weave A < B < C).
    const tuckSpecs = [
      { lx: -0.74, ly: 0.36, dAngle: -16, scale: 0.88 }, // RSA: lower-left corner
      { lx: 0.74, ly: -0.26, dAngle: -20, scale: 0.87 }, // BambuControl: upper-right corner (under Linked Lamp)
      { lx: 0.76, ly: 0.24, dAngle: 12, scale: 0.89 }, // Linked Lamp: lower-right rim (under Sundial)
      { lx: 0.74, ly: 0.34, dAngle: -18, scale: 0.87 }, // Sundial: lower-right corner (under Aarush Magic)
      { lx: 0.74, ly: 0.26, dAngle: 22, scale: 0.89 }, // Aarush Magic: lower-right rim
    ];
    const usedTucks = new Set();
    placedFaces.forEach((f, fi) => {
      const fIdx = faceOrder.get(f);
      const spec = tuckSpecs[fi % tuckSpecs.length];
      let chosen = null;
      for (let step = 0; step < 16 && !chosen; step++) {
        const lx = spec.lx + Math.sign(spec.lx) * step * 0.025;
        const ly = spec.ly;
        const angle = f.angle + spec.dAngle;
        const tx = f.x + (lx * cw * f.cos - ly * ch * f.sin) * f.scale;
        const ty = clampCardY(f.y + (lx * cw * f.sin + ly * ch * f.cos) * f.scale, angle, spec.scale);
        const test = { x: tx, y: ty, angle, scale: spec.scale };
        // Only check readability against faces this sleeve will actually sit ABOVE.
        const clear = placedFaces.every((other) => faceOrder.get(other) > fIdx || !intrudesSafeZone(test, other));
        if (overlapsCard(test, f) && clear) {
          chosen = test;
        }
      }
      if (!chosen) return;
      let best = null,
        bestDist = Infinity;
      for (const s of placedSleeves) {
        if (usedTucks.has(s)) continue;
        const d = Math.hypot(s.x - chosen.x, s.y - chosen.y);
        if (d < bestDist) {
          bestDist = d;
          best = s;
        }
      }
      if (!best) return;
      best.x = chosen.x;
      best.y = chosen.y;
      best.angle = chosen.angle;
      best.scale = chosen.scale;
      best.overFace = f;
      usedTucks.add(best);
    });

    // Any sleeve layered above a face card that touches its pip, illustration,
    // or caption gets gently tucked behind that face, while safe rim overlaps
    // stay naturally layered right over the outer corner!
    combined.forEach((entry, idx) => {
      if (entry.face) return;
      if (entry.overFace) {
        entry.forceOrder = faceOrder.get(entry.overFace) + 0.35;
        return;
      }
      for (const f of placedFaces) {
        if (idx <= faceOrder.get(f)) continue;
        if (intrudesSafeZone(entry, f)) {
          entry.tuckBehind = Math.min(entry.tuckBehind ?? Infinity, faceOrder.get(f));
        }
      }
    });

    const ordered = combined
      .map((entry, idx) => ({
        entry,
        key:
          entry.forceOrder !== undefined
            ? entry.forceOrder + idx * 0.0001
            : entry.tuckBehind !== undefined
              ? entry.tuckBehind - 0.5 + idx * 0.001
              : idx,
      }))
      .sort((a, b) => a.key - b.key)
      .map(({ entry }) => entry);

    ordered.forEach((entry, idx) => {
      const rest = pose(entry.x, entry.y, entry.angle, entry.scale);
      layout.items.push({ el: entry.el, distance: entry.distance, face: entry.face, rest });
      entry.el.style.setProperty('--rest', rest);
      entry.el.style.setProperty('--layer', idx + 1);
    });
  }
  if (selected && !details.hidden) {
    // Keep these landing positions stable when another project is chosen.
    const bottom = deck.clientHeight;
    const chosenIndex = layout.items.findIndex(({ el }) => el === traveler);
    // Scatter cleanly off the viewport edges using the exact same 2D transform
    // signature as --rest so CSS transitions interpolate natively on the GPU.
    layout.items.forEach(({ el }, i) => {
      el.style.setProperty('--stagger', Math.abs(i - chosenIndex) * 6 + 'ms');
      if (mobile) return;
      const theta = (i / layout.items.length) * 2 * Math.PI + 1.28;
      const dx = Math.cos(theta),
        dy = Math.sin(theta);
      const depth = 0.8 + 0.2 * Math.sin(theta);
      const radius = 1 + 0.08 * Math.sin(i * 7.41) ** 2;
      const edge = Math.max(Math.abs(dx), Math.abs(dy));
      const x = w / 2 + (dx / edge) * (w / 2 + cw * 0.28) * radius;
      const y = bottom / 2 + (dy / edge) * (bottom / 2 + ch * (dy < 0 ? 0.52 : 0.38)) * radius;
      const spin = ((theta * 180) / Math.PI - 90) % 180;
      el.style.setProperty('--away', pose(x, y, spin, depth));
    });
    const rect = $('.packet').getBoundingClientRect();
    const bounds = deck.getBoundingClientRect();
    const spot = pose(
      rect.left - bounds.left + rect.width / 2,
      rect.top - bounds.top + rect.height / 2,
      -7,
      rect.width / cw,
    );
    deck.style.setProperty('--spot', spot);
    if (!mobile) return;
    const middle = rect.top - bounds.top + rect.height / 2;
    picks.forEach((card, i) => {
      const dir = i % 2 === 0 ? -1 : 1;
      const dx = cw * 0.34;
      const x = (dir === 1 ? w : 0) + dir * dx;
      const y = middle + ch * (i - 2) * 0.168;
      const turn = (i % 3 === 0 ? -1 : 1) * dir * (19 + i * 6);
      card.style.setProperty('--away', pose(x, y, turn, 0.83));
    });
  }
}

// The picked card travels outside the fan, independently of the scatter.
// Capture the visible pose in #deck coordinates before hover lets go.
let flight, roll;
let traveler;
function visiblePose(el) {
  const box = (el === traveler ? el : el.querySelector('.lift')).getBoundingClientRect();
  const bounds = deck.getBoundingClientRect();
  const matrix = new DOMMatrix(getComputedStyle(el).transform);
  return pose(
    box.left - bounds.left + box.width / 2,
    box.top - bounds.top + box.height / 2,
    (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI,
    Math.hypot(matrix.a, matrix.b),
  );
}

// Match the reference's eased interpolation and sine-shaped lift. Apply
// the turn on the inner card so both faces share exactly the same path.
function progressAt(time) {
  const p = (1 - Math.exp(-3.1 * time)) / (1 - Math.exp(-3.1));
  return p * p * (3 - 2 * p);
}
function cardFrames(source, target, startTurn, endTurn) {
  const a = new DOMMatrix(source),
    b = new DOMMatrix(target);
  const angle = (m) => (Math.atan2(m.b, m.a) * 180) / Math.PI;
  const size = (m) => Math.hypot(m.a, m.b);
  const { cw, ch, h } = layout;
  const travel = [],
    turns = [];
  for (let i = 0; i <= 60; i++) {
    const t = progressAt(i / 60);
    const mix = (from, to) => from + (to - from) * t;
    const lift = Math.sin(t * Math.PI);
    travel.push({
      transform: pose(
        cw / 2 + mix(a.e, b.e),
        ch / 2 + mix(a.f, b.f) - lift * h * 0.08,
        mix(angle(a), angle(b)),
        mix(size(a), size(b)),
      ),
    });
    turns.push({ transform: `perspective(1000px) rotateY(${mix(startTurn, endTurn)}deg)` });
  }
  return { travel, turns, startTurn, endTurn };
}
function restorePick() {
  if (!traveler) return;
  const index = picks.indexOf(traveler);
  traveler.classList.remove('chosen', 'returning');
  traveler.removeAttribute('tabindex');
  if (index < 0) traveler.remove();
  else fan.insertBefore(traveler, picks[index + 1] || sleeves[0]);
  traveler = null;
}
function fly(el, frames, duration, done) {
  const options = { duration, fill: 'both' };
  const current = el.animate(frames.travel, options);
  const turn = el.firstElementChild.animate(frames.turns, options);
  flight = current;
  roll = { turn, start: frames.startTurn, end: frames.endTurn };
  current.onfinish = () => {
    if (current !== flight) return;
    current.cancel();
    turn.cancel();
    flight = null;
    roll = null;
    done?.();
  };
}
// Clear a narrow space for the card. Close it only once the card has
// resumed its original stacking order, so the right edge never pops.
let roomAnims = [];
function clearRoom() {
  for (const a of roomAnims) a.cancel();
  roomAnims = [];
}
function makeRoom(pick, duration) {
  clearRoom();
  if (layout.mobile) return;
  const index = layout.items.findIndex((item) => item.el === pick);
  const neighbors = layout.items.slice(index + 1);
  for (const [i, item] of neighbors.entries()) {
    if (item.face) break;
    const amount = Math.max(0, 0.184 - i * 0.037);
    if (!amount) break;
    const shifted = amount * layout.cw + 'px 0';
    roomAnims.push(
      item.el.firstElementChild.animate(
        [
          { translate: '0px 0' },
          { translate: shifted, offset: 0.62 },
          { translate: shifted, offset: duration / (duration + 240) },
          { translate: '0px 0' },
        ],
        { duration: duration + 240 },
      ),
    );
  }
}
// Short-lived copies let the previous text and card fade without keeping
// an old project in the tab order or changing the next project's layout.
function fadePrevious(switching) {
  const oldCopy = $('#projects .copy');
  if (!oldCopy) return;
  const box = oldCopy.getBoundingClientRect();
  const copy = oldCopy.cloneNode(true);
  copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  copy.inert = true;
  copy.style.cssText =
    'position:absolute;z-index:120;pointer-events:none;animation:none;left:' +
    box.left +
    'px;top:' +
    box.top +
    'px;width:' +
    box.width +
    'px';
  deck.append(copy);
  const fade = copy.animate([{ opacity: getComputedStyle(oldCopy).opacity }, { opacity: 0 }], {
    duration: 170,
    fill: 'both',
  });
  fade.onfinish = () => copy.remove();
  if (switching && traveler) {
    const outgoing = traveler.cloneNode(true);
    outgoing.inert = true;
    outgoing.removeAttribute('href');
    const start = visiblePose(traveler);
    deck.append(outgoing);
    const slide = outgoing.animate(
      [
        { transform: start, opacity: 1 },
        { transform: start + ' translateX(20%) rotate(6deg)', opacity: 0 },
      ],
      { duration: 260, fill: 'both', easing: 'ease-out' },
    );
    slide.onfinish = () => outgoing.remove();
  }
}
let keyboardNav = false;
addEventListener(
  'keydown',
  (event) => {
    if (event.key === 'Tab') keyboardNav = true;
  },
  true,
);
addEventListener(
  'pointerdown',
  () => {
    keyboardNav = false;
  },
  true,
);
function finishReturn(pick) {
  restorePick();
  deck.classList.remove('returning');
  fan.inert = false;
  $('.stage-bar').inert = false;
  if (keyboardNav && pick?.isConnected) pick.focus({ preventScroll: true });
  else if (document.activeElement === pick) pick.blur();
}
function route(initial = false) {
  if (busy) return;
  const next = projects.find((project) => location.hash === '#' + project.id) || null;
  if (!initial && next === selected) return;
  const prior = selected;
  const opening = !!next;
  const switching = opening && !!prior;
  const animate = !initial && !reduced.matches;
  let pick = opening ? picks[hand.indexOf(next)] : traveler;
  let from = animate && !switching && pick ? visiblePose(pick) : null;
  let turn = opening ? 0 : 360;
  if (flight) {
    if (pick === traveler) {
      const t = progressAt(roll.turn.effect.getComputedTiming().progress ?? 0);
      turn = roll.start + (roll.end - roll.start) * t;
    }
    roll.turn.cancel();
    roll = null;
    flight.onfinish = null;
    flight.cancel();
    flight = null;
  }
  if (prior && animate) fadePrevious(switching);
  clearRoom();
  if (opening && traveler) restorePick();
  selected = next;
  if (opening) {
    projectView(next);
    if (!hand.includes(next)) {
      offset = Math.floor(projects.indexOf(next) / pageSize) * pageSize;
      renderHand(false);
      pick = picks[hand.indexOf(next)];
    }
    traveler = pick;
    deck.append(pick);
    pick.setAttribute('tabindex', '-1');
    pick.classList.add('chosen');
  } else if (pick) {
    pick.classList.remove('chosen');
    pick.classList.add('returning');
  }
  details.hidden = !opening;
  back.hidden = !opening;
  $('#play').hidden = opening;
  deck.classList.toggle('instant', initial && opening);
  deck.classList.toggle('returning', !opening && animate);
  deck.classList.toggle('open', opening);
  fan.inert = opening || animate;
  $('.stage-bar').inert = opening || animate;
  scrollTo(0, 0);
  placeCards();
  if (initial && opening) {
    deck.offsetHeight;
    deck.classList.remove('instant');
  }
  document.title = opening ? next.title + ' | Aarush Lanjharia' : pageTitle;
  if (opening) {
    if (!initial) $('#project-title').focus({ preventScroll: true });
    if (!animate) return;
    const spot = deck.style.getPropertyValue('--spot');
    if (switching) {
      const slot = new DOMMatrix(spot);
      from = pose(
        slot.e + layout.cw * 0.1,
        slot.f + layout.ch * 0.75,
        -16,
        Math.hypot(slot.a, slot.b) * 0.78,
      );
    }
    fly(pick, cardFrames(from, spot, turn, switching ? 0 : 360), switching ? 470 : 920);
  } else if (animate && pick) {
    const rest = pick.style.getPropertyValue('--rest');
    makeRoom(pick, 760);
    fly(pick, cardFrames(from, rest, turn, 0), 760, () => finishReturn(pick));
  } else finishReturn(pick);
}
addEventListener('hashchange', () => route());
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && selected && !trick.open) location.hash = 'deck';
});
let lastDeckW = 0,
  lastDeckH = 0;
function onResize() {
  if (busy) return;
  const w = deck.clientWidth,
    h = deck.clientHeight;
  if (w === lastDeckW && h === lastDeckH && layout) return;
  lastDeckW = w;
  lastDeckH = h;
  placeCards();
}
new ResizeObserver(onResize).observe(deck);
compact.addEventListener('change', () => {
  if (!busy) placeCards();
});
document.fonts.ready.then(() => {
  if (!busy) placeCards();
});

for (let i = 0; i < 32; i++) {
  const star = document.createElement('i');
  star.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--spark:${3 + Math.random() * 8}px;--period:${3 + Math.random() * 5}s;--start:-${Math.random() * 9}s`;
  $('.twinkles').append(star);
}
// The whole fan opens from a single squared pack. Both faces and backs
// keep their original neighbour order for the entire motion.
function stackGeometry() {
  const card = picks[0];
  const width = card.offsetWidth,
    height = card.offsetHeight;
  const x = (deck.clientWidth - width) / 2;
  const y = deck.clientHeight * 0.532 - height / 2;
  return { x, y, width, height };
}

// Sweep the squared deck to the beginning of the arc. As the pack
// travels across the table each card stops at its own release point.
async function spreadPack(collect, revealBeforePlay = false) {
  const { x, y } = stackGeometry();
  const { items, mobile, cw } = layout;
  const stack = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(-9deg) scale(0.8200)`;
  if (mobile) {
    const flights = items.map(({ el, rest }, i) =>
      el.animate([{ transform: stack }, { transform: rest }], {
        duration: collect ? 370 : 560,
        delay: (collect ? items.length - 1 - i : i) * 58,
        easing: 'cubic-bezier(.23,.65,.27,1)',
        direction: collect ? 'reverse' : 'normal',
        fill: 'both',
      }),
    );
    if (revealBeforePlay) fan.style.visibility = '';
    await Promise.all(flights.map((f) => f.finished));
    return;
  }
  const start = 0,
    end = 1;
  const steps = 26;
  const sweep = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return start + (end - start) * (1 - (1 - t) ** 2.05);
  });
  const motions = items.map(({ el, distance, face, rest }) => {
    const frames = [
      { transform: stack, offset: 0, easing: 'cubic-bezier(.45,0,.72,.94)' },
      { transform: arcPose(start), offset: 0.22 },
    ];
    for (let i = 1; i < sweep.length; i++) {
      const offset = 0.22 + (0.62 * i) / steps;
      if (i === steps || sweep[i] >= distance) {
        frames.push({ transform: arcPose(distance), offset, easing: 'cubic-bezier(.2,.62,.28,1)' });
        const land = Math.min(0.999, offset + (face ? 0.16 : 0.14));
        frames.push({ transform: rest, offset: land });
        if (land < 1) frames.push({ transform: rest, offset: 1 });
        break;
      }
      frames.push({ transform: arcPose(sweep[i]), offset });
    }
    return el.animate(frames, {
      duration: collect ? 640 : 1040,
      direction: collect ? 'reverse' : 'normal',
      fill: 'both',
    });
  });
  if (revealBeforePlay) fan.style.visibility = '';
  await Promise.all(motions.map((motion) => motion.finished));
}
let busy = false;
async function redeal(action) {
  if (busy || selected || traveler) return;
  const collect = action === 'shuffle';
  if (action === 'more') offset = offset + pageSize < projects.length ? offset + pageSize : 0;
  busy = true;
  deck.classList.add('busy');
  shuffle.setAttribute('aria-disabled', 'true');
  fan.inert = true;
  try {
    if (!collect) renderHand(false);
    const skip =
      reduced.matches ||
      hand.length === 1 ||
      (action === 'open' && location.hash && location.hash !== '#deck');
    if (skip) {
      if (collect) renderHand(true);
      return;
    }
    if (collect) {
      await spreadPack(true);
      fan.style.visibility = 'hidden';
      renderHand(true);
      await riffleAndBridge(deck, stackGeometry());
      await spreadPack(false, true);
      return;
    }
    await spreadPack(false);
  } finally {
    fan.style.visibility = '';
    for (const card of fan.children) card.getAnimations().forEach((animation) => animation.cancel());
    shuffle.removeAttribute('aria-disabled');
    busy = false;
    fan.inert = false;
    lastDeckW = deck.clientWidth;
    lastDeckH = deck.clientHeight;
    route(action === 'open');
    deck.classList.remove('busy');
  }
}
shuffle.onclick = () => redeal('shuffle');
pager.onclick = () => redeal('more');
redeal('open');
// Draw only while the pointer is moving or the last spark is fading.
const canvas = $('#dust');
const ctx = canvas.getContext('2d');
let sparks = [],
  frame,
  lastX = 0,
  lastY = 0;
function sizeCanvas() {
  const scale = Math.min(2, devicePixelRatio);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  ctx.scale(scale, scale);
}
function paint(time) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  sparks = sparks.filter((s) => time - s.born < 440 && !reduced.matches);
  for (const s of sparks) {
    const t = Math.max(0, (time - s.born) / 440);
    ctx.save();
    ctx.translate(s.x + s.drift * t, s.y + 18 * t);
    ctx.rotate(s.drift * t * 0.14);
    ctx.scale(1 - t, 1 - t);
    ctx.globalAlpha = 0.88 * (1 - t);
    ctx.fillStyle = s.ink;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.quadraticCurveTo(0.6, -0.6, 5, 0);
    ctx.quadraticCurveTo(0.6, 0.6, 0, 7);
    ctx.quadraticCurveTo(-0.6, 0.6, -5, 0);
    ctx.quadraticCurveTo(-0.6, -0.6, 0, -7);
    ctx.fill();
    ctx.restore();
  }
  frame = sparks.length ? requestAnimationFrame(paint) : null;
}
addEventListener('pointermove', (e) => {
  if (reduced.matches || e.pointerType !== 'mouse' || trick.open) return;
  const { clientX: x, clientY: y } = e;
  if (Math.hypot(x - lastX, y - lastY) < 12) return;
  lastX = x;
  lastY = y;
  sparks.push({
    x,
    y,
    drift: Math.random() * 20 - 10,
    born: performance.now(),
    ink: e.target.closest('.pick,.packet') ? '#c13538' : '#fff9e8',
  });
  if (sparks.length > 48) sparks.shift();
  if (!frame) frame = requestAnimationFrame(paint);
});
sizeCanvas();
addEventListener('resize', sizeCanvas);

// The 21-card trick. Collect the chosen row between the other two, then
// deal across all three rows. Three rounds force the thought-of card to 11.
const trick = $('#trick');
const table = $('.table');

const mini = (n, big = false) => {
  const suit = suits[n % 4];
  return `<span class="mini ${suit} ${big ? 'reveal' : ''}" role="img" aria-label="${ranks[Math.floor(n / 4)]} of ${suit}s">${ranks[Math.floor(n / 4)]}${icon(suit)}</span>`;
};
function round(cards, number) {
  const title = $('#trick-title');
  const help = $('#trick p');
  table.replaceChildren();
  title.removeAttribute('aria-label');
  if (number === 3) {
    title.textContent = 'Is this your card?';
    help.textContent = 'You only told me the row.';
    table.innerHTML = mini(cards[10], true) + '<button>Play again</button>';
    title.setAttribute(
      'aria-label',
      'Is this your card? ' + table.firstElementChild.getAttribute('aria-label'),
    );
    table.querySelector('button').onclick = startTrick;
  } else {
    title.textContent =
      number === 0 ? 'Think of a card' : number === 1 ? 'Find it again' : 'One last time';
    help.textContent =
      number === 0
        ? 'Keep it a secret. Choose the row it’s in.'
        : 'Tap the row that now holds your card.';
    const rows = [0, 1, 2].map((j) => cards.filter((n, i) => i % 3 === j));
    rows.forEach((row, i) => {
      const button = document.createElement('button');
      button.className = 'magic-row';
      button.innerHTML = row.map((n) => mini(n)).join('');
      button.setAttribute(
        'aria-label',
        'Row ' +
          (i + 1) +
          ', ' +
          row
            .map((n, j) => button.children[j].firstChild.textContent + ' of ' + suits[n % 4] + 's')
            .join(', '),
      );
      button.onclick = () => round([...rows[(i + 1) % 3], ...row, ...rows[(i + 2) % 3]], number + 1);
      table.append(button);
    });
  }
  title.tabIndex = -1;
  title.focus();
  if (!reduced.matches)
    table.animate(
      [
        { transform: 'perspective(600px) rotateX(80deg)', opacity: 0.2 },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 380 },
    );
}
function startTrick() {
  const cards = Array.from({ length: 52 }, (_, i) => i);
  shuffleCards(cards);
  if (!trick.open) trick.showModal();
  round(cards.slice(0, 21), 0);
}

$('#play').onclick = startTrick;
$('#trick .close').onclick = () => trick.close();

// About Me & Contact Me parlor dialogs + one-click email copy.
const aboutDialog = $('#about-dialog');
const contactDialog = $('#contact-dialog');
const openSheet = (dlg) => {
  dlg.showModal();
  dlg.querySelector('h2').focus();
};
$('#about-btn').onclick = () => openSheet(aboutDialog);
$('#contact-btn').onclick = () => openSheet(contactDialog);
document.querySelectorAll('[data-open="about"]').forEach((btn) => (btn.onclick = () => openSheet(aboutDialog)));
document.querySelectorAll('[data-open="contact"]').forEach((btn) => (btn.onclick = () => openSheet(contactDialog)));
for (const dlg of [aboutDialog, contactDialog]) {
  dlg.querySelector('.close').onclick = () => dlg.close();
  dlg.addEventListener('click', (e) => {
    const r = dlg.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) dlg.close();
  });
}
const copyBtn = $('[data-copy-email]');
if (copyBtn) {
  copyBtn.onclick = async () => {
    try {
      await navigator.clipboard.writeText('alanjharia@gmail.com');
      copyBtn.textContent = 'Copied ✓';
    } catch {
      copyBtn.textContent = 'alanjharia@gmail.com';
    }
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
    }, 1800);
  };
}
