// Tile illustrations as SVG markup, drawn inside a hex of radius 56 centred on 0,0.
// Each is a function of `look` (0, 1 or 2: a small variation, such as which way
// the raked lines run) and the tile's ground colours (see GROUND in tiles.js).
// Classes starting with "a-" are idle animations, defined in components/tiles.css.
//
// Nothing here may reach outside the hexagon unless it is wrapped in clip():
// clipping is costly to repaint, so only the few things that need it get it,
// and those are kept apart from anything that moves where possible.

const O = '#4a4038';
const S = `stroke="${O}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"`;
const STONE = '#a7a399';
const STONE_DARK = '#8d897f';
const STONE_LIGHT = '#c9c5ba';
const MOSS = '#6f9a4a';
const MOSS_DARK = '#557c3a';
const WATER = '#86c8d6';
const WATER_LIGHT = '#c5e8ee';
const WOOD = '#7a5a40';
const BAMBOO = '#8fb85a';
const RED = '#c8503a';

// Outlined path, bare line, outlined and plain ellipses, outlined rectangle, group with a class.
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${S} ${x}/>`;
const L = (d, col = O, w = 1.6, x = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E = (x, y, rx, ry, f, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${S} ${extra}/>`;
const D = (x, y, rx, ry, f, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${extra}/>`;
const R = (x, y, w, h, f, rx = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S}/>`;
const G = (cls, s, style = '') => `<g class="${cls}"${style ? ` style="${style}"` : ''}>${s}</g>`;
const at = (x, y, s, extra = '') => `<g transform="translate(${x} ${y})${extra}">${s}</g>`;
const shade = (x, y, rx, ry = rx * 0.32) => D(x, y, rx, ry, 'rgba(60,45,30,.16)');
const n = (v) => +v.toFixed(1);

// ---- Raked sand and gravel

// Cut to the tile's hexagon. The clip path itself is defined once, by the map (see GardenMap.jsx).
const clip = (s) => `<g clip-path="url(#zg-hex)">${s}</g>`;

// Wavy rows across the tile, turned by `angle` degrees. Each row is drawn only
// as wide as the hexagon is at that height, so the rows need no clipping. (A
// hexagon turned by 60 degrees is the same hexagon, so this holds for every angle used.)
const rows = (col, angle = 0) => {
  let d = '';
  for (let y = -54; y <= 54; y += 9) {
    const half = (Math.abs(y) <= 28 ? 48.5 : (48.5 * (56 - Math.abs(y))) / 28) - 0.5;
    if (half < 5) continue;
    for (let x = -half; x <= half + 0.01; x += Math.min(3.5, half)) {
      d += `${x === -half ? 'M' : 'L'}${n(x)} ${n(y - 1.75 * Math.sin((Math.PI * (x + 63)) / 14))}`;
    }
  }
  return `<g transform="rotate(${angle})">${L(d, col, 1.5)}</g>`;
};
const ROW_ANGLES = [0, 60, -60];

// Rings round a point, squashed a little as if seen from the side.
const rings = (col, x, y, from, to, step = 7, squash = 0.5) => {
  let s = '';
  for (let r = from; r <= to; r += step) s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * squash)}" fill="none" stroke="${col}" stroke-width="1.5"/>`;
  return s;
};

// A patch of smooth ground with rings raked round whatever stands on it.
const island = (g, x, y, r, squash = 0.5) => D(x, y, r + 3, n((r + 3) * squash), g.fill) + rings(g.rake, x, y, r - 14, r, 7, squash);

// ---- Rocks and plants

// A rock sitting on the ground at x,y. `k` scales it; `moss` gives it a green cap.
const rock = (x, y, k = 1, f = STONE, moss = false) => {
  const p = (a, b) => `${n(x + a * k)} ${n(y + b * k)}`;
  return shade(x, y + 0.5, 15 * k)
    + P(`M${p(-13, 0)}Q${p(-15, -11)} ${p(-5, -15)}Q${p(7, -19)} ${p(12, -8)}Q${p(16, 0)} ${p(11, 1)}Z`, f)
    + (moss
      ? P(`M${p(-13.4, -4)}Q${p(-13, -12)} ${p(-5, -15)}Q${p(7, -19)} ${p(12, -8)}Q${p(8, -4)} ${p(4, -8)}Q${p(0, -3)} ${p(-5, -7)}Q${p(-9, -2)} ${p(-13.4, -4)}Z`, MOSS)
      : L(`M${p(-6, -10)}Q${p(0, -14)} ${p(6, -10)}`, STONE_LIGHT, 1.5))
    + L(`M${p(2, -3)}L${p(6, 0)}`, STONE_DARK, 1.2);
};

// A smooth pebble.
const pebble = (x, y, rx, ry, f, turn = 0) => E(x, y, rx, ry, f, turn ? `transform="rotate(${turn} ${x} ${y})"` : '');

// A tuft of grass blades fanning up from x,y.
const tuft = (x, y, k = 1, col = MOSS_DARK, blades = 5) => {
  let s = '';
  for (let i = 0; i < blades; i++) {
    const lean = (i - (blades - 1) / 2) * 5 * k;
    s += L(`M${x} ${y}Q${n(x + lean * 0.3)} ${n(y - 7 * k)} ${n(x + lean)} ${n(y - (13 - Math.abs(lean) * 0.35) * k)}`, col, 2.1);
  }
  return s;
};

// A small fern: a few arching fronds.
const fern = (x, y, k = 1) =>
  [-1, -0.45, 0.45, 1].map((d) => L(`M${x} ${y}Q${n(x + d * 5 * k)} ${n(y - 8 * k)} ${n(x + d * 11 * k)} ${n(y - 5 * k)}`, MOSS_DARK, 2.2)).join('');

// A mound of moss.
const mound = (x, y, rx, ry, f = MOSS) => P(`M${x - rx} ${y}Q${x - rx} ${y - ry * 2} ${x} ${y - ry * 2}Q${x + rx} ${y - ry * 2} ${x + rx} ${y}Z`, f);

// A trunk: a dark line with a lighter one inside it.
const trunk = (d, w = 5, col = WOOD) => L(d, O, w + 3) + L(d, col, w);

// A cloud of pine needles.
const pad = (x, y, rx, ry, f = '#2f5d3f') => E(x, y, rx, ry, f) + L(`M${n(x - rx * 0.55)} ${n(y - ry * 0.25)}Q${x} ${n(y - ry * 0.9)} ${n(x + rx * 0.55)} ${n(y - ry * 0.25)}`, '#4f8259', 1.4);

// A Japanese black pine, clipped into clouds. Drawn with its foot at 0,0.
const pine = () =>
  trunk('M0 0Q-7 -10 1 -20Q8 -29 2 -40', 4.6)
  + L('M1 -20Q10 -22 16 -19', O, 5) + L('M1 -20Q10 -22 16 -19', WOOD, 2.4)
  + L('M-3 -11Q-12 -13 -17 -10', O, 5) + L('M-3 -11Q-12 -13 -17 -10', WOOD, 2.4)
  + G('a-sway a-slow', pad(-19, -12, 11, 5.5) + pad(19, -21, 12, 6) + pad(-6, -29, 12, 6) + pad(4, -43, 13, 7), '--d:6.5s');

// A pond: a blob of water with a paler rim.
const pond = (d) => P(d, WATER) + L(d, WATER_LIGHT, 1.2, 'transform="scale(.88)" opacity=".8"');
const ripple = (x, y, r, delay = 0) => `<ellipse class="a-ripple" cx="${x}" cy="${y}" rx="${r}" ry="${n(r * 0.45)}" fill="none" stroke="#fff" stroke-width="1.2" style="--delay:${delay}s"/>`;

// A lily pad with a notch cut out, and a flower.
const lilyPad = (x, y, r, f = '#5f9a4c', turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(1 .6)">${P(`M0 0L${r} ${n(-r * 0.3)}A${r} ${r} 0 1 0 ${r} ${n(r * 0.3)}Z`, f)}</g>`;
const lily = (x, y) => [-50, 0, 50].map((a) => E(x, y - 3, 2, 4, '#f7b6cf', `transform="rotate(${a} ${x} ${y})"`)).join('') + D(x, y - 1, 1.4, 1.2, '#f6d25a');

// One level of a pagoda: a body with a curved roof over it. x,y is the middle of the body's foot.
const tier = (y, half, height, eave, body, roof) =>
  R(-half, y - height, half * 2, height, body, 1)
  + P(`M${-eave} ${y - height + 1}Q${-eave + 4} ${y - height - 2} ${-half + 1} ${y - height - 7}L${half - 1} ${y - height - 7}Q${eave - 4} ${y - height - 2} ${eave} ${y - height + 1}Q0 ${y - height - 3} ${-eave} ${y - height + 1}Z`, roof);

// A stalk of bamboo standing at x, from the ground at y up to `top`, swaying in the wind.
const stalk = (x, y, top, i) => {
  let s = L(`M${x} ${y}L${x} ${top}`, O, 5.8) + L(`M${x} ${y}L${x} ${top}`, BAMBOO, 3.4);
  for (let j = y - 10; j > top + 4; j -= 11) s += L(`M${x - 2.2} ${j}L${x + 2.2} ${j}`, O, 1.2);
  const leaf = (dx, dy, turn) => E(x + dx, top + dy, 6.5, 2.4, i % 2 ? '#6fa045' : '#7fb24f', `transform="rotate(${turn} ${x + dx} ${top + dy})"`);
  s += leaf(-6, 3, 28) + leaf(6, 1, -32) + leaf(-5, 12, -18) + leaf(6, 14, 24);
  return G('a-sway', s, `--d:${n(3.2 + (i % 3) * 0.7)}s;--delay:${n(-i * 0.9)}s;--turn:${n(2.2 + (i % 2) * 1.2)}deg`);
};

// A koi seen from above, nose towards the bottom of the screen.
const koi = (body, spot) =>
  P('M0 -6L-3.4 -12Q0 -10 3.4 -12Z', body)
  + E(0, 0, 3.3, 7.2, body)
  + D(-0.6, -1.5, 1.7, 2.3, spot) + D(0.9, 3.4, 1.2, 1.5, spot);

// A dome of clipped shrub, like `mound` but with a soft highlight along the top.
const bush = (x, y, rx, ry, f, hi) => mound(x, y, rx, ry, f) + L(`M${n(x - rx * 0.55)} ${n(y - ry * 1.45)}Q${x} ${n(y - ry * 2.05)} ${n(x + rx * 0.55)} ${n(y - ry * 1.45)}`, hi, 1.4);

// Small blossoms scattered over a shrub: each spot is x, y and which of the colours it takes.
const blossoms = (spots, cols, r = 2.5) => spots.map(([x, y, c = 0]) => D(x, y, r, r * 0.9, cols[c]) + D(x, y, r * 0.34, r * 0.3, '#f6d25a')).join('');

// A camellia: a round red flower with a gold middle.
const camellia = (x, y, r = 4, f = '#d2333d') => E(x, y, r, r, f) + D(x, y, r * 0.42, r * 0.42, '#f6d25a');

// A peony in full bloom: a ruff of outer petals, a tighter ring inside, and a gold heart.
const peony = (x, y, r, outer, inner) =>
  [0, 60, 120, 180, 240, 300].map((a) => E(n(x + r * 0.5 * Math.cos((a * Math.PI) / 180)), n(y + r * 0.5 * Math.sin((a * Math.PI) / 180)), n(r * 0.58), n(r * 0.58), outer)).join('')
  + [30, 102, 174, 246, 318].map((a) => D(n(x + r * 0.3 * Math.cos((a * Math.PI) / 180)), n(y + r * 0.3 * Math.sin((a * Math.PI) / 180)), n(r * 0.42), n(r * 0.42), inner)).join('')
  + D(x, y, n(r * 0.24), n(r * 0.24), '#f6d25a');

// A leaf on a stem.
const leaf = (x, y, turn, f = '#4f8f48', k = 1) => E(x, y, n(6.5 * k), n(2.8 * k), f, `transform="rotate(${turn} ${x} ${y})"`);

// A lotus flower standing on its stem at x,y: pointed petals opening like a cup.
const lotusFlower = (x, y, k = 1) => {
  const petal = (turn, f, len = 17) => P(`M0 0Q${n(-5.2 * k)} ${n(-len * 0.5 * k)} 0 ${n(-len * k)}Q${n(5.2 * k)} ${n(-len * 0.5 * k)} 0 0Z`, f, `transform="translate(${x} ${y}) rotate(${turn})"`);
  return petal(-66, '#f49fbf', 14) + petal(66, '#f49fbf', 14) + petal(-36, '#f7b6cf') + petal(36, '#f7b6cf') + petal(0, '#fbd3df', 18)
    + petal(-17, '#fde6ee', 12) + petal(17, '#fde6ee', 12) + D(x, n(y - 3.2 * k), n(2.6 * k), n(1.8 * k), '#f6d25a');
};

// A big lotus leaf lying on the water, with veins from its middle.
const lotusLeaf = (x, y, rx, ry, f = '#4f9a5a') =>
  E(x, y, rx, ry, f) + L([0, 60, 120, 180, 240, 300].map((a) => `M${x} ${y}L${n(x + rx * 0.78 * Math.cos((a * Math.PI) / 180))} ${n(y + ry * 0.78 * Math.sin((a * Math.PI) / 180))}`).join(''), '#3c7d49', 1);

// Petals drifting down from a tree: each starts at x,y and falls with its own timing.
const petals = (spots, col) =>
  spots.map(([x, y, delay, drift], i) =>
    `<ellipse class="a-petal" cx="${x}" cy="${y}" rx="2.1" ry="1.3" fill="${col}" style="--delay:${-delay}s;--drift:${drift}px;--d:${n(4.5 + (i % 3) * 0.8)}s"/>`).join('');

// ---- The tiles

export const ART = {
  gravel: (look, g) => rows(g.rake, ROW_ANGLES[look]),

  rings: (look, g) => {
    const [x, y] = [[0, 0], [-15, 9], [15, -9]][look];
    return clip(rings(g.rake, x, y, 8, 104, 8, 1)) + pebble(x, y, 3.4, 2.6, STONE);
  },

  rock: (look, g) => rows(g.rake, ROW_ANGLES[look]) + island(g, 0, 10, 30) + rock(0, 12, 1.25),

  'two-rocks': (look, g) => rows(g.rake, ROW_ANGLES[look]) + island(g, 1, 11, 34, 0.46) + rock(-8, 11, 1.3, STONE_DARK) + rock(15, 16, 0.72),

  'moss-rocks': () =>
    mound(-22, 4, 16, 6, MOSS_DARK) + mound(18, -8, 18, 6, MOSS_DARK) + mound(4, 30, 20, 5, MOSS_DARK)
    + rock(-14, 2, 0.95, STONE, true) + rock(14, -6, 0.8, STONE_DARK, true) + rock(4, 24, 1.25, STONE, true)
    + tuft(30, 20, 0.7) + tuft(-30, 22, 0.7) + fern(-2, -22, 0.8),

  pebbles: (look, g) =>
    rows(g.rake, ROW_ANGLES[look]) + D(0, 6, 40, 24, g.fill)
    + [
      [-24, 4, 7, 4.6, STONE, 10], [-10, -6, 6, 4, STONE_LIGHT, -15], [4, -10, 7.5, 4.6, STONE_DARK, 5], [20, -4, 6, 4.2, '#b8a994', 20],
      [-16, 14, 6.5, 4.4, '#b8a994', -10], [-2, 6, 8, 5.2, STONE, 0], [13, 8, 6.4, 4.4, STONE_LIGHT, 12], [27, 10, 5.4, 3.8, STONE_DARK, -20],
      [-6, 22, 7, 4.4, STONE_DARK, 8], [9, 21, 6.6, 4.2, STONE, -12], [-27, 18, 4.6, 3.2, STONE_LIGHT, 0], [22, 22, 5, 3.4, '#b8a994', 0],
    ].map((b) => pebble(...b)).join(''),

  grass: (look, g) =>
    rows(g.rake, ROW_ANGLES[look])
    + [[-21, 6, 1.15, '#5f8a42', 0], [20, -2, 1.25, '#7c9a45', 1], [2, 28, 1.4, '#557c3a', 2]].map(([x, y, k, col, i]) =>
      shade(x, y, 9 * k) + D(x, y, 4 * k, 1.6 * k, col)
      + G('a-sway', tuft(x, y, k, col, 9) + D(n(x - 7.5 * k), n(y - 12.6 * k), 1.5, 2.8, '#d9c27a') + D(n(x + 7.5 * k), n(y - 12.6 * k), 1.5, 2.8, '#d9c27a') + D(x, n(y - 14.6 * k), 1.5, 2.8, '#d9c27a'), `--d:${3 + i * 0.6}s;--delay:${-i * 1.1}s;--turn:4deg`)).join(''),

  'dry-stream': (look, g) => {
    const bed = 'M-60 26Q-28 30 -12 8Q4 -14 26 -12Q44 -10 62 -30';
    const stones = [[-46, 26, 0], [-34, 25, 1], [-24, 18, 2], [-17, 10, 0], [-10, 2, 3], [-1, -5, 1], [10, -10, 2], [22, -12, 0], [34, -14, 3], [44, -18, 1], [-40, 30, 2], [-27, 25, 3], [-12, 11, 1], [2, -1, 0], [16, -7, 3], [29, -9, 2], [40, -13, 0]];
    const tones = [STONE, STONE_LIGHT, '#b8a994', STONE_DARK];
    return rows(g.rake, ROW_ANGLES[look])
      + clip(L(bed, g.edge, 26) + L(bed, '#d6cfbf', 22))
      + stones.map(([x, y, t], i) => pebble(x, y, 4.6 - (i % 3) * 0.6, 3.1 - (i % 2) * 0.4, tones[t], (i * 37) % 50 - 25)).join('')
      + rock(-26, -6, 0.6, STONE_DARK) + rock(24, 18, 0.7) + tuft(-34, -6, 0.6) + tuft(34, 16, 0.6);
  },

  // A little pine in a glazed pot on a low wooden stand.
  bonsai: (look, g) =>
    rows(g.rake, ROW_ANGLES[look]) + island(g, 0, 26, 30, 0.34) + shade(0, 28, 20)
    + L('M-13 24V28M13 24V28', O, 4.4) + L('M-13 24V28M13 24V28', WOOD, 2.2) + R(-18, 21.5, 36, 3.6, WOOD)
    + P('M-15 13H15L12 21.500H-12Z', '#5f8fa8') + R(-17, 10, 34, 4, '#4d7a92') + D(0, 10.6, 13, 1.6, '#5d463a') + D(-7, 10.2, 4, 1.6, MOSS)
    + trunk('M-2 10Q-9 3 -1 -3Q7 -9 2 -17', 3.8)
    + L('M-3 0Q-10 -1 -13 -5', O, 4.6) + L('M-3 0Q-10 -1 -13 -5', WOOD, 2.2) + L('M3 -8Q9 -8 12 -11', O, 4.6) + L('M3 -8Q9 -8 12 -11', WOOD, 2.2)
    + G('a-sway a-slow', pad(-14, -7, 9.5, 4.8) + pad(13, -13, 10, 5) + pad(1, -22, 11.5, 6), '--d:6s'),

  pine: () => mound(0, 26, 26, 4, MOSS_DARK) + shade(0, 25, 20) + rock(18, 27, 0.55, STONE_DARK) + at(0, 25, pine(), ' scale(1.2)') + tuft(-24, 28, 0.6),

  maple: () =>
    mound(0, 27, 26, 4, MOSS_DARK) + shade(0, 26, 22)
    + trunk('M0 26Q-3 12 2 0', 4.4, '#5d463a') + L('M1 8Q-9 2 -13 -6', O, 5) + L('M1 8Q-9 2 -13 -6', '#5d463a', 2.4) + L('M2 2Q10 -2 13 -10', O, 5) + L('M2 2Q10 -2 13 -10', '#5d463a', 2.4)
    + G('a-sway a-slow', E(-17, -10, 13, 10, '#d4553a') + E(16, -14, 14, 11, '#e06f3a') + E(-3, -26, 15, 11, '#c9432f') + E(1, -10, 13, 9, '#e8853f')
      + [[-20, -12], [-10, -6], [12, -18], [20, -10], [-6, -30], [5, -24], [0, -12], [8, -8]].map(([x, y]) => D(x, y, 2, 1.4, '#f3b04a')).join(''), '--d:7s')
    + petals([[-16, -2, 0, -10], [14, -4, 1.8, 8], [2, -6, 3.4, -4]], '#d4553a')
    + D(-22, 30, 2.2, 1.2, '#d4553a') + D(20, 31, 2.2, 1.2, '#e06f3a') + D(8, 34, 2, 1.1, '#c9432f'),

  bamboo: () =>
    mound(0, 28, 34, 4, MOSS_DARK)
    + [[-26, 24, -22], [-15, 28, -38], [-5, 25, -30], [6, 29, -42], [16, 25, -28], [27, 27, -18]].map(([x, y, top], i) => stalk(x, y, top, i)).join('')
    + tuft(-34, 28, 0.55) + tuft(36, 26, 0.55) + rock(-2, 34, 0.5, STONE_DARK),

  lantern: (look, g) =>
    rows(g.rake, ROW_ANGLES[look]) + island(g, 0, 24, 28, 0.36) + shade(0, 26, 18)
    + R(-12, 20, 24, 6, STONE_DARK) + R(-4.5, 0, 9, 21, STONE) + R(-12, -4, 24, 5, STONE_DARK)
    + R(-8.5, -19, 17, 15, STONE) + `<rect class="a-glow" x="-4.5" y="-16" width="9" height="9" rx="1" fill="#ffd978" ${S}/>`
    + P('M-19 -18Q-13 -21 -8 -31L8 -31Q13 -21 19 -18Q0 -22 -19 -18Z', STONE_DARK)
    + E(0, -34, 3.4, 3.8, STONE),

  basin: () =>
    mound(-24, 0, 14, 5, MOSS_DARK) + mound(24, 28, 16, 5, MOSS_DARK)
    + rock(-24, 24, 0.75, STONE_DARK, true) + rock(26, 6, 0.7, STONE, true) + pebble(2, 30, 9, 4, STONE_LIGHT) + pebble(-10, 33, 5, 2.6, STONE)
    // the spout
    + L('M-20 6L-20 -24', O, 6) + L('M-20 6L-20 -24', BAMBOO, 3.6) + L('M-24 -18L-4 -12', O, 5.4) + L('M-24 -18L-4 -12', BAMBOO, 3)
    + L('M-4 -11L-4 6', WATER_LIGHT, 2, 'class="a-fall"')
    // the basin itself
    + shade(2, 19, 22) + P('M-17 6Q-19 18 -12 20L16 20Q23 18 21 6Z', STONE) + E(2, 6, 19, 7.5, STONE_LIGHT) + E(2, 6.5, 14, 5, WATER)
    + ripple(-3, 6.5, 5)
    // the ladle laid across the rim
    + L('M6 2L30 -6', O, 3.4) + L('M6 2L30 -6', '#d8c088', 1.6) + R(1, -1.5, 7, 6, '#d8c088', 1.2)
    + fern(30, 30, 0.7) + tuft(-34, 8, 0.55),

  'lily-pond': () =>
    mound(-26, -14, 14, 5, MOSS_DARK)
    + pond('M-38 6Q-40 -12 -16 -16Q8 -22 28 -12Q42 -4 36 12Q30 28 4 28Q-32 30 -38 6Z')
    + ripple(14, 14, 8, -1.2)
    + G('a-bob', lilyPad(-18, 2, 9, '#5f9a4c', 20) + lily(-17, 0), '--d:4.4s')
    + G('a-bob', lilyPad(6, -6, 8, '#6dab55', 200), '--d:5s;--delay:-1.5s')
    + G('a-bob', lilyPad(18, 8, 9.5, '#5f9a4c', 110) + lily(20, 7), '--d:4.8s;--delay:-2.6s')
    + G('a-bob', lilyPad(-6, 16, 7, '#6dab55', 300), '--d:5.4s;--delay:-0.8s')
    + rock(-34, 24, 0.6, STONE_DARK, true) + rock(36, -12, 0.55, STONE) + tuft(34, 28, 0.7) + tuft(-32, -16, 0.6) + fern(8, -30, 0.7),

  'pine-pond': () =>
    pond('M-12 14Q-12 2 8 0Q34 -2 38 12Q40 26 18 28Q-10 30 -12 14Z')
    + ripple(16, 14, 7) + G('a-bob', lilyPad(26, 18, 6, '#6dab55', 120), '--d:5s')
    + mound(-18, 22, 22, 4, MOSS_DARK) + shade(-18, 21, 16) + at(-18, 21, pine(), ' scale(1.05)')
    + rock(-2, 30, 0.6, STONE_DARK, true) + rock(36, 0, 0.5, STONE) + tuft(-38, 20, 0.6),

  'stone-pagoda': (look, g) =>
    rows(g.rake, ROW_ANGLES[look]) + island(g, 0, 24, 28, 0.36) + shade(0, 26, 17)
    + R(-13, 20, 26, 6, STONE_DARK)
    + tier(20, 8, 9, 17, STONE, STONE_DARK) + tier(4, 6.5, 8, 14, STONE, STONE_DARK) + tier(-11, 5, 7, 11.5, STONE, STONE_DARK)
    + L('M0 -25L0 -36', O, 3.6) + L('M0 -25L0 -36', STONE, 1.6) + E(0, -37, 2.6, 2.8, STONE_DARK),

  bridge: () => {
    const creek = 'M10 -60Q-10 -28 6 0Q20 26 -6 60';
    return clip(L(creek, '#6aa9b8', 31) + L(creek, WATER, 27))
      + L('M4 -44Q-6 -26 4 -8', WATER_LIGHT, 1.6, 'class="a-fall"') + L('M12 24Q14 34 6 44', WATER_LIGHT, 1.6, 'class="a-fall"') + L('M-2 26Q3 35 -3 43', WATER_LIGHT, 1.6, 'class="a-fall" style="--delay:-.8s"')
      + rock(-30, 30, 0.6, STONE_DARK, true) + rock(32, -16, 0.6, STONE, true) + tuft(-36, -8, 0.7) + tuft(36, 28, 0.7) + fern(-26, -26, 0.7)
      + shade(0, 17, 34, 5)
      // the far rail, the deck, then the near rail
      + [-26, -13, 0, 13, 26].map((x) => L(`M${x} ${n(-9 + x * x * 0.021)}L${x} ${n(1 + x * x * 0.021)}`, O, 3.6) + L(`M${x} ${n(-9 + x * x * 0.021)}L${x} ${n(1 + x * x * 0.021)}`, RED, 1.6)).join('')
      + P('M-38 18Q0 -14 38 18L31 18Q0 -4 -31 18Z', '#a8563c')
      + L('M-37 10Q0 -22 37 10', O, 4.4) + L('M-37 10Q0 -22 37 10', RED, 2.2)
      + [-37, 37].map((x) => L(`M${x} 6L${x} 19`, O, 5) + L(`M${x} 6L${x} 19`, RED, 2.6) + D(x, 5, 2.6, 2.2, '#3d3530')).join('');
  },

  buddha: (look, g) =>
    clip(rings(g.rake, 0, 16, 26, 96, 8, 0.5)) + D(0, 16, 24, 11, g.fill) + shade(0, 23, 22)
    // lotus seat
    + P('M-20 21Q-22 14 -12 15Q-8 11 0 14Q8 11 12 15Q22 14 20 21Q0 27 -20 21Z', STONE_LIGHT)
    // robe, lap and hands
    + P('M-15 17Q-18 0 -7 -5Q0 -8 7 -5Q18 0 15 17Q0 21 -15 17Z', STONE)
    + L('M-9 -2Q0 6 9 -2', STONE_DARK, 1.4) + P('M-17 16Q-10 9 0 12Q10 9 17 16Q0 22 -17 16Z', STONE_DARK) + E(0, 12, 5.5, 2.6, STONE_LIGHT)
    // head
    + E(0, -21.5, 3.4, 3, STONE_DARK) + E(0, -13, 7.4, 8, STONE_LIGHT) + D(-7.2, -12, 1.5, 3, STONE) + D(7.2, -12, 1.5, 3, STONE)
    + L('M-4.4 -13.5Q-3 -12.3 -1.6 -13.5M1.6 -13.5Q3 -12.3 4.4 -13.5', O, 1.1) + L('M-2 -9.4Q0 -8.2 2 -9.4', O, 1.1),

  'tea-house': () =>
    mound(-30, 30, 14, 4, MOSS_DARK) + shade(0, 26, 34)
    + pebble(-4, 34, 6, 2.8, STONE_LIGHT) + pebble(10, 40, 5.4, 2.6, STONE)
    + R(-28, 19, 56, 6, WOOD) + R(-23, -4, 46, 23, '#f3ead2', 1)
    // paper screens and the open doorway
    + L('M-15 -4V19M-7 -4V19M-23 4H-7M-23 12H-7M15 -4V19M7 -4V19M7 4H23M7 12H23', '#b9a57c', 1.1)
    + R(-7, -1, 14, 20, '#6d5a48', 1) + D(0, 12, 5, 6, '#f2c14e', 'opacity=".5" class="a-glow"')
    + L('M-23 -4V19M23 -4V19', O, 3.4) + L('M-23 -4V19M23 -4V19', WOOD, 1.6)
    // the roof
    + P('M-39 -2Q-31 -8 -24 -24L24 -24Q31 -8 39 -2Q0 -9 -39 -2Z', '#5b4a3f')
    + L('M-12 -22Q-14 -12 -18 -6M0 -23V-7M12 -22Q14 -12 18 -6', '#3f332c', 1.2)
    + R(-18, -29, 36, 5.5, '#4a3c33', 2.5)
    + tuft(36, 30, 0.7) + fern(-36, 14, 0.6),

  pagoda: () =>
    mound(0, 30, 32, 4, MOSS_DARK) + shade(0, 29, 26)
    + R(-19, 23, 38, 6, STONE_DARK)
    + tier(23, 13, 11, 25, '#a8563c', '#4f4640') + L('M-4 23V15Q0 11 4 15V23', O, 1.3)
    + tier(5, 10.5, 9, 21, '#a8563c', '#4f4640') + tier(-11, 8, 8, 17.5, '#a8563c', '#4f4640') + tier(-26, 5.5, 6, 13.5, '#a8563c', '#4f4640')
    + L('M0 -39V-52', O, 3.4) + L('M0 -39V-52', '#d8b25a', 1.4) + L('M-2.6 -43H2.6M-2.2 -47H2.2', O, 1.2)
    + tuft(-32, 30, 0.6) + tuft(34, 28, 0.6),

  'shishi-odoshi': () =>
    mound(-26, 28, 16, 4, MOSS_DARK)
    + rock(-28, 20, 0.7, STONE_DARK, true) + fern(34, 30, 0.7) + tuft(-36, -6, 0.6)
    // the stone basin the water runs into
    + shade(18, 27, 20) + P('M2 16Q0 26 6 28L30 28Q36 26 34 16Z', STONE) + E(18, 16, 16, 6, STONE_LIGHT) + E(18, 16.5, 11.5, 4, WATER) + ripple(18, 16.5, 4)
    // the feed pipe, top right
    + L('M31 -8L31 -34', O, 6) + L('M31 -8L31 -34', BAMBOO, 3.6) + L('M35 -29L13 -24', O, 5.2) + L('M35 -29L13 -24', BAMBOO, 2.8)
    + L('M13 -23L13 -11', WATER_LIGHT, 2, 'class="a-fall"')
    // the two posts and the rocking arm between them: mouth up on the right, tail down on the left
    + L('M-2 24V-8', O, 5.6) + L('M-2 24V-8', '#7fa551', 3.2)
    + at(-2, -3, G('a-tip', L('M15 -6L-22 9', O, 8.4) + L('M15 -6L-22 9', BAMBOO, 6) + L('M4 -1.5L2 -6.5M-8 3.3L-10 -1.7', O, 1.2) + D(15, -6, 2, 3.4, '#3d3530', 'transform="rotate(-22 15 -6)"')))
    + L('M3 26V-4', O, 5.6) + L('M3 26V-4', BAMBOO, 3.2) + D(0.5, -3, 1.6, 1.6, O)
    + rock(-16, 33, 0.5, STONE),

  koi: () =>
    pond('M-42 4Q-42 -16 -14 -20Q16 -24 34 -12Q46 -2 40 14Q32 30 2 30Q-38 30 -42 4Z')
    + `<g transform="translate(-1 5) scale(1 .62)">`
    + G('a-orbit', at(24, 0, koi('#f08a3c', '#fff6e6'), ' scale(1.25)'), '--d:17s')
    + G('a-orbit', at(-15, 0, koi('#fff6e6', '#e2553a'), ' rotate(180) scale(1.2)'), '--d:23s;--delay:-6s')
    + G('a-orbit a-back', at(31, 0, koi('#e2553a', '#2f2a28'), ' rotate(180) scale(.85)'), '--d:29s;--delay:-11s')
    + '</g>'
    + ripple(-20, 12, 7, -0.7) + ripple(18, -6, 6, -2)
    + G('a-bob', lilyPad(-26, -6, 7.5, '#5f9a4c', 40) + lily(-25, -8), '--d:5s')
    + G('a-bob', lilyPad(24, 18, 6.5, '#6dab55', 160), '--d:4.6s;--delay:-2s')
    + rock(-36, 26, 0.6, STONE_DARK, true) + rock(38, -16, 0.5, STONE) + tuft(36, 28, 0.7) + fern(-12, -32, 0.7),

  waterfall: () =>
    // the cliff
    P('M-30 12Q-36 -8 -26 -24Q-18 -38 -2 -38Q16 -40 26 -26Q36 -10 30 12Z', STONE_DARK)
    + P('M-30 -6Q-32 -22 -22 -30Q-14 -38 -4 -36Q-10 -26 -12 -12Q-20 -4 -30 -6Z', STONE)
    + P('M30 -4Q34 -20 24 -29Q16 -36 8 -35Q12 -24 13 -10Q22 -2 30 -4Z', STONE)
    + P('M-28 -22Q-20 -38 -4 -37Q-9 -30 -12 -24Q-20 -27 -28 -22Z', MOSS) + P('M27 -22Q20 -36 8 -35Q11 -29 12 -22Q20 -26 27 -22Z', MOSS)
    // the pool, then the falling water
    + P('M-36 20Q-36 8 0 8Q36 8 36 20Q36 32 0 32Q-36 32 -36 20Z', WATER)
    + P('M-9 -34Q0 -38 9 -34L11 16Q0 20 -11 16Z', WATER_LIGHT)
    + L('M-5 -32V15', '#fff', 1.6, 'class="a-fall"') + L('M0 -34V17', '#fff', 1.6, 'class="a-fall" style="--delay:-.5s"') + L('M5 -32V15', '#fff', 1.6, 'class="a-fall" style="--delay:-.9s"')
    + D(-9, 17, 5, 2.6, '#fff', 'class="a-foam"') + D(0, 19, 6, 3, '#fff', 'class="a-foam" style="--delay:-.6s"') + D(9, 17, 5, 2.6, '#fff', 'class="a-foam" style="--delay:-1.1s"')
    + ripple(0, 22, 14) + ripple(0, 22, 14, -1.5)
    + rock(-30, 26, 0.7, STONE, true) + rock(32, 28, 0.6, STONE_DARK, true) + fern(-36, 4, 0.6) + tuft(38, 6, 0.6),

  cherry: () =>
    mound(0, 28, 28, 4, MOSS_DARK) + shade(0, 27, 24)
    + trunk('M0 27Q-5 14 1 2', 5, '#4f3d36') + L('M0 10Q-11 4 -15 -6', O, 5.4) + L('M0 10Q-11 4 -15 -6', '#4f3d36', 2.8) + L('M1 4Q11 -1 15 -11', O, 5.4) + L('M1 4Q11 -1 15 -11', '#4f3d36', 2.8)
    + G('a-sway a-slow', E(-19, -10, 14, 11, '#f7b6cf') + E(18, -15, 15, 11.5, '#fbcadb') + E(-2, -28, 17, 12, '#f49fbf') + E(1, -10, 14, 9.5, '#fbd9e5')
      + [[-23, -12], [-12, -6], [12, -20], [23, -12], [-8, -32], [6, -27], [0, -13], [9, -8], [-3, -22], [16, -10]].map(([x, y]) => D(x, y, 2.1, 1.6, '#fff3f7')).join(''), '--d:7.5s')
    + petals([[-22, -2, 0, -12], [-10, 0, 1.1, 6], [2, -4, 2.3, -8], [12, -2, 3.2, 10], [22, -6, 0.6, -5], [-4, -8, 3.9, 12], [16, -8, 1.7, -10]], '#f7b6cf')
    + [[-26, 32], [-14, 36], [10, 36], [24, 31], [-2, 40], [32, 22], [-34, 22]].map(([x, y]) => D(x, y, 2.2, 1.2, '#f7b6cf')).join(''),

  // Clipped azalea bushes in full flower: one magenta, one pink, one white.
  azalea: () =>
    mound(0, 29, 34, 4, MOSS_DARK) + shade(0, 27, 30)
    + G('a-sway a-slow', bush(4, 12, 21, 12.5, '#3f7a45', '#5b9a5a')
      + blossoms([[-9, 2], [-2, -6, 1], [5, -9], [12, -5, 1], [17, 2], [-13, 8, 1], [-4, 3], [3, -2, 1], [10, 3], [0, 9, 1], [-8, -3], [14, 9, 1], [7, 8]], ['#d93a86', '#ee6aa6']), '--d:7s')
    + G('a-sway a-slow', bush(-19, 26, 19, 10.5, '#468348', '#62a35f')
      + blossoms([[-30, 20], [-24, 13, 1], [-17, 9], [-10, 13, 1], [-6, 20], [-20, 18, 1], [-13, 21], [-27, 24, 1], [-16, 14, 1], [-9, 24]], ['#f58fb8', '#fbc4d9']), '--d:6.2s;--delay:-2s')
    + G('a-sway a-slow', bush(20, 27, 17, 9, '#3f7a45', '#5b9a5a')
      + blossoms([[10, 22], [15, 15, 1], [21, 12], [27, 16, 1], [31, 22], [19, 20, 1], [25, 22], [13, 25, 1], [22, 17]], ['#fff6f9', '#f9d0df']), '--d:6.6s;--delay:-4s')
    + rock(-1, 33, 0.5, STONE_DARK) + tuft(37, 28, 0.55) + tuft(-38, 26, 0.5),

  // A camellia: dark glossy leaves, red flowers, and a few that have dropped whole onto the moss.
  camellia: () =>
    mound(0, 28, 28, 4, MOSS_DARK) + shade(0, 27, 22)
    + trunk('M0 27Q-3 18 0 8', 4.2, '#5d463a')
    + G('a-sway a-slow', E(-13, -1, 14, 12, '#2c5a3a') + E(13, -5, 14, 12, '#2c5a3a') + E(0, -19, 15, 12, '#35683f') + E(0, 3, 14, 10, '#2c5a3a')
      + L('M-20 -6Q-14 -11 -8 -8M6 -12Q13 -16 20 -11M-7 -26Q0 -30 7 -26M-6 1Q0 -3 6 1', '#4f8a57', 1.4)
      + camellia(-16, 2) + camellia(-5, -8, 4.4) + camellia(10, -1) + camellia(17, -10, 3.6) + camellia(3, -22, 4.2) + camellia(-10, -19, 3.4) + camellia(2, 7, 3.6), '--d:7s')
    + camellia(-20, 30, 3.4) + camellia(15, 32, 3.2) + camellia(26, 27, 2.8, '#e0525a') + tuft(-34, 26, 0.5) + rock(33, 20, 0.45, STONE),

  // Peonies: three heavy blooms nodding on their stems.
  peony: () => {
    const stem = (d) => L(d, O, 3.6) + L(d, '#4f8f48', 1.8);
    return mound(0, 28, 30, 4, MOSS_DARK) + shade(0, 27, 24)
      + G('a-sway', stem('M-3 27Q-10 14 -17 2') + leaf(-9, 16, 35) + leaf(-15, 10, -30, '#5a9c50') + peony(-18, -4, 11, '#ef7fa3', '#f8b3c8'), '--d:4.6s;--turn:2.2deg')
      + G('a-sway', stem('M3 27Q10 12 17 -4') + leaf(9, 16, -35) + leaf(16, 6, 30, '#5a9c50') + peony(18, -10, 10, '#fff1f5', '#fbd3df'), '--d:5.2s;--delay:-1.5s;--turn:2.2deg')
      + G('a-sway', stem('M0 27Q-1 4 0 -18') + leaf(-5, 8, 40, '#5a9c50') + leaf(5, 2, -40) + peony(0, -24, 12.5, '#dc4f7d', '#ef86a8'), '--d:5.8s;--delay:-3s;--turn:1.8deg')
      + leaf(-12, 26, 10, '#4f8f48', 1.2) + leaf(12, 26, -10, '#5a9c50', 1.2)
      + D(-27, 31, 2.2, 1.3, '#ef7fa3') + D(24, 32, 2.2, 1.3, '#dc4f7d') + tuft(36, 26, 0.5);
  },

  // A lotus pond: broad leaves on the water and pink flowers standing above them.
  lotus: () =>
    pond('M-42 6Q-42 -14 -14 -18Q16 -22 34 -10Q46 0 40 14Q32 30 2 30Q-38 30 -42 6Z')
    + ripple(24, -2, 6, -1) + ripple(-30, 16, 6, -2.2)
    + G('a-bob', lotusLeaf(-22, 2, 13, 7), '--d:5s')
    + G('a-bob', lotusLeaf(16, 14, 15, 8, '#5aa765'), '--d:5.6s;--delay:-2s')
    + G('a-bob', lotusLeaf(18, -8, 10, 5.5), '--d:4.8s;--delay:-1s')
    + G('a-bob', lotusLeaf(-8, 20, 9, 5, '#5aa765'), '--d:5.2s;--delay:-3s')
    + G('a-sway', L('M-6 12Q-7 2 -6 -6', O, 3.4) + L('M-6 12Q-7 2 -6 -6', '#4f8f48', 1.7) + lotusFlower(-6, -6, 1.15), '--d:5.4s;--turn:2deg')
    + G('a-sway', L('M28 8Q29 2 28 -4', O, 3.2) + L('M28 8Q29 2 28 -4', '#4f8f48', 1.6) + lotusFlower(28, -4, 0.8), '--d:4.6s;--delay:-2s;--turn:2.4deg')
    // a bud, and a seed pod left from an earlier flower
    + L('M-28 -4V-14', O, 3) + L('M-28 -4V-14', '#4f8f48', 1.5) + P('M-28 -13Q-32 -19 -28 -25Q-24 -19 -28 -13Z', '#f49fbf')
    + rock(-37, 27, 0.55, STONE_DARK, true) + tuft(37, 27, 0.6) + fern(8, -31, 0.6),

  // A calico cat with a bobbed tail, sitting on a stepping stone with her eyes shut.
  neko: (look, g) => {
    const fur = '#f8f2e7', ginger = '#e39a4b', black = '#4a4038';
    return rows(g.rake, ROW_ANGLES[look]) + island(g, 0, 25, 30, 0.36) + pebble(0, 26, 21, 6.5, STONE_LIGHT)
      + G('a-sway', L('M11 20Q27 21 25 7', O, 8) + L('M11 20Q27 21 25 7', fur, 5) + L('M25.6 11Q25.6 8 25 7', ginger, 5), '--d:1.9s;--turn:5deg')
      + P('M-13 24Q-16 4 -6 -3L6 -3Q16 4 13 24Z', fur) + D(-8.5, 13, 3.6, 6.5, ginger) + D(8.5, 9, 3.4, 5.5, black)
      + E(-5, 23, 4, 2.6, fur) + E(5, 23, 4, 2.6, fur)
      + P('M-12 -16L-13.5 -30L-3 -21.500Z', ginger) + P('M12 -16L13.5 -30L3 -21.500Z', black) + D(-10, -22.5, 1.6, 2.6, '#f3b9b9') + D(10, -22.5, 1.6, 2.6, '#f3b9b9')
      + E(0, -12, 13, 11, fur) + D(-7, -17.6, 4.6, 3, ginger) + D(7, -17.6, 4.6, 3, black)
      + L('M-7.500 -11.500Q-5 -14.500 -2.500 -11.500M2.500 -11.500Q5 -14.500 7.500 -11.500', O, 1.4)
      + D(0, -8.4, 1.4, 1, '#e58a8a') + L('M0 -7.400Q-2 -5 -4 -6.600M0 -7.400Q2 -5 4 -6.600', O, 1.1)
      + L('M-9.500 -8L-17 -9.500M-9.500 -6.300L-17 -5.300M9.500 -8L17 -9.500M9.500 -6.300L17 -5.300', O, 0.9)
      + L('M-8.500 -3.200Q0 1.500 8.500 -3.200', RED, 3) + E(0, 0.4, 2.3, 2.3, '#f2c14e');
  },

  // A shiba inu sitting to attention, tail curled over its back and wagging.
  shiba: () => {
    const coat = '#e8a252', cream = '#f8e6c8';
    return mound(0, 28, 28, 4, MOSS_DARK) + shade(0, 26, 20) + tuft(-30, 28, 0.6) + tuft(32, 26, 0.6) + pebble(-24, 31, 4, 2.2, STONE) + E(25, 31, 3.4, 3.2, RED)
      + G('a-sway', E(14, 3, 6.5, 6.5, coat) + D(14.5, 3, 3, 3, cream), '--d:.34s;--turn:8deg')
      + P('M-14 24Q-17 2 -7 -3L7 -3Q17 2 14 24Z', coat) + D(0, 13.5, 7, 9.5, cream)
      + E(-6, 23, 4.4, 2.8, cream) + E(6, 23, 4.4, 2.8, cream)
      + P('M-13.500 -18L-12.500 -32L-3 -23.500Z', coat) + P('M13.500 -18L12.500 -32L3 -23.500Z', coat) + D(-10, -24.5, 1.6, 2.6, cream) + D(10, -24.5, 1.6, 2.6, cream)
      + E(0, -13, 14, 12, coat) + D(-6, -9, 5.6, 4.6, cream) + D(6, -9, 5.6, 4.6, cream) + D(0, -7.5, 5, 4.6, cream) + D(-5, -18.6, 2, 1.3, cream) + D(5, -18.6, 2, 1.3, cream)
      + D(-5, -14, 1.5, 1.8, O) + D(5, -14, 1.5, 1.8, O) + D(0, -9.8, 2.1, 1.5, O)
      + L('M0 -8.300Q-2.500 -5.200 -5 -7.200M0 -8.300Q2.500 -5.200 5 -7.200', O, 1.2) + D(0, -5, 1.7, 2, '#e58a8a')
      + L('M-9 -3.200Q0 1.800 9 -3.200', RED, 3.2);
  },
};
