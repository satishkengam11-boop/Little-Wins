// The germ characters. Each one is drawn once per wiggle frame into a small picture, then stamped on screen,
// so a phone can move thirty of them at once. Shapes follow the real thing: spiky virus, rod, grape bunch, bead chain.
'use strict';

const TAU = Math.PI * 2;
const FRAMES = 6;

// col: [body, outline and shade, highlight]. eyes: [x, y, radius]. mouth: [x, y, width, type].
const KINDS = [
  {
    id: 'achoo',
    name: 'Achoo',
    what: 'a cold virus',
    says: 'I give you a runny nose.',
    col: ['#ef4b81', '#8a1242', '#ffb0c8'],
    eyes: [
      [-0.27, -0.12, 0.22],
      [0.27, -0.12, 0.22],
    ],
    mouth: [0, 0.26, 0.3, 'grin'],
  },
  {
    id: 'wiggles',
    name: 'Wiggles',
    what: 'E. coli bacteria',
    says: 'I come from poo. I can make your tummy hurt.',
    col: ['#5fb52c', '#23590c', '#c0ec7d'],
    eyes: [
      [0.2, -0.12, 0.2],
      [0.62, -0.12, 0.2],
    ],
    mouth: [0.42, 0.18, 0.24, 'grin'],
    long: true,
  },
  {
    id: 'bunchy',
    name: 'Bunchy',
    what: 'staph bacteria',
    says: 'I sneak into cuts and make them sore.',
    col: ['#8b66ea', '#371f8c', '#cdbcff'],
    eyes: [
      [-0.19, 0.0, 0.17],
      [0.19, 0.0, 0.17],
    ],
    mouth: [0, 0.27, 0.22, 'flat'],
  },
  {
    id: 'beady',
    name: 'Beady',
    what: 'strep bacteria',
    says: 'I can give you a sore throat.',
    col: ['#2f8cf4', '#0b3a80', '#a8d5ff'],
    eyes: [
      [0.87, -0.1, 0.16],
      [1.17, -0.1, 0.16],
    ],
    mouth: [1.03, 0.15, 0.18, 'oh'],
    long: true,
  },
  {
    id: 'queasy',
    name: 'Queasy',
    what: 'a norovirus',
    says: "I make you throw up. Soap beats me, hand gel doesn't.",
    col: ['#12a893', '#034d45', '#93ecdc'],
    eyes: [[0, -0.16, 0.34]],
    mouth: [0, 0.42, 0.4, 'wavy'],
  },
  {
    id: 'fuzzy',
    name: 'Fuzzy',
    what: 'mould',
    says: 'I grow fuzz on old food.',
    col: ['#ffc21f', '#7d4a00', '#ffeaa0'],
    eyes: [
      [-0.2, -0.08, 0.18],
      [0.2, -0.08, 0.18],
    ],
    mouth: [0, 0.22, 0.2, 'oh'],
  },
  {
    id: 'gloop',
    name: 'Gloop',
    what: 'an amoeba',
    says: 'I live in dirty water.',
    col: ['#d957cf', '#6a1a70', '#f8c0f3'],
    eyes: [
      [-0.24, -0.1, 0.25],
      [0.24, -0.2, 0.17],
    ],
    mouth: [-0.02, 0.27, 0.32, 'grin'],
  },
];

// ---- shapes -------------------------------------------------------------------------------------------------------

const ball = (x, y, r) => {
  const p = new Path2D();
  p.arc(x, y, r, 0, TAU);
  return p;
};

// A smooth closed outline whose radius is given for each angle.
function ring(radius, n = 28) {
  const p = new Path2D(),
    at = (i) => {
      const a = (i / n) * TAU,
        r = radius(a);
      return [Math.cos(a) * r, Math.sin(a) * r];
    };
  const mid = (i) => {
    const a = at(i),
      b = at(i + 1);
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  p.moveTo(...mid(0));
  for (let i = 1; i <= n; i++) p.quadraticCurveTo(...at(i), ...mid(i));
  p.closePath();
  return p;
}

// Body colour, a shadow on the lower right, a shine on the upper left, and an outline. Light always comes from the upper left.
function solid(c, path, [base, deep, light], x, y, r, line = 0.1) {
  c.fillStyle = base;
  c.fill(path);
  c.save();
  c.clip(path);
  c.globalAlpha *= 0.3;
  c.fillStyle = deep;
  c.beginPath();
  c.rect(x - 3, y - 3, 6, 6);
  c.arc(x - r * 0.22, y - r * 0.26, r * 1.02, 0, TAU, true);
  c.fill('evenodd');
  c.restore();
  c.save();
  c.globalAlpha *= 0.85;
  c.fillStyle = light;
  c.translate(x - r * 0.5, y - r * 0.56);
  c.rotate(-0.7);
  c.beginPath();
  c.ellipse(0, 0, r * 0.24, r * 0.12, 0, 0, TAU);
  c.fill();
  c.restore();
  c.strokeStyle = deep;
  c.lineWidth = line;
  c.lineJoin = 'round';
  c.stroke(path);
}

// A line with an outline: tails, stems and hairs.
function cord(c, path, col, wide) {
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = col[1];
  c.lineWidth = wide + 0.1;
  c.stroke(path);
  c.strokeStyle = col[0];
  c.lineWidth = wide;
  c.stroke(path);
}

const BODY = {
  achoo(c, k, w) {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU + 0.16 + 0.07 * Math.sin(w + i),
        len = 1.06 + 0.07 * Math.sin(w + i * 1.9);
      const x = Math.cos(a),
        y = Math.sin(a),
        p = new Path2D();
      p.moveTo(x * 0.6, y * 0.6);
      p.lineTo(x * len, y * len);
      cord(c, p, k.col, 0.09);
      const knob = ball(x * len, y * len, 0.14);
      c.fillStyle = k.col[0];
      c.fill(knob);
      c.strokeStyle = k.col[1];
      c.lineWidth = 0.08;
      c.stroke(knob);
    }
    solid(
      c,
      ring((a) => 0.76 + 0.02 * Math.sin(a * 3 + w)),
      k.col,
      0,
      0,
      0.76,
    );
  },
  wiggles(c, k, w) {
    for (let j = 0; j < 3; j++) {
      const p = new Path2D(),
        y0 = (j - 1) * 0.24;
      p.moveTo(-0.7, y0);
      for (let s = 1; s <= 12; s++)
        p.lineTo(-0.7 - s * 0.085, y0 * (1 + s * 0.07) + Math.sin(s * 0.75 - w + j * 1.4) * 0.025 * s * 0.55);
      cord(c, p, k.col, 0.06);
    }
    c.strokeStyle = k.col[1];
    c.lineWidth = 0.06;
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 9; i++)
      for (const s of [-1, 1]) {
        const x = -0.5 + i * 0.14,
          lean = 0.05 * Math.sin(w + i);
        c.moveTo(x, s * 0.46);
        c.lineTo(x + lean, s * 0.66);
      }
    c.stroke();
    const p = new Path2D(),
      b = 0.03 * Math.sin(w);
    p.moveTo(-0.46, -0.48);
    p.quadraticCurveTo(0.2, -0.48 - b, 0.5, -0.48);
    p.bezierCurveTo(1.12, -0.48, 1.12, 0.48, 0.5, 0.48);
    p.quadraticCurveTo(0.2, 0.48 - b, -0.46, 0.48);
    p.bezierCurveTo(-1.02, 0.48, -1.02, -0.48, -0.46, -0.48);
    p.closePath();
    solid(c, p, k.col, 0, 0, 0.78);
    c.fillStyle = k.col[2];
    c.globalAlpha *= 0.55;
    c.beginPath();
    c.ellipse(-0.4, 0.12, 0.13, 0.08, 0.3, 0, TAU);
    c.ellipse(-0.1, 0.26, 0.07, 0.05, 0, 0, TAU);
    c.fill();
  },
  bunchy(c, k, w) {
    const order = [4, 5, 3, 0, 2, 1];
    for (const i of order) {
      const a = (i / 6) * TAU + 0.52,
        r = 0.43 + 0.025 * Math.sin(w + i * 2),
        x = Math.cos(a) * 0.62,
        y = Math.sin(a) * 0.6;
      solid(c, ball(x, y, r), k.col, x, y, r, 0.09);
    }
    solid(c, ball(0, 0.06, 0.57), k.col, 0, 0.06, 0.57);
  },
  beady(c, k, w) {
    for (let i = 0; i < 5; i++) {
      const x = -1.18 + i * 0.54,
        y = 0.15 * Math.sin(w + i * 1.15) * (1 - i / 5),
        r = i === 4 ? 0.47 : 0.33 + i * 0.02;
      solid(c, ball(x, y, r), k.col, x, y, r, 0.09);
    }
  },
  queasy(c, k, w) {
    const at = (i, r) => {
      const a = (i / 6) * TAU - Math.PI / 2;
      return [Math.cos(a) * r, Math.sin(a) * r];
    };
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        r = 0.84 + 0.03 * Math.sin(w + i * 2.1);
      const b = ball(Math.cos(a) * r, Math.sin(a) * r, 0.15);
      c.fillStyle = k.col[2];
      c.fill(b);
      c.strokeStyle = k.col[1];
      c.lineWidth = 0.08;
      c.stroke(b);
    }
    const p = new Path2D(),
      soft = 0.24;
    for (let i = 0; i < 6; i++) {
      const [x, y] = at(i, 0.92),
        [px, py] = at(i - 1, 0.92),
        [nx, ny] = at(i + 1, 0.92);
      const a = [x + (px - x) * soft, y + (py - y) * soft],
        b = [x + (nx - x) * soft, y + (ny - y) * soft];
      i ? p.lineTo(...a) : p.moveTo(...a);
      p.quadraticCurveTo(x, y, ...b);
    }
    p.closePath();
    solid(c, p, k.col, 0, 0, 0.86);
    c.save();
    c.clip(p);
    c.strokeStyle = k.col[1];
    c.globalAlpha *= 0.3;
    c.lineWidth = 0.05;
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      c.moveTo(...at(i * 2 + 1, 0.62));
      c.lineTo(...at(i * 2 + 3, 0.62));
    }
    for (let i = 0; i < 3; i++) {
      c.moveTo(...at(i * 2 + 1, 0.62));
      c.lineTo(...at(i * 2 + 1, 1));
    }
    c.stroke();
    c.restore();
  },
  fuzzy(c, k, w) {
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU,
        len = (i % 2 ? 1.12 : 0.94) + 0.04 * Math.sin(w + i * 1.3),
        bend = 0.12 * Math.sin(w + i * 0.9);
      const x = Math.cos(a + bend) * len,
        y = Math.sin(a + bend) * len,
        p = new Path2D();
      p.moveTo(Math.cos(a) * 0.5, Math.sin(a) * 0.5);
      p.quadraticCurveTo(Math.cos(a) * 0.8, Math.sin(a) * 0.8, x, y);
      c.lineCap = 'round';
      c.strokeStyle = k.col[1];
      c.lineWidth = 0.07;
      c.stroke(p);
      const dot = ball(x, y, 0.095);
      c.fillStyle = k.col[2];
      c.fill(dot);
      c.lineWidth = 0.06;
      c.stroke(dot);
    }
    solid(
      c,
      ring((a) => 0.66 + 0.025 * Math.sin(a * 6 + w), 48),
      k.col,
      0,
      0,
      0.66,
    );
  },
  gloop(c, k, w) {
    const p = ring((a) => 0.82 + 0.13 * Math.sin(a * 3 + w) + 0.1 * Math.sin(a * 5 - w + 1) + 0.05 * Math.sin(a * 2 + 2), 40);
    c.save();
    c.globalAlpha *= 0.93;
    solid(c, p, k.col, 0, 0, 0.9);
    c.restore();
    c.save();
    c.globalAlpha *= 0.45;
    c.fillStyle = k.col[1];
    c.beginPath();
    c.arc(0.42, 0.34, 0.19, 0, TAU);
    c.fill();
    c.globalAlpha *= 1.4;
    c.fillStyle = k.col[2];
    c.beginPath();
    c.arc(-0.5, 0.34, 0.09, 0, TAU);
    c.arc(-0.36, 0.55, 0.06, 0, TAU);
    c.arc(0.6, -0.1, 0.07, 0, TAU);
    c.fill();
    c.restore();
  },
};

function face(c, k, shut) {
  const ink = '#1d1530',
    deep = k.col[1];
  c.lineCap = c.lineJoin = 'round';
  k.eyes.forEach(([x, y, r], i) => {
    if (shut) {
      c.strokeStyle = deep;
      c.lineWidth = 0.085;
      c.beginPath();
      c.arc(x, y - r * 0.2, r * 0.85, 0.25, Math.PI - 0.25);
      c.stroke();
    } else {
      c.fillStyle = '#fff';
      c.strokeStyle = deep;
      c.lineWidth = 0.065;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
      c.stroke();
    }
    const lean = k.eyes.length === 1 ? 0 : i ? -1 : 1; // cheeky eyebrows
    c.strokeStyle = deep;
    c.lineWidth = 0.1;
    c.beginPath();
    c.moveTo(x - r * 0.85, y - r * (lean > 0 ? 1.53 : 1.28));
    c.lineTo(x + r * 0.85, y - r * (lean < 0 ? 1.53 : 1.28));
    c.stroke();
  });
  const [x, y, w, type] = k.mouth;
  c.strokeStyle = ink;
  c.fillStyle = ink;
  c.lineWidth = 0.075;
  c.beginPath();
  if (type === 'grin') {
    c.moveTo(x - w * 0.8, y);
    c.quadraticCurveTo(x, y + w * 0.16, x + w * 0.8, y);
    c.quadraticCurveTo(x + w * 0.55, y + w * 1.05, x, y + w * 1.05);
    c.quadraticCurveTo(x - w * 0.55, y + w * 1.05, x - w * 0.8, y);
    c.fill();
    c.stroke();
    c.fillStyle = '#ff7b93';
    c.beginPath();
    c.ellipse(x + w * 0.05, y + w * 0.82, w * 0.36, w * 0.2, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(x - w * 0.38, y + w * 0.06);
    c.lineTo(x - w * 0.08, y + w * 0.1);
    c.lineTo(x - w * 0.24, y + w * 0.44);
    c.closePath();
    c.fill();
  } else if (type === 'wavy') {
    c.moveTo(x - w * 0.8, y);
    for (let i = 1; i <= 16; i++) c.lineTo(x - w * 0.8 + (i / 16) * w * 1.6, y + Math.sin((i / 16) * TAU * 1.5) * w * 0.16);
    c.stroke();
  } else if (type === 'oh') {
    c.ellipse(x, y + w * 0.3, w * 0.36, w * 0.46, 0, 0, TAU);
    c.fill();
  } else {
    c.moveTo(x - w * 0.7, y);
    c.quadraticCurveTo(x, y + w * 0.5, x + w * 0.7, y - w * 0.1);
    c.stroke();
  }
}

// ---- stamping -----------------------------------------------------------------------------------------------------

const REACH = 1.75; // how far the longest tails go, in body radii
const stamps = new Map();

function stamp(kind, frame, shut, unit) {
  const key = kind * 100 + frame * 10 + (shut ? 5 : 0) + unit * 1000;
  let s = stamps.get(key);
  if (!s) {
    s = document.createElement('canvas');
    s.width = s.height = Math.ceil(unit * REACH * 2);
    const c = s.getContext('2d'),
      k = KINDS[kind];
    c.translate(s.width / 2, s.height / 2);
    c.scale(unit, unit);
    c.save();
    BODY[k.id](c, k, (frame / FRAMES) * TAU);
    c.restore();
    face(c, k, shut);
    stamps.set(key, s);
  }
  return s;
}

const newGerm = (kind = Math.floor(Math.random() * KINDS.length), more = {}) => ({
  kind,
  size: 0.82 + Math.random() * 0.42,
  turn: (Math.random() - 0.5) * (KINDS[kind].long ? 1.5 : 0.5),
  flip: Math.random() < 0.5 ? -1 : 1,
  a: Math.random() * TAU,
  b: Math.random() * TAU,
  speed: 0.7 + Math.random() * 0.6,
  blink: Math.random() * 4,
  born: 0,
  jump: -9,
  ...more,
});

// Draws germ g at x, y with body radius r. t is in seconds; grow runs from 0 (hidden) to 1.
function drawGerm(c, g, x, y, r, t, grow = 1, density = 2) {
  if (grow <= 0.01) return;
  const k = KINDS[g.kind],
    R = r * g.size * grow,
    px = R * density;
  const unit = px > 90 ? 150 : px > 40 ? 84 : 44;
  const hop = Math.max(0, 1 - Math.abs(t - g.jump - 0.22) / 0.22); // a startled jump when tapped
  const breathe = 1 + 0.045 * Math.sin(t * 5 * g.speed + g.a),
    up = R * hop * 0.9;
  c.save();
  c.globalAlpha *= 0.22;
  c.fillStyle = '#1a0f22';
  c.beginPath();
  c.ellipse(x + R * 0.08, y + R * 0.55, R * (k.long ? 1 : 0.8) * (1 - hop * 0.3), R * 0.36, k.long ? g.turn : 0, 0, TAU);
  c.fill();
  c.restore();
  c.save();
  c.translate(x, y - up);
  c.rotate(g.turn + 0.13 * Math.sin(t * 2.2 * g.speed + g.b));
  c.scale((g.flip * R) / breathe, R * breathe);
  const shut = (t * 0.9 + g.blink) % 4 < 0.13;
  const f = Math.floor(((t * 9 * g.speed + g.a * 3) % FRAMES) + FRAMES) % FRAMES;
  c.drawImage(stamp(g.kind, f, shut, unit), -REACH, -REACH, REACH * 2, REACH * 2);
  if (!shut) {
    const lx = Math.sin(t * 0.8 * g.speed + g.b) * 0.34,
      ly = Math.cos(t * 0.55 + g.a) * 0.26;
    for (const [ex, ey, er] of k.eyes) {
      c.fillStyle = '#1d1530';
      c.beginPath();
      c.arc(ex + lx * er, ey + ly * er, er * 0.56, 0, TAU);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(ex + lx * er - er * 0.2, ey + ly * er - er * 0.22, er * 0.19, 0, TAU);
      c.fill();
    }
  }
  c.restore();
}

// ---- hands --------------------------------------------------------------------------------------------------------

// Where a germ can stand on a hand, using the tracker's 21 points: along a finger bone, or inside a triangle of the palm.
const BONES = [
  [1, 2],
  [2, 3],
  [3, 4],
  [5, 6],
  [6, 7],
  [7, 8],
  [9, 10],
  [10, 11],
  [11, 12],
  [13, 14],
  [14, 15],
  [15, 16],
  [17, 18],
  [18, 19],
  [19, 20],
];
const PALM = [
  [0, 1, 5],
  [1, 2, 5],
  [0, 5, 9],
  [0, 9, 13],
  [0, 13, 17],
];
const SPOTS = [...PALM.flatMap((p) => [p, p]), ...BONES];

// Position of a germ standing on spot s at time t: it wanders slowly and never leaves the skin.
function onSpot(hand, s, g, t, scale) {
  const p = SPOTS[s],
    u = 0.5 + 0.42 * Math.sin(t * 0.42 * g.speed + g.a),
    v = 0.5 + 0.42 * Math.sin(t * 0.31 * g.speed + g.b);
  const A = hand[p[0]],
    B = hand[p[1]];
  if (p.length === 3) {
    const C = hand[p[2]],
      a = 1 - Math.sqrt(u),
      b = Math.sqrt(u) * (1 - v),
      d = 1 - a - b;
    return [A[0] * a + B[0] * b + C[0] * d, A[1] * a + B[1] * b + C[1] * d];
  }
  const dx = B[0] - A[0],
    dy = B[1] - A[1],
    n = Math.hypot(dx, dy) || 1,
    off = (v - 0.5) * scale * 0.1;
  return [A[0] + dx * u - (dy / n) * off, A[1] + dy * u + (dx / n) * off];
}

// A crowd of germs living on one hand. Now and then one hops to another finger.
function crowd(count, start = 0) {
  const order = SPOTS.map((_, i) => i).sort(() => Math.random() - 0.5);
  return Array.from({ length: count }, (_, i) =>
    newGerm(i % KINDS.length, {
      spot: order[i % order.length],
      from: null,
      at: 0,
      next: 2 + Math.random() * 6,
      born: start + i * 0.075 + Math.random() * 0.05,
    }),
  );
}
const handSize = (h) =>
  Math.hypot(h[0][0] - h[9][0], h[0][1] - h[9][1]) * 0.6 + Math.hypot(h[5][0] - h[17][0], h[5][1] - h[17][1]) * 0.55;

function germPlace(hand, g, t, scale, choose = () => Math.floor(Math.random() * SPOTS.length)) {
  if (t > g.next) {
    g.from = g.spot;
    g.spot = choose();
    g.at = t;
    g.next = t + 3 + Math.random() * 6;
  }
  const to = onSpot(hand, g.spot, g, t, scale),
    k = (t - g.at) / 0.7;
  if (g.from === null || k >= 1) return to;
  const a = onSpot(hand, g.from, g, t, scale),
    e = k * k * (3 - 2 * k);
  return [a[0] + (to[0] - a[0]) * e, a[1] + (to[1] - a[1]) * e - Math.sin(k * Math.PI) * scale * 0.22];
}

// 0 to 1 with a little overshoot, for things that pop into view.
const popIn = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);
