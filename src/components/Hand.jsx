import { TYPE_BY_ID } from '../data/tiles.js';
import TileArt from './TileArt.jsx';

// The tile just drawn. It is held up in the middle of the screen for a moment
// (`revealing`), then moves down out of the way and waits there until it is
// placed. Clicks pass straight through it to the garden underneath, so a slot
// behind the card can be used at any time. Escape, or a click on the forest,
// lets go of it: a drawn tile is discarded, a moved one goes back (see App.jsx).
export default function Hand({ card, revealing, nudge, old }) {
  const kind = TYPE_BY_ID[card.type];
  const cls = ['hand', revealing ? '' : 'held', nudge ? 'nudge' : '', old ? 'old' : ''].filter(Boolean).join(' ');
  return (
    <div className={cls} role="status">
      <div className="hand-card">
        <svg viewBox="-62 -62 124 124" width="168" height="168" aria-hidden="true">
          <TileArt type={card.type} look={card.look} />
        </svg>
        <div className="hand-name">{kind.label}</div>
        <div className="hand-tip">Place it on a glowing spot</div>
        <div className="hand-esc"><kbd>Esc</kbd> {card.moved ? 'puts it back' : 'discards it'}</div>
      </div>
    </div>
  );
}
