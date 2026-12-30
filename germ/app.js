// Germ Spotter: a grown-up picks Dirty or Clean, the camera opens, and the magnifier shows what was picked.
'use strict';
{
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mix = (a, b, k) => a + (b - a) * k;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const ease = (dt, speed) => 1 - Math.exp(-dt * speed);

  let view = 'start',
    mode = 'dirty',
    now = 0; // now is in seconds
  const show = (name) => {
    view = name;
    for (const id of ['start', 'view', 'wash']) $(id).hidden = id !== name;
  };

  // A canvas that stays as sharp as the screen.
  function surface(canvas) {
    const s = { c: canvas.getContext('2d'), w: 0, h: 0, d: 1 };
    s.ready = () => {
      const d = Math.min(devicePixelRatio || 1, 2),
        w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (w !== s.w || h !== s.h || d !== s.d) {
        s.w = w;
        s.h = h;
        s.d = d;
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
      }
      s.c.setTransform(d, 0, 0, d, 0, 0);
      s.c.clearRect(0, 0, w, h);
      return w > 0 && h > 0;
    };
    return s;
  }

  // ---- sound and voice ----------------------------------------------------------------------------------------------

  const sound = { on: true, ctx: null };
  try {
    sound.on = true;
  } catch {}

  function wake() {
    // browsers only allow sound after a tap
    try {
      sound.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      sound.ctx.resume();
      
    } catch {}
  }
  function tone(from, to, time, { type = 'sine', vol = 0.16, at = 0 } = {}) {
    if (!sound.on || !sound.ctx) return;
    const t = sound.ctx.currentTime + at,
      o = sound.ctx.createOscillator(),
      g = sound.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + time);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t + time + 0.05);
    o.connect(g).connect(sound.ctx.destination);
    o.start(t);
    o.stop(t + time + 0.08);
  }
  const popSound = () => tone(rand(300, 520), rand(720, 1050), 0.07, { vol: 0.12 });
  const squeak = () => {
    tone(760, 1500, 0.09, { type: 'triangle' });
    tone(1500, 980, 0.13, { type: 'triangle', at: 0.09 });
  };
  const uhOh = () => {
    tone(420, 400, 0.16, { type: 'triangle' });
    tone(300, 270, 0.3, { type: 'triangle', at: 0.22 });
  };
  const chime = () =>
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.5, { type: 'triangle', at: i * 0.09, vol: 0.12 }));

  function hush(){reader.cancel()}
  let latest=5
  function say(text){
    const id=text.startsWith('Let’s play')?5:text.startsWith('Show me')?6:text.startsWith('Ask a')?7:text.startsWith('Uh oh')?8:text.startsWith("Hi!")?9+KINDS.findIndex(k=>text.startsWith("Hi! I'm "+k.name+",")):text.startsWith('Wet')?16:text.startsWith('Well done')?22:text.startsWith('All clean')?23:17+wash.step
    latest=id
    $('aloud').textContent=text
    if(sound.on)reader.cue(id)
  }
  function welcome(){say('Let’s play Germ Spotter. Ask a grown-up to choose dirty or clean.')}
  reader.mount(document.querySelector('#start header'))
  welcome()
  $('listenView').onclick=$('listenWash').onclick=()=>{if(!sound.on)$('sound').click();else {reader.cue(latest);document.querySelector('[data-mute]').getAttribute('aria-pressed')==='false'&&reader.repeat()}}
  $('sound').setAttribute('aria-pressed', sound.on);
  $('sound').onclick = () => {
    sound.on = !sound.on;
    $('sound').setAttribute('aria-pressed', sound.on);
    if (sound.on) {
      wake();
      popSound();reader.cue(latest);
    } else hush();
    try {
      localStorage.setItem('germ-sound', sound.on ? 'on' : 'off');
    } catch {}
  };

  // ---- bubbles, sparkles, star, dirt ----------------------------------------------------------------------------------

  function sprite(size, draw) {
    const s = document.createElement('canvas');
    s.width = s.height = size;
    const c = s.getContext('2d');
    c.translate(size / 2, size / 2);
    c.scale(size / 2, size / 2);
    draw(c);
    return s;
  }
  const bubbleArt = sprite(160, (c) => {
    // clear soap bubble
    c.fillStyle = 'rgba(255,255,255,.2)';
    c.beginPath();
    c.arc(0, 0, 0.92, 0, TAU);
    c.fill();
    c.strokeStyle = 'rgba(27,127,153,.55)';
    c.lineWidth = 0.05;
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.95)';
    c.lineWidth = 0.08;
    c.beginPath();
    c.arc(0, 0, 0.86, 0, TAU);
    c.stroke();
    c.lineCap = 'round';
    c.lineWidth = 0.15;
    c.beginPath();
    c.arc(0, 0, 0.62, 3.5, 4.5);
    c.stroke();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(0.42, 0.44, 0.09, 0, TAU);
    c.fill();
  });
  const foamArt = sprite(160, (c) => {
    // white lather
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(0, 0, 0.93, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(92,200,224,.32)';
    c.beginPath();
    c.arc(0, 0, 0.93, 0, TAU);
    c.arc(-0.14, -0.16, 0.86, 0, TAU, true);
    c.fill();
    c.strokeStyle = 'rgba(92,200,224,.6)';
    c.lineWidth = 0.045;
    c.beginPath();
    c.arc(0, 0, 0.92, 0, TAU);
    c.stroke();
    c.strokeStyle = 'rgba(92,200,224,.5)';
    c.lineCap = 'round';
    c.lineWidth = 0.09;
    c.beginPath();
    c.arc(0, 0, 0.6, 3.6, 4.4);
    c.stroke();
  });
  const dirtArt = [0, 1, 2].map((n) =>
    sprite(160, (c) => {
      // mud: a lumpy middle with droplets flung around it
      const lump = (i, far, r) => {
        const a = i * 2.4 + n * 1.7;
        c.moveTo(Math.cos(a) * far + r, Math.sin(a) * far);
        c.arc(Math.cos(a) * far, Math.sin(a) * far, r, 0, TAU);
      };
      c.fillStyle = '#5f3a1d';
      c.beginPath();
      lump(0, 0.06, 0.4);
      for (let i = 0; i < 8; i++) lump(i, 0.36 + ((i * 7 + n) % 5) * 0.035, 0.14 + ((i * 5 + n * 3) % 4) * 0.035);
      for (let i = 0; i < 5; i++) lump(i + 0.4, 0.72 + ((i * 3 + n) % 4) * 0.05, 0.04 + ((i + n) % 3) * 0.022);
      c.fill();
      c.strokeStyle = '#8f6039';
      c.lineCap = 'round';
      c.lineWidth = 0.07;
      c.beginPath();
      c.arc(-0.02, 0.02, 0.3, 3.5 + n, 4.6 + n);
      c.moveTo(0.2, 0.1);
      c.arc(0.12, 0.1, 0.1, 0, 1.6);
      c.stroke();
    }),
  );
  const put = (c, art, x, y, r) => r > 0.3 && c.drawImage(art, x - r, y - r, r * 2, r * 2);

  function sparkle(c, x, y, r, color = '#fff') {
    if (r < 0.5) return;
    c.save();
    c.translate(x, y);
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        b = a + Math.PI / 4;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      c.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r);
    }
    c.closePath();
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(18,90,112,.6)';
    c.lineWidth = Math.max(1.5, r * 0.14);
    c.stroke();
    c.fillStyle = color;
    c.fill();
    c.restore();
  }
  function goldStar(c, x, y, r, tilt) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    c.scale(r, r);
    const p = new Path2D();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU - Math.PI / 2,
        d = i % 2 ? 0.56 : 1;
      p.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    p.closePath();
    c.lineJoin = 'round';
    c.strokeStyle = '#7d4a00';
    c.lineWidth = 0.42;
    c.stroke(p);
    c.strokeStyle = c.fillStyle = '#ffd43d';
    c.lineWidth = 0.22;
    c.stroke(p);
    c.fill(p);
    c.save();
    c.clip(p);
    c.fillStyle = 'rgba(240,140,0,.35)';
    c.beginPath();
    c.rect(-2, -2, 4, 4);
    c.arc(-0.16, -0.2, 0.86, 0, TAU, true);
    c.fill('evenodd');
    c.restore();
    c.fillStyle = '#3d2405';
    c.beginPath();
    c.arc(-0.24, -0.04, 0.09, 0, TAU);
    c.arc(0.24, -0.04, 0.09, 0, TAU);
    c.fill();
    c.strokeStyle = '#3d2405';
    c.lineWidth = 0.08;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(0, 0.1, 0.24, 0.3, Math.PI - 0.3);
    c.stroke();
    c.restore();
  }

  // ---- the drawn hand on the start and wash screens --------------------------------------------------------------------

  // The same 21 points the tracker finds on a real hand, so germs can live on the drawing too.
  const DRAWN = [
    [200, 430],
    [142, 392],
    [100, 346],
    [66, 306],
    [38, 268],
    [146, 262],
    [134, 204],
    [127, 164],
    [121, 124],
    [200, 250],
    [200, 184],
    [200, 138],
    [200, 92],
    [250, 260],
    [258, 200],
    [264, 158],
    [269, 116],
    [292, 290],
    [310, 244],
    [320, 212],
    [329, 180],
  ];

  // Scale and offset of a drawing (view box 400 by 520, sitting on the bottom edge) inside the canvas that covers it.
  function drawingBox(svg, canvas) {
    const s = svg.getBoundingClientRect(),
      b = canvas.getBoundingClientRect(),
      k = Math.min(s.width / 400, s.height / 520);
    return { k, x: s.left - b.left + (s.width - 400 * k) / 2, y: s.bottom - b.top - 520 * k };
  }

  const hero = surface($('hero'));
  const SPOT = (name) => SPOTS.findIndex((s) => s.join() === name);
  const heroGerms = ['0,1,5', '1,2,5', '0,5,9', '2,3', '3,4', '5,6', '7,8', '6,7'].map((s, i) =>
    newGerm([0, 1, 4, 5, 3, 2, 6, 0][i], {
      spot: SPOT(s),
      from: null,
      at: 0,
      next: 1e9,
      born: 0.25 + i * 0.12,
      turn: rand(-0.3, 0.3),
      size: [1.25, 1.1, 1.05, 1, 0.8, 0.95, 1.1, 0.8][i],
    }),
  );
  const strays = [
    [-34, 470, 2],
    [36, 452, 5],
    [-62, 330, 0],
    [14, 196, 4],
    [-86, 180, 1],
    [-118, 470, 6],
    [-210, 300, 3],
    [-250, 470, 5],
    [-300, 170, 0],
  ].map(([x, y, k], i) => newGerm(k, { x, y, born: 0.5 + i * 0.1, size: rand(1.05, 1.35) }));
  const floaters = Array.from({ length: 16 }, (_, i) => ({
    x: i < 9 ? rand(230, 430) : rand(420, 760),
    y: rand(0, 1),
    r: rand(7, 24),
    v: rand(0.045, 0.1),
    s: rand(0, TAU),
  }));
  const lather = [
    [330, 176, 25],
    [350, 196, 17],
    [309, 190, 17],
    [272, 112, 24],
    [252, 124, 15],
    [292, 128, 14],
    [306, 322, 31],
    [274, 346, 25],
    [322, 356, 20],
    [286, 384, 19],
    [250, 366, 15],
    [212, 88, 15],
    [292, 292, 17],
    [262, 416, 14],
  ];

  function drawHero() {
    if (!hero.ready()) return;
    const c = hero.c,
      b = drawingBox($('heroHand'), $('hero')),
      t = calm ? 1 : now,
      base = $('hero').getBoundingClientRect();
    const labels = [...document.querySelectorAll('.tag,.sub')].map((e) => e.getBoundingClientRect());
    const clear = (x, y, gap) => {
      const X = base.left + b.x + x * b.k,
        Y = base.top + b.y + y * b.k;
      return !labels.some((r) => X > r.left - gap && X < r.right + gap && Y > r.top - gap && Y < r.bottom + gap);
    }; // keeps the words readable
    c.translate(b.x, b.y);
    c.scale(b.k, b.k);
    const px = b.k * hero.d;
    for (const g of strays)
      if (clear(g.x, g.y, 44))
        drawGerm(
          c,
          g,
          g.x + Math.sin(t * 0.5 + g.a) * 7,
          g.y + Math.cos(t * 0.4 + g.b) * 6,
          25,
          t,
          popIn((now - g.born) / 0.4),
          px,
        );
    for (const g of heroGerms) {
      const [x, y] = germPlace(DRAWN, g, t, 200);
      drawGerm(c, g, Math.min(x, 178), y, 22, t, popIn((now - g.born) / 0.4), px);
    }
    for (const [x, y, r] of lather) put(c, foamArt, x, y, r * (1 + 0.04 * Math.sin(t * 1.6 + x)));
    for (const f of floaters) {
      const x = f.x + Math.sin(t * 0.8 + f.s) * 9,
        y = -90 + (1 - ((f.y + t * f.v) % 1)) * 640;
      if (clear(x, y, f.r * b.k)) put(c, bubbleArt, x, y, f.r);
    }
    [
      [372, 118, 17, 0],
      [226, 40, 13, 1.2],
      [378, 300, 14, 2.1],
      [238, 214, 12, 3],
      [330, 90, 10, 4.2],
    ].forEach(([x, y, r, p]) => sparkle(c, x, y, r * (0.62 + 0.38 * Math.sin(t * 2.4 + p))));
  }

  // ---- hand finder -------------------------------------------------------------------------------------------------------

  const finder = { state: 'loading', progress: 0, busy: false, ask: null }; // state: loading, ready or off
  const EYE = 512,
    eye = document.createElement('canvas'),
    eyeC = eye.getContext('2d');
  eye.width = eye.height = EYE;

  function startFinder() {
    const ready = (ask) => {
      finder.ask = ask;
      finder.state = 'ready';
    };
    const direct = () =>
      import('./tracker/finder.js') // older phones: same finder, without the helper thread
        .then((m) => m.createFinder(document.createElement('canvas'), (p) => (finder.progress = p)))
        .then((find) => ready(async () => find(eye)))
        .catch(() => (finder.state = 'off'));
    let worker,
      answer,
      fail = () => {
        fail = () => {};
        worker?.terminate();
        direct();
      };
    try {
      worker = new Worker('tracker/worker.js', { type: 'module' });
      worker.onerror = () => fail();
      worker.onmessage = ({ data }) => {
        if (data.progress) finder.progress = data.progress;
        if (data.ready)
          ready(async () => {
            const picture = await createImageBitmap(eye);
            return new Promise((done) => {
              answer = done;
              worker.postMessage({ picture }, [picture]);
            });
          });
        if (data.hands) answer(data.hands);
        if (data.error) {
          if (finder.state === 'loading') fail();
          else answer?.([]);
        }
      };
      worker.postMessage({ start: true });
    } catch {
      fail();
    }
  }
  setTimeout(startFinder, 400);

  // ---- camera and photo ----------------------------------------------------------------------------------------------------

  const video = $('video'),
    still = document.createElement('canvas');
  let src = null,
    facing = 'environment'; // src: what the magnifier looks at

  function stopCamera() {
    video.srcObject?.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
  }

  async function openCamera() {
    stopCamera();
    if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('No camera', 'NotFoundError');
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    const way = stream.getVideoTracks()[0].getSettings().facingMode;
    const mirror = way ? way === 'user' : !matchMedia('(pointer: coarse)').matches; // a laptop camera faces you
    video.srcObject = stream;
    video.classList.toggle('mirror', mirror);
    video.hidden = false;
    $('retake').hidden = true;
    src = {
      el: video,
      live: true,
      mirror,
      get w() {
        return video.videoWidth;
      },
      get h() {
        return video.videoHeight;
      },
    };
    show('view');
    scan();
    video.play().catch(() => {});
    navigator.mediaDevices.enumerateDevices().then(
      (d) => ($('flip').hidden = d.filter((x) => x.kind === 'videoinput').length < 2),
      () => {},
    );
  }

  async function begin(pick) {
    mode = pick;
    wake();
    try {
      await openCamera();
    } catch (e) {
      askForPhoto(e.name);
    }
  }

  function askForPhoto(problem) {
    const instead = 'Use a photo of a hand or toy instead, and look at it through the magnifier.';
    const blocked = !src && problem === 'NotAllowedError';
    $('sheetTitle').textContent = src ? 'Take a new photo' : 'Use a photo';
    $('why').textContent =
      problem === 'washed'
        ? 'Snap the washed hands and look again.'
        : src
          ? 'Pick another hand, toy or table to check.'
          : !isSecureContext
            ? 'The live camera needs a secure address that starts with https. ' + instead
            : blocked
              ? 'The camera is blocked for this page. Allow it and tap again, or take a photo instead.'
              : (problem === 'NotFoundError' ? 'No camera was found. ' : 'The camera could not start. ') + instead;
    $('snapLabel').hidden = matchMedia('(pointer: fine)').matches;
    $('live').hidden = !blocked;
    say('Ask a grown-up to take a photo or choose one.');if (!$('sheet').open) $('sheet').showModal();
  }

  async function usePhoto(input) {
    const file = input.files[0];
    if (!file) return;
    $('why').textContent = 'Opening your photo.';
    const url = URL.createObjectURL(file),
      img = new Image();
    try {
      img.src = url;
      await img.decode();
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      still.width = Math.round(img.naturalWidth * k);
      still.height = Math.round(img.naturalHeight * k);
      still.getContext('2d').drawImage(img, 0, 0, still.width, still.height);
      stopCamera();
      src = { el: still, live: false, mirror: false, w: still.width, h: still.height };
      video.hidden = true;
      $('flip').hidden = true;
      $('retake').hidden = false;
      $('sheet').close();
      show('view');
      scan();
    } catch {
      $('why').textContent = 'That photo could not be opened. Try another one.';
    }
    URL.revokeObjectURL(url);
    input.value = '';
  }

  // ---- what the magnifier has found ---------------------------------------------------------------------------------------

  const fx = surface($('fx'));
  const PER_HAND = 34;
  const lens = { x: 0, y: 0, r: 0, moved: -99, set: false };
  const look = { x: 0, y: 0, zoom: 1.18 }; // the point shown in the middle of the glass, and how much it is enlarged
  let phase = 'scan',
    started = 0,
    progress = 0,
    pace = 1,
    foundAt = 0,
    met = 0,
    shown = '';
  let slots = [],
    things = [],
    looked = 0,
    finds = 0,
    handAt = -99,
    frameTime = -1;

  const freshSlot = () => ({
    points: null,
    goal: null,
    seen: -99,
    strength: 0,
    germs: crowd(PER_HAND, foundAt),
    dirt: Array.from({ length: 9 }, (_, i) => ({
      spot: Math.floor(Math.random() * SPOTS.length),
      a: rand(0, TAU),
      b: rand(0, TAU),
      speed: 0,
      art: i % 3,
      r: rand(0.13, 0.25),
    })),
    shine: rand(0, 9),
  });

  function scan(quick) {
    if(!quick&&src?.live)say('Show me a hand in the circle.');else hush()
    phase = 'scan';
    started = now;
    progress = 0;
    pace = quick ? 1.25 : 2.5;
    finds = 0;
    shown = '';
    met = 0;
    slots = [freshSlot(), freshSlot()];
    things = [];
    handAt = -99;
    lens.set = false;
    lens.moved = -99;
    const p = $('panel');
    p.classList.remove('slime');
    $('go').hidden = true;
    $('big').textContent = 'Looking closely';
    $('small').textContent = '';
  }

  function reveal() {
    phase = 'found';
    foundAt = now;
    slots.forEach((s) => s.germs.forEach((g, i) => (g.born = now + i * 0.075)));
    const dirty = mode === 'dirty';
    $('panel').classList.toggle('slime', dirty);
    $('go').hidden = false;
    $('go').textContent = dirty ? 'Wash them off' : 'Done';
    if (dirty) {
      uhOh();
      $('small').textContent = 'Tap one to say hello.';
      setTimeout(
        () => phase === 'found' && mode === 'dirty' && view === 'view' && !met && say("Uh oh! I can see germs! Tap the button to wash them away."),
        900,
      );
    } else {
      chime();
      $('big').textContent = 'All clean!';
      $('small').textContent = 'Soap and water did the job.';
      say('All clean! Well done!');
    }
  }

  // Germs for tables, toys and anything else without fingers. They stay put on the surface while the camera moves.
  function scatter(W, H, free) {
    const n = src.live ? 22 : 34;
    things = Array.from({ length: n }, (_, i) => {
      const a = i * 2.4,
        d = Math.sqrt((i + 0.5) / n);
      const x = src.live ? look.x + Math.cos(a) * d * lens.r : free.x + free.w * ((i * 0.618 + 0.1) % 1),
        y = src.live ? look.y + Math.sin(a) * d * lens.r : free.y + free.h * ((i + 0.5) / n);
      return newGerm(i % KINDS.length, { x, y, born: now + i * 0.075 });
    });
  }

  // How far the picture slid, turned and grew since the last frame: matches 25 small patches between the two.
  const N = 72,
    small = document.createElement('canvas');
  small.width = small.height = N;
  const smallC = small.getContext('2d', { willReadFrequently: true });
  let before = null,
    drift = [0, 0],
    slideAt = { x: 0, y: 0 };
  function slide(x, y, size) {
    // the square of the source to compare, in source pixels
    smallC.drawImage(src.el, x, y, size, size, 0, 0, N, N);
    const d = smallC.getImageData(0, 0, N, N).data,
      g = new Uint8Array(N * N);
    for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]) / 10;
    const old = before;
    before = g;
    if (!old) return null;
    const R = 5,
      S = 5,
      W2 = S * 2 + 1,
      cost = new Float32Array(W2 * W2),
      pts = [],
      [gx, gy] = drift.map(Math.round);
    for (let py = 12; py <= 60; py += 12)
      for (let px = 12; px <= 60; px += 12) {
        let sum = 0,
          sq = 0;
        for (let j = -R; j <= R; j++)
          for (let i = -R; i <= R; i++) {
            const v = old[(py + j) * N + px + i];
            sum += v;
            sq += v * v;
          }
        if (sq / 121 - (sum / 121) ** 2 < 14) continue; // too plain to follow
        cost.fill(0);
        let best = 1e9,
          bx = 0,
          by = 0;
        for (let sy = -S; sy <= S; sy++)
          for (let sx = -S; sx <= S; sx++) {
            const ox = px + gx + sx,
              oy = py + gy + sy;
            if (ox < R || oy < R || ox >= N - R || oy >= N - R) continue;
            let e = 0;
            for (let j = -R; j <= R; j++)
              for (let i = -R; i <= R; i++) e += Math.abs(old[(py + j) * N + px + i] - g[(oy + j) * N + ox + i]);
            cost[(sy + S) * W2 + sx + S] = e;
            if (e < best) {
              best = e;
              bx = sx;
              by = sy;
            }
          }
        if (best > 121 * 26 || Math.abs(bx) === S || Math.abs(by) === S) continue;
        const sub = (step) => {
          const i = (by + S) * W2 + bx + S,
            a = cost[i - step],
            b = cost[i + step],
            k = Math.max(a, b) - best;
          return a && b && k > 0 ? clamp((a - b) / (2 * k), -0.5, 0.5) : 0;
        };
        pts.push([px - N / 2, py - N / 2, px - N / 2 + gx + bx + sub(1), py - N / 2 + gy + by + sub(W2)]);
      }
    const fit = (list) => {
      const n = list.length,
        m = [0, 1, 2, 3].map((i) => list.reduce((s, p) => s + p[i], 0) / n);
      let aa = 0,
        bb = 0,
        q = 1e-6;
      for (const p of list) {
        const x = p[0] - m[0],
          y = p[1] - m[1],
          u = p[2] - m[2],
          v = p[3] - m[3];
        aa += x * u + y * v;
        bb += x * v - y * u;
        q += x * x + y * y;
      }
      const a = clamp(aa / q, 0.9, 1.1),
        b = clamp(bb / q, -0.1, 0.1);
      return [a, b, m[2] - a * m[0] + b * m[1], m[3] - b * m[0] - a * m[1]];
    };
    const miss = (f, p) => Math.hypot(f[0] * p[0] - f[1] * p[1] + f[2] - p[2], f[1] * p[0] + f[0] * p[1] + f[3] - p[3]);
    if (pts.length < 5) {
      drift = [0, 0];
      return null;
    }
    let f = fit(pts);
    const errs = pts.map((p) => miss(f, p)).sort((a, b) => a - b),
      limit = Math.max(0.6, errs[errs.length >> 1] * 1.8);
    const good = pts.filter((p) => miss(f, p) <= limit);
    if (good.length >= 5) f = fit(good);
    drift = [f[2], f[3]];
    return f;
  }

  function lookForHands() {
    if (finder.state !== 'ready' || finder.busy || !src.w || (!src.live && finds > 7)) return;
    if (now - looked < (src.live ? 0.03 : 0.12)) return;
    looked = now;
    finder.busy = true;
    const from = src,
      k = EYE / Math.max(src.w, src.h),
      w = src.w * k,
      h = src.h * k,
      x = (EYE - w) / 2,
      y = (EYE - h) / 2;
    eyeC.fillStyle = '#000';
    eyeC.fillRect(0, 0, EYE, EYE);
    eyeC.drawImage(src.el, x, y, w, h);
    finder.ask().then(
      (hands) => {
        finder.busy = false;
        if (from !== src || view !== 'view') return;
        finds++;
        const free = new Set(slots);
        for (const hand of hands) {
          const goal = hand.map(([u, v]) => [(u * EYE - x) / w, (v * EYE - y) / h]);
          const far = (s) =>
            s.goal && now - s.seen < 0.6
              ? Math.hypot(s.goal[9][0] - goal[9][0], s.goal[9][1] - goal[9][1])
              : 0.45 + (now - s.seen < 0.6);
          const s = [...free].sort((a, b) => far(a) - far(b))[0];
          if (!s) break;
          free.delete(s);
          if (now - s.seen > 0.6) s.points = null;
          s.goal = goal;
          s.seen = now;
          handAt = now;
          s.points ||= goal.map((p) => [...p]);
        }
      },
      () => (finder.busy = false),
    );
  }

  // ---- drawing the camera screen ---------------------------------------------------------------------------------------------

  let rim = null,
    rimR = 0;
  function magnifier(r, d) {
    // drawn once for each size
    const s = document.createElement('canvas'),
      w = r * 2.5,
      c = s.getContext('2d'),
      th = Math.max(13, r * 0.1);
    s.width = s.height = Math.ceil(w * 2 * d);
    c.scale(d, d);
    c.translate(w, w);
    c.save();
    c.rotate(0.87); // handle
    const bar = (x0, x1, half, col, edge) => {
      c.beginPath();
      c.moveTo(x0, -half);
      c.lineTo(x1 - half, -half);
      c.arc(x1 - half, 0, half, -Math.PI / 2, Math.PI / 2);
      c.lineTo(x0, half);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      c.strokeStyle = edge;
      c.lineWidth = 4;
      c.lineJoin = 'round';
      c.stroke();
    };
    bar(r + th * 0.4, r * 2.35, r * 0.155, '#ff6f94', '#8b1f43');
    c.strokeStyle = '#ffc0d0';
    c.lineCap = 'round';
    c.lineWidth = r * 0.045;
    c.beginPath();
    c.moveTo(r * 1.42, -r * 0.08);
    c.lineTo(r * 2.12, -r * 0.08);
    c.stroke();
    c.fillStyle = '#ffc72e';
    c.strokeStyle = '#8a5600';
    c.lineWidth = 4;
    c.beginPath();
    c.rect(r + th * 0.5, -r * 0.19, r * 0.2, r * 0.38);
    c.fill();
    c.stroke();
    c.restore();
    const g = c.createRadialGradient(0, 0, r * 0.74, 0, 0, r);
    g.addColorStop(0, 'rgba(8,38,48,0)');
    g.addColorStop(1, 'rgba(8,38,48,.4)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.45)';
    c.lineCap = 'round';
    c.lineWidth = r * 0.045;
    c.beginPath();
    c.arc(0, 0, r * 0.86, 3.55, 4.25);
    c.stroke();
    c.beginPath();
    c.arc(0, 0, r * 0.86, 4.4, 4.46);
    c.stroke();
    c.lineWidth = th + 7;
    c.strokeStyle = '#8a5600';
    c.beginPath();
    c.arc(0, 0, r + th / 2, 0, TAU);
    c.stroke();
    c.lineWidth = th;
    c.strokeStyle = '#ffc72e';
    c.beginPath();
    c.arc(0, 0, r + th / 2, 0, TAU);
    c.stroke();
    c.lineWidth = th * 0.34;
    c.strokeStyle = '#eb9d12';
    c.beginPath();
    c.arc(0, 0, r + th * 0.78, -0.4, 2);
    c.stroke();
    c.strokeStyle = '#fff0ad';
    c.beginPath();
    c.arc(0, 0, r + th * 0.72, 3.3, 4.7);
    c.stroke();
    return s;
  }

  const panelBox = { x: 0, y: 0, w: 0, top: 64 }; // top: where the buttons at the top end
  const sizes = new ResizeObserver(() => {
    const p = $('panel').getBoundingClientRect();
    Object.assign(panelBox, {
      x: p.left,
      y: p.top,
      w: p.width,
      top: document.querySelector('.bar').getBoundingClientRect().bottom,
    });
  });
  sizes.observe($('panel'));
  sizes.observe($('view'));

  function drawView(dt) {
    if (!fx.ready() || !src || !panelBox.w) return;
    const c = fx.c,
      W = fx.w,
      H = fx.h;
    const side = panelBox.w < W * 0.7,
      head = panelBox.top - 4,
      free = side
        ? { x: 0, y: head - 6, w: panelBox.x, h: H - head }
        : { x: 0, y: head, w: W, h: Math.max(120, panelBox.y - head - 26) };
    const r = Math.round(Math.min(free.w * 0.455, free.h * 0.47)),
      mid = { x: free.x + free.w / 2, y: free.y + free.h / 2 };
    if (r < 30) return; // still being laid out
    const fresh = !lens.set;
    if (fresh) Object.assign(lens, mid, { set: true });
    lens.r = r;
    // live video fills the screen, a photo fills the part above the panel
    const tall = src.live || side ? H : panelBox.y + 44,
      k = src.w ? Math.max(W / src.w, tall / src.h) : 1,
      ox = (W - src.w * k) / 2,
      oy = (tall - src.h * k) / 2;

    if (src.w) lookForHands();
    if (src.live && video.srcObject?.getVideoTracks()[0]?.readyState === 'ended') return goHome();

    // hands: follow the finder's points smoothly
    const place = ([u, v]) => {
      let x = ox + u * src.w * k;
      if (src.mirror) x = W - x;
      return [x, oy + v * src.h * k];
    };
    const seen = [];
    for (const s of slots) {
      const there = now - s.seen < (src.live ? 0.45 : 1e9) && s.goal;
      s.strength = mix(s.strength, there ? 1 : 0, ease(dt, there ? 9 : 7));
      if (!s.points) continue;
      const e = ease(dt, 20);
      s.points.forEach((p, i) => {
        p[0] = mix(p[0], s.goal[i][0], e);
        p[1] = mix(p[1], s.goal[i][1], e);
      });
      if (there) {
        const pts = s.points.map(place),
          [x, y] = [0, 1].map((i) => (pts[0][i] + pts[9][i] * 2 + pts[12][i]) / 4);
        seen.push({ x, y, size: handSize(pts) });
      }
    }
    const hands = seen.length;
    let aim = null;
    if (hands) {
      // both hands if they fit in the glass, otherwise the bigger one
      seen.sort((a, b) => b.size - a.size);
      const [a, b] = seen,
        gap = b ? Math.hypot(a.x - b.x, a.y - b.y) : 0,
        both = b && gap + a.size + b.size < r * 1.9;
      aim = both
        ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, zoom: (r * 1.9) / (gap + a.size + b.size) }
        : { x: a.x, y: a.y, zoom: (r * 0.92) / a.size };
      aim.zoom = clamp(aim.zoom, 1.12, src.live ? 1.9 : 2.5);
    }
    // the magnifier glides to the hand, unless someone just dragged it
    if (lens.moved < 0 || (src.live && now - lens.moved > 5)) {
      const goal = aim ? { x: aim.x, y: aim.y } : { ...mid };
      goal.x = free.w < r * 2.3 ? mid.x : clamp(goal.x, free.x + r * 1.12, free.x + free.w - r * 1.12);
      goal.y = clamp(goal.y, free.y + r * 0.95, free.y + free.h - r);
      if (Math.hypot(goal.x - lens.x, goal.y - lens.y) > r * 0.06) {
        lens.x = mix(lens.x, goal.x, ease(dt, 3.4));
        lens.y = mix(lens.y, goal.y, ease(dt, 3.4));
      }
    } else aim = aim && { x: lens.x, y: lens.y, zoom: aim.zoom }; // dragged: show exactly what is under the glass
    const want = aim || { x: lens.x, y: lens.y, zoom: 1.18 },
      soft = ease(dt, 5);
    if (fresh) Object.assign(look, want);
    else {
      look.x = mix(look.x, want.x, soft);
      look.y = mix(look.y, want.y, soft);
      look.zoom = mix(look.zoom, want.zoom, ease(dt, 2.2));
    }

    if (phase === 'scan') scanning(dt, hands);
    const bare = phase === 'found' && !hands && now - handAt > 3.5; // no hand for a while, so use whatever is there
    if (bare && mode === 'dirty' && !things.length) scatter(W, H, free);
    if (src.live && things.length && video.currentTime !== frameTime) {
      frameTime = video.currentTime;
      const wide = r * 1.7,
        at = { x: Math.round(look.x), y: Math.round(look.y) },
        size = wide / k,
        cx = src.mirror ? W - at.x : at.x,
        u = wide / N,
        m = src.mirror ? -1 : 1;
      if (Math.hypot(at.x - slideAt.x, at.y - slideAt.y) > 1) {
        before = null;
        slideAt = at;
      } // the glass itself moved: start comparing afresh
      const f = slide((cx - ox) / k - size / 2, (at.y - oy) / k - size / 2, size);
      if (f)
        for (const g of things) {
          const x = ((g.x - at.x) / u) * m,
            y = (g.y - at.y) / u;
          g.x = at.x + (f[0] * x - f[1] * y + f[2]) * u * m;
          g.y = at.y + (f[1] * x + f[0] * y + f[3]) * u;
        }
    }

    // darkened surroundings
    if (!src.live) c.drawImage(src.el, ox, oy, src.w * k, src.h * k);
    c.fillStyle = 'rgba(12,39,48,.62)';
    c.beginPath();
    c.rect(0, 0, W, H);
    c.arc(lens.x, lens.y, r, 0, TAU, true);
    c.fill('evenodd');

    // the view through the glass
    c.save();
    c.beginPath();
    c.arc(lens.x, lens.y, r + 1, 0, TAU);
    c.clip();
    if (src.w) {
      c.save();
      c.translate(lens.x, lens.y);
      c.scale(look.zoom, look.zoom);
      c.translate(-look.x, -look.y);
      if (src.mirror) {
        c.translate(W, 0);
        c.scale(-1, 1);
      }
      c.drawImage(src.el, ox, oy, src.w * k, src.h * k);
      c.restore();
    }
    const near = ([x, y]) => [lens.x + (x - look.x) * look.zoom, lens.y + (y - look.y) * look.zoom];
    const t = calm ? 1 : now;
    let count = 0;
    if (phase === 'found') {
      for (const s of slots) {
        if (!s.points || s.strength < 0.02) continue;
        const pts = s.points.map((p) => near(place(p))),
          size = handSize(pts);
        if (mode === 'dirty') count += dirtyHand(c, s, pts, size, t);
        else cleanHand(c, s, pts, size, t);
      }
      if (mode === 'dirty') count += dirtyThings(c, t, dt, bare, near);
      else cleanThings(c, t, hands);
      if (mode === 'dirty' && count) counted(count);
    }
    c.restore();

    // the magnifier itself
    if (rimR !== r + fx.d) {
      rim = magnifier(r, fx.d);
      rimR = r + fx.d;
    }
    c.drawImage(rim, lens.x - r * 2.5, lens.y - r * 2.5, r * 5, r * 5);
    if (phase === 'scan') {
      const th = Math.max(13, r * 0.1);
      c.lineCap = 'round';
      c.lineWidth = th * 0.56;
      c.strokeStyle = '#ff6f94';
      c.beginPath();
      c.arc(lens.x, lens.y, r + th / 2, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(progress, 0.002, 1));
      c.stroke();
      const sweep = Math.sin((now - started) * 2.6) * r * 0.82,
        half = Math.sqrt(r * r - sweep * sweep);
      c.strokeStyle = 'rgba(255,255,255,.75)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(lens.x - half, lens.y + sweep);
      c.lineTo(lens.x + half, lens.y + sweep);
      c.stroke();
    } else if (mode === 'clean')
      goldStar(
        c,
        lens.x + r * 0.68,
        lens.y - r * 0.76,
        r * 0.3 * popIn((now - foundAt - 0.25) / 0.5),
        0.22 + 0.06 * Math.sin(t * 2),
      );
  }

  function scanning(dt, hands) {
    const waited = now - started;
    let limit = 1;
    if (!src.w) limit = 0.1;
    else if (finder.state === 'loading' && waited < 14) limit = 0.15 + 0.7 * finder.progress;
    else if (finder.state === 'ready' && !hands && waited < (src.live ? 4.5 : 3)) limit = 0.8;
    const old = progress;
    progress = Math.max(progress, Math.min(limit, progress + dt / pace));
    if (Math.floor(old * 8) !== Math.floor(progress * 8))
      tone(420 + progress * 420, 440 + progress * 440, 0.05, { type: 'triangle', vol: 0.07 });
    $('small').textContent = !src.w
      ? 'Opening the camera.'
      : finder.state === 'loading' && waited > 3
        ? 'Warming up the magnifier.'
        : hands
          ? 'Got it. Hold still.'
          : src.live
            ? 'Hold a hand in the circle, or point at a toy.'
            : 'Checking your photo.';
    if (progress >= 1) reveal();
  }

  function counted(n) {
    const text = n === 1 ? '1 germ!' : n + ' germs!';
    if (now < met || text === shown) return;
    if (parseInt(text) > (parseInt(shown) || 0) && now - foundAt < 4) popSound();
    shown = text;
    $('big').textContent = text;
    $('small').textContent = 'Tap one to say hello.';
  }

  // On a hand bigger than the glass, germs prefer the part being looked at.
  function spotUnderGlass(pts, size, germs) {
    const cost = (i) => {
      const p = SPOTS[i],
        mean = (k) => p.reduce((n, q) => n + pts[q][k], 0) / p.length,
        far = Math.hypot(mean(0) - lens.x, mean(1) - lens.y);
      return Math.max(0, far - lens.r * 0.6) + germs.filter((g) => g.spot === i).length * size * 0.3; // and not all on one spot
    };
    return Array.from({ length: 5 }, () => Math.floor(Math.random() * SPOTS.length))
      .map((i) => [cost(i), i])
      .sort((a, b) => a[0] - b[0])[0][1];
  }

  function dirtyHand(c, s, pts, size, t) {
    if (!s.settled) {
      s.settled = true;
      for (const g of s.germs) g.spot = spotUnderGlass(pts, size, s.germs);
    }
    const r = clamp(size * 0.125, 9, lens.r * 0.15),
      most = clamp(Math.round((24 * size) / lens.r), 22, PER_HAND);
    let n = 0;
    c.save();
    c.globalAlpha = 0.78 * s.strength * clamp((now - foundAt) * 1.5, 0, 1);
    for (const d of s.dirt) {
      const [x, y] = onSpot(pts, d.spot, d, 0, size);
      put(c, dirtArt[d.art], x, y, size * d.r);
    }
    c.restore();
    for (const g of s.germs.slice(0, most)) {
      const grow = (calm ? +(now > g.born) : popIn((now - g.born) / 0.35)) * s.strength,
        [x, y] = germPlace(pts, g, t, size, () => spotUnderGlass(pts, size, s.germs));
      g.at2 = [x, y, r * g.size * grow];
      drawGerm(c, g, x, y, r, t, grow, fx.d);
      if (now > g.born) n++;
    }
    return s.strength > 0.5 ? n : 0;
  }

  function dirtyThings(c, t, dt, bare, near) {
    if (!things.length) return 0;
    things.strength = mix(things.strength || 0, bare ? 1 : 0, ease(dt, 6));
    if (things.strength < 0.02) {
      for (const g of things) g.at2 = null;
      return 0;
    }
    const r = lens.r * 0.125,
      reach = (lens.r * 1.3) / look.zoom;
    for (const g of things) {
      if (!calm) {
        g.x += Math.sin(t * 0.6 * g.speed + g.a) * dt * 9;
        g.y += Math.cos(t * 0.5 * g.speed + g.b) * dt * 9;
      }
      if (src.live) {
        // one that slides out of sight comes back in from the other side
        const dx = g.x - look.x,
          dy = g.y - look.y,
          d = Math.hypot(dx, dy);
        if (d > reach) {
          const a = Math.atan2(-dy, -dx) + rand(-0.7, 0.7);
          g.x = look.x + Math.cos(a) * reach * 0.98;
          g.y = look.y + Math.sin(a) * reach * 0.98;
        }
      }
      const grow = (calm ? +(now > g.born) : popIn((now - g.born) / 0.35)) * things.strength,
        [x, y] = near([g.x, g.y]);
      g.at2 = [x, y, r * g.size * grow];
      drawGerm(c, g, x, y, r, t, grow, fx.d);
    }
    return things.strength > 0.5 ? things.filter((g) => now > g.born).length : 0;
  }

  function cleanHand(c, s, pts, size, t) {
    const on = s.strength * clamp((now - foundAt) * 2, 0, 1);
    [4, 8, 12, 16, 20, 9, 2, 0].forEach((p, i) => {
      const a = pts[p],
        b = pts[p ? p - 1 : 0],
        q = p === 9 || !p ? 0 : 0.25;
      sparkle(
        c,
        mix(a[0], b[0], q) + Math.sin(i * 2) * size * 0.06,
        mix(a[1], b[1], q),
        on * Math.min(size * 0.17, lens.r * 0.17) * Math.max(0, Math.sin(t * 2.3 + i * 1.3 + s.shine)),
      );
    });
  }

  function cleanThings(c, t, hands) {
    const age = now - foundAt;
    for (let i = 0; i < 22; i++) {
      const life = (t * (0.1 + (i % 5) * 0.018) + i * 0.37) % 1,
        a = i * 2.4,
        x = lens.x + Math.cos(a) * lens.r * 0.85 * Math.sqrt((i + 1) / 22) + Math.sin(t + i) * 9;
      put(c, bubbleArt, x, lens.y + lens.r * (1.1 - life * 2.2), lens.r * (0.035 + (i % 4) * 0.018) * clamp(age * 2, 0, 1));
    }
    if (!hands)
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4 + 1,
          d = lens.r * 0.74 * Math.sqrt((i + 1) / 9);
        sparkle(
          c,
          lens.x + Math.cos(a) * d,
          lens.y + Math.sin(a) * d,
          lens.r * 0.13 * clamp(age * 2, 0, 1) * Math.max(0, Math.sin(t * 2.2 + i * 1.4)),
        );
      }
  }

  // ---- touching the camera screen ----------------------------------------------------------------------------------------------

  let press = null;
  $('fx').onpointerdown = (e) => {
    press = { x: e.clientX, y: e.clientY, dx: lens.x - e.clientX, dy: lens.y - e.clientY, drag: false };
    try {
      $('fx').setPointerCapture(e.pointerId);
    } catch {}
  };
  $('fx').onpointermove = (e) => {
    if (!press) return;
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9) press.drag = true;
    if (press.drag) {
      lens.x = clamp(e.clientX + press.dx, lens.r * 0.25, fx.w - lens.r * 0.25);
      lens.y = clamp(e.clientY + press.dy, lens.r * 0.4, fx.h - lens.r * 0.4);
      lens.moved = now;
    }
  };
  $('fx').onpointercancel = () => (press = null);
  $('fx').onpointerup = (e) => {
    if (press && !press.drag && phase === 'found' && mode === 'dirty') {
      const all = [...slots.flatMap((s) => (s.strength > 0.5 ? s.germs : [])), ...things].filter((g) => g.at2 && g.at2[2] > 4);
      const far = (g) => Math.hypot(g.at2[0] - e.clientX, g.at2[1] - g.at2[2] * 0.2 - e.clientY) - g.at2[2] * 1.5;
      const g = all.sort((a, b) => far(a) - far(b))[0];
      if (g && far(g) < 12) {
        const k = KINDS[g.kind];
        g.jump = now;
        met = now + 5;
        shown = '';
        squeak();
        $('big').textContent = "I'm " + k.name + '!';
        $('small').textContent = k.what[0].toUpperCase() + k.what.slice(1) + '. ' + k.says;
        say(`Hi! I'm ${k.name}, ${k.what}. ${k.says}`);
      }
    }
    press = null;
  };

  // Grown-up switch: hold the white dot for a moment, or press Enter on it.
  let hold = 0;
  const swapNow = () => {
    $('swap').classList.remove('held');
    mode = mode === 'dirty' ? 'clean' : 'dirty';
    hush();
    navigator.vibrate?.(25);
    scan(true);
  };
  $('swap').onpointerdown = () => {
    $('swap').classList.add('held');
    hold = setTimeout(swapNow, 700);
  };
  $('swap').onpointerup =
    $('swap').onpointerleave =
    $('swap').onpointercancel =
      () => {
        clearTimeout(hold);
        $('swap').classList.remove('held');
      };
  $('swap').onclick = (e) => {
    if (e.detail === 0) swapNow();
  };
  $('swap').oncontextmenu = (e) => e.preventDefault();

  const goHome = () => {
    hush();
    stopCamera();
    src = null;
    show('start');welcome();
  };
  $('back').onclick = goHome;
  $('flip').onclick = () => {
    facing = src?.mirror ? 'environment' : 'user';
    openCamera().catch(() => {
      facing = 'environment';
      openCamera().catch(goHome);
    });
  };
  $('go').onclick = () => {
    if (mode === 'dirty') openWash();
    else goHome();
  };
  $('dirty').onclick = () => begin('dirty');
  $('clean').onclick = () => begin('clean');
  $('retake').onclick = () => askForPhoto();
  $('nope').onclick = () => $('sheet').close();
  $('snap').onchange = $('choose').onchange = (e) => usePhoto(e.target);

  // ---- washing: 20 seconds, five places -------------------------------------------------------------------------------------------

  const suds = surface($('suds'));
  const round = (x, y, r) => (t) => [x + Math.cos(t * 5) * r, y + Math.sin(t * 5) * r * 0.8];
  const visit = (list, pace) => (t) => {
    const i = Math.floor(t * pace) % list.length,
      a = list[i],
      b = list[(i + 1) % list.length],
      k = (t * pace) % 1;
    return [mix(a[0], b[0], k * k * (3 - 2 * k)), mix(a[1], b[1], k * k * (3 - 2 * k))];
  };
  const STEPS = [
    { text: 'Rub your palms', path: round(196, 340, 52), owns: (i) => i < 10 && i % 2 === 0 },
    { text: 'Scrub the backs', back: true, path: round(196, 330, 56), owns: (i) => i < 10 && i % 2 === 1 },
    {
      text: 'Between fingers',
      path: visit(
        [
          [168, 262],
          [164, 150],
          [168, 262],
          [228, 262],
          [232, 146],
          [228, 262],
          [276, 282],
          [292, 186],
          [276, 282],
        ],
        2.2,
      ),
      owns: (i) => [13, 14, 16, 17, 19, 20, 22, 23].includes(i),
    },
    {
      text: 'Twist thumbs',
      path: visit(
        [
          [126, 372],
          [50, 284],
          [116, 360],
          [36, 266],
        ],
        1.7,
      ),
      owns: (i) => i >= 10 && i < 13,
    },
    {
      text: 'Under the nails',
      back: true,
      path: visit(
        [
          [38, 268],
          [121, 122],
          [200, 90],
          [269, 114],
          [329, 178],
        ],
        1.5,
      ),
      owns: (i) => [15, 18, 21, 24].includes(i),
    },
  ];
  const EACH = 4,
    TOTAL = STEPS.length * EACH;
  const wash = { state: 'ready', from: 0, step: -1, germs: [], foam: [], turn: 1, spawn: 0 };

  let wasLive = false;
  function openWash() {
    wasLive = !!src?.live;
    if (wasLive) {
      stopCamera();
      src = null;
    } // no filming at the sink
    hush();
    show('wash');
    $('wash').classList.remove('back');
    Object.assign(wash, { state: 'ready', step: -1, foam: [], turn: 1, spawn: 0 });
    wash.germs = SPOTS.map((_, i) =>
      newGerm(i % KINDS.length, { spot: i, from: null, at: 0, next: 1e9, born: now, size: rand(0.85, 1.15), leaves: null }),
    );
    $('step').textContent = 'Add soap';
    $('tip').textContent = 'Wet your hands first.';
    $('timer').hidden = true;
    $('washGo').hidden = false;
    $('washGo').textContent = 'Start ' + TOTAL + ' seconds';
    say('Wet your hands and add some soap. Tap the button to start.');
  }
  const reopen = () =>
    openCamera().catch((e) => {
      show('start');
      askForPhoto(e.name);
    });
  $('unwash').onclick = () => {
    hush();
    if (wasLive) reopen();
    else {
      show('view');
      scan(true);
    }
  };
  $('washGo').onclick = () => {
    wake();
    if (wash.state === 'ready') {
      wash.state = 'scrub';
      wash.from = now;
      $('washGo').hidden = true;
      $('timer').hidden = false;
      wash.germs.forEach((g) => {
        const n = STEPS.findIndex((s) => s.owns(g.spot));
        g.leaves = now + n * EACH + rand(0.5, EACH - 0.4);
      });
    } else {
      mode = 'clean';
      if (wasLive) reopen();
      else askForPhoto('washed');
    }
  };

  function drawWash(dt) {
    if (!suds.ready()) return;
    const c = suds.c,
      b = drawingBox($('washHand'), $('suds')),
      t = calm ? 1 : now,
      px = b.k * suds.d;
    const past = now - wash.from;
    if (wash.state === 'scrub') {
      const step = Math.floor(past / EACH);
      if (past >= TOTAL) {
        wash.state = 'rinse';
        wash.from = now;
        $('step').textContent = 'Rinse and dry';
        $('tip').textContent = 'Wet hands pick up germs faster.';
        $('wash').classList.remove('back');
        $('timer').hidden = true;
        $('washGo').hidden = false;
        $('washGo').textContent = 'Check again';
        chime();
        say('Well done! Now rinse, and dry your hands.');
      } else {
        if (step !== wash.step) {
          wash.step = step;
          $('step').textContent = STEPS[step].text;
          $('tip').textContent = 'Soap lifts the germs off.';
          $('wash').classList.toggle('back', !!STEPS[step].back);
          say(['Rub your palms together.', 'Scrub the backs of your hands.', 'Wash between your fingers.', 'Twist around your thumbs.', 'Clean under your nails.'][step]);
        }
        const left = String(Math.ceil(TOTAL - past));
        if ($('left').textContent !== left) $('left').textContent = left;
        $('fill').style.width = (past / TOTAL) * 100 + '%';
      }
    }
    wash.turn = mix(wash.turn, $('wash').classList.contains('back') ? -1 : 1, calm ? 1 : ease(dt, 8));
    c.translate(b.x, b.y);
    c.scale(b.k, b.k);
    const top = -b.y / b.k - 60;

    c.save();
    c.translate(200, 0);
    c.scale(wash.turn, 1);
    c.translate(-200, 0);
    for (const g of wash.germs)
      if (!g.leaves || now < g.leaves) {
        const [x, y] = germPlace(DRAWN, g, t, 200);
        drawGerm(c, g, x, y, 17, t, popIn((now - g.born) / 0.3), px);
      }
    if (wash.state === 'scrub' && wash.step >= 0) {
      // lather grows wherever the soap has been
      const s = STEPS[wash.step].path(past % EACH);
      for (wash.spawn += dt * 17; wash.spawn > 1; wash.spawn--) {
        wash.foam.push({ x: s[0] + rand(-26, 26), y: s[1] + rand(-20, 24), r: rand(6, 19), born: now });
        if (wash.foam.length > 210) wash.foam.shift();
        if (Math.random() < 0.16) tone(rand(500, 900), rand(900, 1500), 0.035, { vol: 0.035 });
      }
      foam(c, t);
      soap(c, s[0], s[1], Math.sin(now * 14) * 0.12);
    } else foam(c, t);
    c.restore();

    // each germ floats off in its own bubble
    for (const g of wash.germs) {
      if (!g.leaves || now < g.leaves) continue;
      const up = now - g.leaves;
      if (!g.out) {
        const [x, y] = germPlace(DRAWN, g, t, 200);
        g.out = [200 + (x - 200) * wash.turn, y];
        popSound();
      }
      const x = g.out[0] + Math.sin(up * 2 + g.a) * 14 * Math.min(1, up),
        y = g.out[1] - up * up * 26 - up * 34;
      if (y < top) continue;
      drawGerm(c, { ...g, turn: up * 0.7 * g.flip }, x, y, 16, t, 1, px);
      put(c, bubbleArt, x, y, 33 * popIn(up / 0.3));
    }
    if (wash.state === 'rinse') {
      const p = now - wash.from;
      if (p < 2.2) {
        c.strokeStyle = 'rgba(255,255,255,.85)';
        c.lineCap = 'round';
        for (let i = 0; i < 26; i++) {
          const x = 20 + i * 14.4,
            y = ((p * 900 + i * 173) % 900) - 260;
          c.lineWidth = 3 + (i % 3) * 2;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x, y + 46 + (i % 4) * 14);
          c.stroke();
        }
      }
      [
        [38, 262],
        [121, 118],
        [200, 84],
        [269, 110],
        [329, 174],
        [170, 320],
        [246, 380],
        [96, 160],
        [340, 300],
      ].forEach(([x, y], i) => sparkle(c, x, y, 24 * clamp(p - 0.9, 0, 1) * Math.max(0, Math.sin(t * 2.4 + i * 1.3))));
    }
  }
  function foam(c, t) {
    const gone = wash.state === 'rinse' ? now - wash.from : 0;
    for (const f of wash.foam) {
      const y = f.y + gone * gone * 380 * (1 + f.r * 0.03);
      if (y < 700) put(c, foamArt, f.x + Math.sin(t * 2 + f.y) * 1.2, y, f.r * popIn((now - f.born) / 0.3));
    }
  }
  function soap(c, x, y, tilt) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.35 + tilt);
    c.lineJoin = 'round';
    const box = (w, h, r) => {
      c.beginPath();
      c.moveTo(-w + r, -h);
      c.arcTo(w, -h, w, h, r);
      c.arcTo(w, h, -w, h, r);
      c.arcTo(-w, h, -w, -h, r);
      c.arcTo(-w, -h, w, -h, r);
      c.closePath();
    };
    c.fillStyle = 'rgba(18,52,63,.22)';
    c.save();
    c.translate(4, 9);
    box(40, 25, 17);
    c.fill();
    c.restore();
    box(40, 25, 17);
    c.fillStyle = '#ff6f94';
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = '#8b1f43';
    c.stroke();
    box(29, 15, 10);
    c.lineWidth = 3;
    c.strokeStyle = '#ffb3c6';
    c.stroke();
    c.lineCap = 'round';
    c.strokeStyle = '#fff';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-24, -17);
    c.lineTo(-6, -17);
    c.stroke();
    c.restore();
  }

  // ---- go ----------------------------------------------------------------------------------------------------------------------------

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hush();
    else if (src?.live) video.play().catch(() => {});
  });
  addEventListener('pagehide', stopCamera);

  let last = 0;
  requestAnimationFrame(function tick(ms) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.1, (ms - last) / 1000);
    last = ms;
    now += dt; // stops with the page, so nothing jumps after a pause
    if (view === 'start') drawHero();
    else if (view === 'view') drawView(dt);
    else drawWash(dt);
  });
}
