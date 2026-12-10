import { GARDEN_KEY } from '../config.js';
import { SAYINGS } from '../data/sayings.js';
import { START_TYPE, TYPE_BY_ID } from '../data/tiles.js';
import { keyOf } from './hex.js';
import { randomBelow } from './deck.js';

const VERSION = 1;

// A card as it comes off the deck: its kind, which of that kind's sayings it
// carries, and one of three ways of drawing it (raked lines run in different directions).
export const makeCard = (type) => ({ type, say: randomBelow(SAYINGS[type].length), look: randomBelow(3) });

// A new garden: one tile of raked sand with a rock, and nothing in hand.
export const freshGarden = () => ({ tiles: [{ q: 0, r: 0, type: START_TYPE, say: 0, look: 0 }], hand: null });

const whole = (n) => Number.isInteger(n);
const validCard = (c) => c && TYPE_BY_ID[c.type] && whole(c.say) && c.say >= 0 && whole(c.look);

// The saved garden, or a new one if nothing usable is stored.
export function loadGarden() {
  try {
    const data = JSON.parse(localStorage.getItem(GARDEN_KEY));
    if (!data || data.v !== VERSION || !Array.isArray(data.tiles)) return freshGarden();
    const seen = new Set();
    const tiles = [];
    for (const t of data.tiles) {
      if (!validCard(t) || !whole(t.q) || !whole(t.r) || seen.has(keyOf(t.q, t.r))) continue;
      seen.add(keyOf(t.q, t.r));
      tiles.push({ q: t.q, r: t.r, type: t.type, say: t.say, look: t.look });
    }
    if (tiles.length === 0) return freshGarden();
    let hand = null;
    if (validCard(data.hand)) {
      hand = { type: data.hand.type, say: data.hand.say, look: data.hand.look };
      // `moved` marks a tile that was picked up from the garden, not drawn from
      // the deck, and `from` is the spot it came from, in case it is put back.
      if (data.hand.moved) {
        hand.moved = true;
        const from = data.hand.from;
        if (from && whole(from.q) && whole(from.r) && !seen.has(keyOf(from.q, from.r))) hand.from = { q: from.q, r: from.r };
      }
    }
    return { tiles, hand };
  } catch {
    return freshGarden(); // storage blocked or the saved copy is damaged
  }
}

export function saveGarden(garden) {
  try {
    localStorage.setItem(GARDEN_KEY, JSON.stringify({ v: VERSION, ...garden }));
  } catch {
    // quota exceeded or storage blocked: the garden lives on for this visit only
  }
}
