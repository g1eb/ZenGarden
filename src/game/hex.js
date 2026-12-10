// Pointy-top hexagons on axial coordinates (q, r), the same layout WikiTown uses.

// Hex radius in map units; tile centres are laid out from this.
export const SIZE = 62;

// Points of a pointy-top hexagon of radius r centred on 0,0.
export const hexPoints = (r) =>
  [0, 1, 2, 3, 4, 5]
    .map((i) => {
      const a = (Math.PI / 180) * (30 + 60 * i);
      return (r * Math.cos(a)).toFixed(1) + ',' + (r * Math.sin(a)).toFixed(1);
    })
    .join(' ');

export const keyOf = (q, r) => q + ',' + r;

// Centre of a hex in map units.
export const centreOf = (q, r) => ({ x: SIZE * Math.sqrt(3) * (q + r / 2), y: SIZE * 1.5 * r });

export const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];

// The empty places next to at least one tile: where a new tile may go.
export function openSlots(tiles) {
  const taken = new Set(tiles.map((t) => keyOf(t.q, t.r)));
  const open = new Map();
  for (const t of tiles) {
    for (const [dq, dr] of DIRECTIONS) {
      const q = t.q + dq;
      const r = t.r + dr;
      const k = keyOf(q, r);
      if (!taken.has(k) && !open.has(k)) open.set(k, { q, r });
    }
  }
  return [...open.values()];
}

// Whether the tile at `key` may be picked up and moved: it has to be on the
// edge of the garden (at least one free side), there has to be another tile to
// set it down beside, and taking it away must not split the garden in two.
export function canLift(tiles, key) {
  if (tiles.length < 2) return false;
  const rest = new Set();
  let tile = null;
  for (const t of tiles) {
    if (keyOf(t.q, t.r) === key) tile = t;
    else rest.add(keyOf(t.q, t.r));
  }
  if (!tile) return false;
  if (DIRECTIONS.every(([dq, dr]) => rest.has(keyOf(tile.q + dq, tile.r + dr)))) return false; // landlocked
  // Walk from any remaining tile to all it connects to; every tile has to be reached.
  const start = rest.values().next().value;
  const seen = new Set([start]);
  const queue = [start];
  while (queue.length) {
    const [q, r] = queue.pop().split(',').map(Number);
    for (const [dq, dr] of DIRECTIONS) {
      const k = keyOf(q + dq, r + dr);
      if (rest.has(k) && !seen.has(k)) {
        seen.add(k);
        queue.push(k);
      }
    }
  }
  return seen.size === rest.size;
}

// The box round the centres of the given hexes.
export function boundsOf(hexes) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const h of hexes) {
    const p = centreOf(h.q, h.r);
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
    y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
  }
  if (x0 === Infinity) return { x0: 0, x1: 0, y0: 0, y1: 0 };
  return { x0, x1, y0, y1 };
}
