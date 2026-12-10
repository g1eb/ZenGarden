// The wallpaper behind the garden: a dense Japanese forest seen from above,
// with a creek running from the bottom left corner to the top right. It is
// drawn to the exact size of the screen, so nothing is stretched and the creek
// always runs corner to corner. The same seed is used every time, so the forest
// looks the same on every visit.

// A small seeded random number generator (mulberry32).
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v) => +v.toFixed(1);
const SHADOW = '<ellipse cx="4" cy="6" rx="19" ry="17" fill="#081a11" opacity=".38"/>';

// A crown made of overlapping rounds, lit from the top left.
const crown = (dark, mid, light) =>
  SHADOW
  + [[0, 0, 15], [-10, -5, 10], [9, -7, 10.5], [-6, 9, 9.5], [10, 7, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark}"/>`).join('')
  + [[-2, -2, 11.5], [-10, -6, 7], [8, -8, 7.5], [-6, 8, 6.5], [9, 6, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${mid}"/>`).join('')
  + [[-5, -6, 5.5], [6, -9, 3.6], [-9, 5, 3], [7, 4, 2.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${light}"/>`).join('');

// A pine from above: rings of needles as stars inside one another.
const star = (points, outer, inner) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / points;
    return n(r * Math.cos(a)) + ',' + n(r * Math.sin(a));
  }).join(' ');
const pine = (dark, mid, light) =>
  SHADOW
  + `<polygon points="${star(11, 21, 12)}" fill="${dark}"/><polygon points="${star(9, 14.5, 8)}" fill="${mid}" transform="rotate(14)"/><polygon points="${star(7, 8, 4)}" fill="${light}" transform="rotate(31)"/><circle r="2" fill="${dark}"/>`;

// Bamboo from above: a spray of long narrow leaves round a few canes.
const bamboo = (dark, light) => {
  let s = '<ellipse cx="3" cy="5" rx="18" ry="15" fill="#081a11" opacity=".3"/>';
  for (let i = 0; i < 13; i++) {
    const a = i * 137.5;
    const d = 4 + (i % 4) * 3.4;
    s += `<ellipse cx="${d + 6}" cy="0" rx="8.5" ry="2.3" fill="${i % 3 ? light : dark}" transform="rotate(${n(a)})"/>`;
  }
  return s + '<circle cx="-2" cy="1" r="2" fill="#c9d48a"/><circle cx="3" cy="-2" r="1.7" fill="#c9d48a"/><circle cx="1" cy="4" r="1.5" fill="#b3c274"/>';
};

// A fern: fronds spreading out flat from the middle.
const fern = (dark, light) => {
  let s = '';
  for (let i = 0; i < 8; i++) {
    const a = i * 45 + (i % 2) * 9;
    const len = i % 2 ? 15 : 18;
    s += `<g transform="rotate(${a})"><path d="M1 0Q${len * 0.5} -4.4 ${len} 0Q${len * 0.5} 4.4 1 0Z" fill="${i % 2 ? dark : light}"/><path d="M2 0H${len - 2}" stroke="#284a2c" stroke-width=".8" opacity=".6"/></g>`;
  }
  return s;
};

const SYMBOLS = {
  maple1: crown('#8f2f1f', '#c4472c', '#e27a3d'),
  maple2: crown('#a8481f', '#dd7230', '#f0a04a'),
  maple3: crown('#7a2320', '#a93429', '#cf5a38'),
  pine1: pine('#12301f', '#1d4a2e', '#2c633d'),
  pine2: pine('#0f2a22', '#18433a', '#28604c'),
  bamboo1: bamboo('#5c8a3a', '#86b24e'),
  bamboo2: bamboo('#4d7a3a', '#72a352'),
  fern1: fern('#2f6a36', '#3f8242'),
  fern2: fern('#285c3a', '#37774a'),
  bush1: crown('#16382a', '#1f4a34', '#2a5c3e'),
  bush2: crown('#1b3d24', '#28552f', '#356a39'),
};
// How often each plant turns up. Ferns are everywhere; pines and maples stand over them.
const MIX = [
  ['fern1', 16], ['fern2', 14], ['pine1', 12], ['pine2', 10], ['bamboo1', 10], ['bamboo2', 8],
  ['maple1', 6], ['maple2', 5], ['maple3', 5], ['bush1', 7], ['bush2', 7],
];
const MIX_TOTAL = MIX.reduce((sum, [, weight]) => sum + weight, 0);
const SIZES = { maple: [1.15, 1.75], pine: [1.1, 1.7], bamboo: [0.9, 1.35], fern: [0.7, 1.1], bush: [0.9, 1.4] };

// The forest for a space w by h pixels, in two parts: `still`, the whole
// picture as SVG markup, which is painted once (see Forest.jsx), and `glints`,
// the few moving lines of light on the creek, which are drawn over it.
export function forestMarkup(w, h) {
  const R = seeded(20261210);
  const small = Math.min(w, h);
  const width = Math.max(44, Math.min(88, small * 0.09)); // of the creek
  const swing = small * 0.06;

  // The creek's centre line, from beyond the bottom left corner to beyond the top right.
  const line = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const along = Math.sin(t * Math.PI * 3.2) * swing + Math.sin(t * Math.PI * 7.1 + 1) * swing * 0.3;
    // Push the bends out sideways from the diagonal.
    const len = Math.hypot(w, h);
    line.push({ x: -50 + t * (w + 100) + (along * h) / len, y: h + 50 - t * (h + 100) + (along * w) / len });
  }
  const creek = 'M' + line.map((p) => `${n(p.x)} ${n(p.y)}`).join('L');
  const fromCreek = (x, y) => {
    let best = Infinity;
    for (const p of line) best = Math.min(best, (p.x - x) ** 2 + (p.y - y) ** 2);
    return Math.sqrt(best);
  };

  // Plants on a jittered grid, so the ground is covered without clumps or gaps.
  const cell = 40;
  const plants = [];
  for (let gy = -1; gy * cell < h + cell; gy++) {
    for (let gx = -1; gx * cell < w + cell; gx++) {
      const x = (gx + 0.15 + R() * 0.7) * cell + (gy % 2 ? cell / 2 : 0);
      const y = (gy + 0.15 + R() * 0.7) * cell;
      let roll = R() * MIX_TOTAL;
      let name = MIX[0][0];
      for (const [id, weight] of MIX) {
        if (roll < weight) { name = id; break; }
        roll -= weight;
      }
      const d = fromCreek(x, y);
      // On the banks only ferns grow, small ones; nothing stands in the water.
      if (d < width / 2 + 34) name = R() < 0.5 ? 'fern1' : 'fern2';
      const [lo, hi] = SIZES[name.replace(/\d/, '')];
      let k = lo + R() * (hi - lo);
      if (d < width / 2 + 34) k *= 0.8;
      const turn = R() * 360;
      if (d < width / 2 + 10 * k) continue;
      plants.push({ x, y, name, k, turn, tall: /maple|pine/.test(name) });
    }
  }
  // Low plants first, then the trees that stand over them; within each, back to front.
  plants.sort((a, b) => a.tall - b.tall || a.y - b.y);

  // A few stones in the creek.
  let stones = '';
  for (let i = 4; i < line.length - 3; i += 5) {
    const p = line[i];
    const x = p.x + (R() - 0.5) * width * 0.6;
    const y = p.y + (R() - 0.5) * width * 0.6;
    const r = 4 + R() * 5;
    stones += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 1.3)}" ry="${n(r)}" fill="#8d897f" stroke="#4d6f78" stroke-width="1.5" transform="rotate(${n(R() * 180)} ${n(x)} ${n(y)})"/><ellipse cx="${n(x - 1)}" cy="${n(y - 1)}" rx="${n(r * 0.6)}" ry="${n(r * 0.4)}" fill="#b9b5aa"/>`;
  }

  const stroke = (col, wide, extra = '') => `<path d="${creek}" fill="none" stroke="${col}" stroke-width="${n(wide)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const still = `<defs>${Object.entries(SYMBOLS).map(([id, body]) => `<g id="f-${id}">${body}</g>`).join('')}
<radialGradient id="f-dusk" cx="50%" cy="50%" r="75%"><stop offset="35%" stop-color="#06150e" stop-opacity="0"/><stop offset="100%" stop-color="#06150e" stop-opacity=".62"/></radialGradient></defs>
<rect width="${w}" height="${h}" fill="#1a3324"/>
${stroke('#11241a', width + 22)}${stroke('#3d5a34', width + 10)}${stroke('#4f93a3', width)}${stroke('#6fb3c0', width * 0.62)}
${stones}
${plants.map((p) => `<use href="#f-${p.name}" transform="translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.turn)}) scale(${n(p.k)})"/>`).join('')}
<rect width="${w}" height="${h}" fill="#0b1f15" opacity=".16"/>
<rect width="${w}" height="${h}" fill="url(#f-dusk)"/>`;
  const glints = stroke('#c9ecf0', 2, `class="creek-flow" stroke-dasharray="14 46" opacity=".5" transform="translate(${n(width * 0.12)} ${n(width * 0.1)})"`)
    + stroke('#c9ecf0', 1.6, `class="creek-flow" stroke-dasharray="9 62" stroke-dashoffset="30" opacity=".4" transform="translate(${n(-width * 0.16)} ${n(-width * 0.12)})"`);
  return { still, glints };
}
