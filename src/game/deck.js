import { RARITY, TILE_TYPES } from '../data/tiles.js';

// A whole number from 0 to n - 1, every one equally likely. Uses the browser's
// cryptographic random source and throws away the few values that would make
// some outcomes slightly likelier than others.
export function randomBelow(n) {
  const box = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / n) * n;
  do crypto.getRandomValues(box); while (box[0] >= limit);
  return box[0] % n;
}

// Fisher-Yates: every order of the cards is equally likely.
export function shuffle(cards) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

// One full deck, unshuffled: each kind of tile as many times as its rarity says.
export function freshDeck() {
  return TILE_TYPES.flatMap((t) => Array(RARITY[t.rarity].copies).fill(t.id));
}

// A deck that never runs out: when the last card is drawn, a new deck is shuffled.
export function createDeck() {
  let cards = [];
  return {
    draw() {
      if (cards.length === 0) cards = shuffle(freshDeck());
      return cards.pop();
    },
  };
}
