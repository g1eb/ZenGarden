// The kinds of tile in the deck. To add one: a row here, a drawing in art.js
// and a few sayings in sayings.js.

// How many cards of each kind go into one deck. Every kind has the same
// number, so every kind is equally likely to be drawn. With more than one copy
// the same tile can turn up twice before the deck is reshuffled.
export const COPIES = 2;

// What the tile stands on.
export const GROUND = {
  sand: { fill: '#ebe1c6', edge: '#cbbd95', rake: '#d3c6a0' },
  gravel: { fill: '#dedad0', edge: '#b4afa1', rake: '#c4bfb2' },
  moss: { fill: '#a9c178', edge: '#789452', rake: '#94af66' },
};

// id, name, ground, and the sound it makes when placed or clicked (see audio/engine.js).
const T = (id, label, ground = 'sand', sound = null) => ({ id, label, ground, sound });
export const TILE_TYPES = [
  T('gravel', 'Raked gravel', 'gravel'),
  T('rings', 'Raked sand rings'),
  T('rock', 'Rock in sand'),
  T('two-rocks', 'Two rocks', 'gravel'),
  T('moss-rocks', 'Mossy rocks', 'moss'),
  T('pebbles', 'Smooth pebbles'),
  T('grass', 'Ornamental grass', 'gravel', 'wind'),
  T('dry-stream', 'Dry streambed'),
  T('bonsai', 'Bonsai tree', 'gravel', 'wind'),

  T('pine', 'Japanese black pine', 'moss', 'wind'),
  T('maple', 'Japanese maple', 'moss', 'wind'),
  T('bamboo', 'Bamboo grove', 'moss', 'wind'),
  T('lantern', 'Stone lantern', 'gravel'),
  T('basin', 'Tsukubai water basin', 'moss', 'water'),
  T('lily-pond', 'Lily pond', 'moss', 'water'),
  T('pine-pond', 'Pine by the pond', 'moss', 'water'),
  T('stone-pagoda', 'Stone pagoda', 'gravel'),
  T('bridge', 'Bridge over the creek', 'moss', 'water'),

  T('buddha', 'Buddha statue'),
  T('tea-house', 'Tea house', 'moss'),
  T('pagoda', 'Old wooden pagoda', 'moss'),
  T('shishi-odoshi', 'Shishi-odoshi', 'moss', 'knock'),
  T('koi', 'Koi pond', 'moss', 'water'),
  T('waterfall', 'Waterfall', 'moss', 'water'),
  T('cherry', 'Cherry blossom', 'moss', 'wind'),
  T('azalea', 'Azaleas in bloom', 'moss', 'wind'),
  T('camellia', 'Camellia', 'moss', 'wind'),
  T('peony', 'Peonies', 'moss', 'wind'),
  T('lotus', 'Lotus pond', 'moss', 'water'),
  T('neko', 'Neko the cat', 'gravel', 'mew'),
  T('shiba', 'Shiba Inu', 'moss', 'woof'),
];

export const TYPE_BY_ID = Object.fromEntries(TILE_TYPES.map((t) => [t.id, t]));

// The tile every garden starts from.
export const START_TYPE = 'rock';
