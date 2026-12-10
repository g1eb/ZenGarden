// Tuning values. The zoom numbers are the ones WikiTown uses.

// Zoom limits. Zooming out is relative to the view that fits the whole garden;
// zooming in is an absolute scale.
export const ZOOM_OUT_LIMIT = 0.75;
export const ZOOM_IN_LIMIT = 2.4;
// How much one press of a zoom button or key zooms.
export const ZOOM_STEP = 1.35;

// Below this zoom the tiles are too small for their motion to be seen, so it is
// paused: a big garden seen whole costs nothing to keep on screen.
export const FAR_ZOOM = 0.5;

// How long a tile rests after giving a Zen Point for being clicked, in ms.
// Clicking it sooner still shows its saying, without the point.
export const TILE_REST = 30000;
// How long a saying stays up before it fades, in ms.
export const SAYING_TIME = 4200;
// Wind chimes ring each time the score passes a multiple of this.
export const CHIME_EVERY = 10;
// How long a freshly drawn card is held up in the middle before it moves to the hand, in ms.
export const REVEAL_TIME = 1700;

// localStorage keys.
export const GARDEN_KEY = 'zen-garden';
export const POINTS_KEY = 'zen-garden-points';
export const MUTE_KEY = 'zen-garden-muted';
