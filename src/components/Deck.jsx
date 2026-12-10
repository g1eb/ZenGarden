import { hexPoints } from '../game/hex.js';
import './deck.css';

const HEX = hexPoints(40);

// The pile of tiles, face down, in the top right corner. It never runs out.
// While a tile is in hand the pile waits: that tile has to be placed first.
export default function Deck({ waiting, onDraw }) {
  return (
    <button
      className={waiting ? 'deck waiting' : 'deck'}
      onClick={onDraw}
      aria-label={waiting ? 'Deck of tiles. Place the tile in your hand first.' : 'Draw a tile from the deck'}
      title={waiting ? 'Place your tile first' : 'Draw a tile'}
    >
      <span className="deck-label">{waiting ? 'Place your tile' : 'Draw a tile'}</span>
      <svg viewBox="-48 -46 96 110" width="96" height="110" aria-hidden="true">
        <ellipse cx={0} cy={50} rx={36} ry={9} fill="#06150e" opacity={0.45} />
        {/* The tiles underneath, each a little lower than the one above. */}
        {[16, 12, 8, 4].map((y) => (
          <polygon key={y} points={HEX} transform={`translate(0 ${y})`} fill="#e3d9bd" stroke="#4a4038" strokeWidth={2} strokeLinejoin="round" />
        ))}
        {/* The back of the top tile. */}
        <g className="deck-top">
          <polygon points={HEX} fill="#2f5d44" stroke="#4a4038" strokeWidth={2} strokeLinejoin="round" />
          <polygon points={hexPoints(32)} fill="none" stroke="#f4eedd" strokeWidth={1.6} strokeLinejoin="round" opacity={0.8} />
          <path d="M-18 -8q4.500-3 9 0t9 0 9 0 9 0M-18 0q4.500-3 9 0t9 0 9 0 9 0M-18 8q4.500-3 9 0t9 0 9 0 9 0" fill="none" stroke="#f4eedd" strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
        </g>
      </svg>
    </button>
  );
}
