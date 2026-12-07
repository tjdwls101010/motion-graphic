/* collage.js — clippings pasted onto the lecture sheet. What the pencil can draw (a rocket, a coin, a chart) is drawn with pencil.js; a clipping is for what a pencil line cannot make recognisable: a real place or scene, printed as a newspaper photo, and a real person, as a steel-engraving portrait. The pictures are generated (Codex image_gen) on a transparent ground and kept as webp under kit/collage/; IB.CLIPS lists them with what they show and where they came from. A clipping lies on pg.paste, under both pencils, so a ring or an arrow drawn over it stays on top. Needs time.js and pencil.js; the pictures load through MG.image before the first frame.

   A clipping is dropped onto the page: it appears held a little above the sheet (larger, turned a few degrees more, a wide soft shadow), comes down onto it on twos and lands with a small overshoot, its shadow closing to a thin contact shadow; then two strips of masking tape are pressed over its corners. Contract: tools/test_pencil.js. */
(function (g) {
  const MG = g.MG, IB = g.IB;
  const BASE = g.document && document.currentScript ? new URL('collage/', document.currentScript.src).href : 'collage/';   // the pictures sit beside this file, whichever page loads it

  /* The clippings. kind: 'news' is a halftone newspaper photo cut out along a rough rectangle, which carries its own paper edge; 'engraving' is a figure cut out along its outline, which gets a white cut margin. Each entry names the prompt it was made from in the design job 이미지_261207_머스크 엔드게임 (version vN, attempt vN-k). No real logo or lettering is in any of them; the portraits are drawn from a photograph as engravings, never photographs of the person. */
  IB.CLIPS = {
    'musk': { kind: 'engraving', what: 'Elon Musk, waist-up engraving, both hands explaining', from: 'v6-1' },
    'datacentre': { kind: 'news', what: 'a data-centre hall in one-point perspective, a worker far down the aisle', from: 'v5-1' },
    'capitol': { kind: 'news', what: 'a capitol dome seen across a lawn', from: 'v7-1' },
    'launchpad': { kind: 'news', what: 'a rocket on a coastal launch pad at dawn', from: 'v8-1' },
    'dish': { kind: 'news', what: 'a flat satellite-internet dish on a prairie farmhouse roof', from: 'v9-1' },
    'hemicycle': { kind: 'news', what: 'a parliament chamber, curved rows of seats', from: 'v10-1' },
    'assembly-masks': { kind: 'news', what: 'masked workers on a car assembly line', from: 'v11-1' },
    'walkout': { kind: 'news', what: 'tech workers outside a glass campus in a walkout, blank signs', from: 'v12-1' },
    'satellite-stack': { kind: 'news', what: 'flat-panel satellites stacked in a cleanroom', from: 'v13-1' },
    'gigafactory': { kind: 'news', what: 'robot arms welding car bodies in a vast hall', from: 'v14-1' },
    'engine-shop': { kind: 'news', what: 'a technician inspecting a rocket-engine nozzle in a machine shop', from: 'v15-1' },
    'humanoids': { kind: 'news', what: 'humanoid robots at an assembly bench, one human supervisor', from: 'v16-1' },
    'rally-phones': { kind: 'news', what: 'an evening crowd holding up glowing phones', from: 'v17-1' },
    'ford-line': { kind: 'news', what: 'an early-1900s car assembly line', from: 'v18-1' },
    'library': { kind: 'news', what: 'a small classical public library of the 1900s', from: 'v19-1' },
    'equestrian': { kind: 'news', what: 'a bronze rider on a rearing horse on a tall plinth', from: 'v20-1' },
    'trench-dish': { kind: 'news', what: 'soldiers in a trench setting up a satellite terminal', from: 'v21-1' },
    'construction': { kind: 'news', what: 'a data-centre construction site with tower cranes', from: 'v22-1' },
    'trading-floor': { kind: 'news', what: 'a stock-exchange floor under walls of screens', from: 'v23-1' },
    'gamer': { kind: 'news', what: "a gamer's desk at night, two glowing monitors, empty chair", from: 'v24-1' },
  };

  const loaded = new Map();
  /* clipping(name) — the clipping IB.CLIPS names, as { name, kind, img }. Ask for every clipping in setup or at the top of a props file: MG.image holds the first frame until it has loaded, and a picture first asked for inside render would draw blank. */
  IB.clipping = (name) => {
    const def = IB.CLIPS[name];
    if (!def) throw new Error(`IB.clipping: no clipping named ${name}`);
    if (!loaded.has(name)) loaded.set(name, { name, kind: def.kind, img: MG.image(`${BASE}${name}.webp`), mounted: null });
    return loaded.get(name);
  };

  /* The picture with its white cut margin (engravings) and its silhouette for the shadow, made once per clipping at the file's own size. The margin is the outline spread by drawing the silhouette around a ring of offsets. */
  const mount = (c) => {
    if (c.mounted) return c.mounted;
    const im = c.img, w = im.naturalWidth, h = im.naturalHeight, edge = c.kind === 'engraving' ? Math.round(Math.max(w, h) * 0.011) : 0, pad = edge + 2;
    const make = () => { const k = document.createElement('canvas'); k.width = w + 2 * pad; k.height = h + 2 * pad; return [k, k.getContext('2d')]; };
    const [sil, s] = make();
    s.drawImage(im, pad, pad);
    s.globalCompositeOperation = 'source-in'; s.fillStyle = '#000'; s.fillRect(0, 0, sil.width, sil.height);
    const [pic, p] = make();
    if (edge) {
      const [white, wc] = make();
      for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; wc.drawImage(sil, Math.cos(a) * edge, Math.sin(a) * edge); }
      wc.drawImage(sil, 0, 0);
      wc.globalCompositeOperation = 'source-in'; wc.fillStyle = '#fdfbf6'; wc.fillRect(0, 0, white.width, white.height);
      p.drawImage(white, 0, 0);
      s.drawImage(white, 0, 0);   // the shadow follows the white margin, not the figure inside it
    }
    p.drawImage(im, pad, pad);
    return (c.mounted = { pic, sil, w: pic.width, h: pic.height });
  };

  /* cutoutBox(clip, x, y, o) — where the clipping lies once landed: { x, y, w, h } of its picture (margin included), centred on x, y, sized by o.h (px tall) or o.w (px wide). Its corners before rotation; the tape sits on the top two. */
  IB.cutoutBox = (c, x, y, o = {}) => {
    const m = mount(c), s = o.h ? o.h / m.h : o.w ? o.w / m.w : 1;
    return { x: x - (m.w * s) / 2, y: y - (m.h * s) / 2, w: m.w * s, h: m.h * s, s };
  };

  /* drop(u) — how far down onto the sheet a clipping has come, 0 held above to 1 lying flat: an ease out (quadratic, so the six drawings of a 0.5 s drop on twos stand at 0.44, 0.80, 0.99, 1.06, 1.03, 1 and the clipping is seen in the air) that runs 6 % past and settles back over the last third. */
  IB.dropEase = (u) => {
    u = MG.clamp(u);
    if (u < 0.66) { const v = u / 0.66; return 1.06 * (1 - (1 - v) * (1 - v)); }
    const v = (u - 0.66) / 0.34; return 1.06 - 0.06 * (v * v * (3 - 2 * v));
  };

  /* tape(pg, x, y, len, angle, u, seed) — one strip of masking tape, centred at x, y, len px long and 30 px wide, turned by angle (radians), pressed on from one end as u goes 0..1, both ends torn in small zigzags. It lies on the paste layer, over the clipping. */
  IB.tape = (pg, x, y, len, angle, u = 1, seed = 1) => {
    if (u <= 0) return;
    const c = pg.paste, wd = 30, L = len * MG.clamp(u), tear = (sx, k) => {
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push([sx + (MG.hash(seed, k * 10 + i) - 0.5) * 7, -wd / 2 + (wd * i) / 6]);
      return pts;
    };
    const left = tear(-len / 2, 1), right = tear(-len / 2 + L, 2).reverse();
    c.save();
    c.translate(x, y); c.rotate(angle);
    c.beginPath();
    [...left, ...right].forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
    c.closePath();
    c.fillStyle = 'rgba(236, 226, 199, 0.80)'; c.fill();
    c.globalAlpha = 0.5; c.strokeStyle = 'rgba(190, 176, 140, 0.6)'; c.lineWidth = 1; c.stroke();
    c.restore();
  };

  /* cutout(pg, clip, x, y, o) — the clipping dropped onto the sheet, centred on x, y. o: h or w (size, px), rot (degrees it lies at, small: -6..6), at and dur (the drop's window; dur 0.5 s, the picture shows from its first drawing), tape (two strips over the top corners pressed on one after the other once it lands, 0.25 s; on by default for a news clipping, off for an engraving, which is glued along its outline and whose box corners are empty), lift (px it starts above its place, 70), out ({ at, dur }: lifted off and away again, the drop run backwards with the tape coming off first). Leave at out and it lies there whole. Returns cutoutBox. */
  IB.cutout = (pg, c, x, y, o = {}) => {
    const box = IB.cutoutBox(c, x, y, o);
    const { rot = 0, at = null, dur = 0.5, tape = c.kind === 'news', lift = 70, seed = 7 } = o;
    const t = IB.twos(pg.t);
    let d = at == null ? 1 : IB.dropEase((t - at + 1 / 12) / dur),   // its first drawing is already one drawing into the drop, held in the air
      tapeU = at == null ? 1 : MG.clamp((t - at - dur) / 0.25);
    if (o.out) { const v = MG.clamp((t - o.out.at) / (o.out.dur || 0.4)); d = Math.min(d, 1 - v * v); tapeU = Math.min(tapeU, 1 - MG.clamp(v * 3)); }
    if (at != null && t < at) return box;
    if (d <= 0 && o.out && t >= o.out.at) return box;
    const m = mount(c), up = 1 - Math.min(d, 1), over = Math.max(0, d - 1);
    const sc = box.s * (1 + 0.07 * up - 0.4 * over), ang = ((rot + 5 * up * (MG.hash(seed, 3) < 0.5 ? -1 : 1)) * Math.PI) / 180;
    const cx = x + 10 * up, cy = y - lift * up, P = pg.paste;
    // the shadow: wide, soft and offset while held above, a thin contact shadow once down
    P.save();
    P.translate(cx + 3 + 22 * up, cy + 5 + 30 * up); P.rotate(ang); P.scale(sc, sc);
    P.filter = `blur(${(3 + 16 * up) / sc}px)`;
    P.globalAlpha = (0.2 + 0.1 * up) * MG.clamp(d * 4);
    P.drawImage(m.sil, -m.w / 2, -m.h / 2);
    P.restore();
    P.save();
    P.translate(cx, cy); P.rotate(ang); P.scale(sc, sc);
    P.globalAlpha = MG.clamp(d * 4);
    P.drawImage(m.pic, -m.w / 2, -m.h / 2);
    P.restore();
    if (tape && tapeU > 0) {
      const hw = box.w / 2, hh = box.h / 2, len = Math.max(90, Math.min(170, box.w * 0.24)), cos = Math.cos(ang), sin = Math.sin(ang);
      const corner = (sx, sy) => [cx + sx * cos - sy * sin, cy + sx * sin + sy * cos];
      const [ax, ay] = corner(-hw + 34, -hh + 26), [bx, by] = corner(hw - 34, -hh + 26);
      IB.tape(pg, ax, ay, len, ang - 0.72 + (MG.hash(seed, 5) - 0.5) * 0.2, MG.clamp(tapeU * 2), seed + 1);
      IB.tape(pg, bx, by, len, ang + 0.72 + (MG.hash(seed, 6) - 0.5) * 0.2, MG.clamp(tapeU * 2 - 1 / 3), seed + 2);
    }
    return box;
  };
})(window);
