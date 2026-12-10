// The kinds of tile in the deck. To add one: a row here, a drawing in art.js
// and a few sayings in sayings.js.

// Three levels of luck. `copies` is how many cards of each kind of that rarity
// go into one deck. With 9 kinds at each level that makes a deck of 180:
// 40% common, 35% uncommon, 25% rare (see the table in the README).
export const RARITY = {
  common: { label: 'Common', copies: 8 },
  uncommon: { label: 'Uncommon', copies: 7 },
  rare: { label: 'Rare', copies: 5 },
};

// What the tile stands on.
export const GROUND = {
  sand: { fill: '#ebe1c6', edge: '#cbbd95', rake: '#d3c6a0' },
  gravel: { fill: '#dedad0', edge: '#b4afa1', rake: '#c4bfb2' },
  moss: { fill: '#a9c178', edge: '#789452', rake: '#94af66' },
};

// id, name, rarity, ground, and the sound it makes when placed or clicked (see audio/engine.js).
const T = (id, label, rarity, ground = 'sand', sound = null) => ({ id, label, rarity, ground, sound });
export const TILE_TYPES = [
  T('gravel', 'Raked gravel', 'common', 'gravel'),
  T('rings', 'Raked sand rings', 'common'),
  T('rock', 'Rock in sand', 'common'),
  T('two-rocks', 'Two rocks', 'common', 'gravel'),
  T('moss-rocks', 'Mossy rocks', 'common', 'moss'),
  T('pebbles', 'Smooth pebbles', 'common'),
  T('grass', 'Ornamental grass', 'common', 'gravel', 'wind'),
  T('dry-stream', 'Dry streambed', 'common'),
  T('bonsai', 'Bonsai tree', 'common', 'gravel', 'wind'),

  T('pine', 'Japanese black pine', 'uncommon', 'moss', 'wind'),
  T('maple', 'Japanese maple', 'uncommon', 'moss', 'wind'),
  T('bamboo', 'Bamboo grove', 'uncommon', 'moss', 'wind'),
  T('lantern', 'Stone lantern', 'uncommon', 'gravel'),
  T('basin', 'Tsukubai water basin', 'uncommon', 'moss', 'water'),
  T('lily-pond', 'Lily pond', 'uncommon', 'moss', 'water'),
  T('pine-pond', 'Pine by the pond', 'uncommon', 'moss', 'water'),
  T('stone-pagoda', 'Stone pagoda', 'uncommon', 'gravel'),
  T('bridge', 'Bridge over the creek', 'uncommon', 'moss', 'water'),

  T('buddha', 'Buddha statue', 'rare'),
  T('tea-house', 'Tea house', 'rare', 'moss'),
  T('pagoda', 'Old wooden pagoda', 'rare', 'moss'),
  T('shishi-odoshi', 'Shishi-odoshi', 'rare', 'moss', 'knock'),
  T('koi', 'Koi pond', 'rare', 'moss', 'water'),
  T('waterfall', 'Waterfall', 'rare', 'moss', 'water'),
  T('cherry', 'Cherry blossom', 'rare', 'moss', 'wind'),
  T('neko', 'Neko the cat', 'rare', 'gravel', 'mew'),
  T('shiba', 'Shiba Inu', 'rare', 'moss', 'woof'),
];

export const TYPE_BY_ID = Object.fromEntries(TILE_TYPES.map((t) => [t.id, t]));

// The tile every garden starts from.
export const START_TYPE = 'rock';
