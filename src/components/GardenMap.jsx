import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { centreOf, hexPoints, keyOf } from '../game/hex.js';
import { MapController } from '../map/MapController.js';
import TileArt, { HexClip } from './TileArt.jsx';
import './tiles.css';
import './map.css';

const BORDER_HEX = hexPoints(70);
const SLOT_HEX = hexPoints(54);
const DUST_HEX = hexPoints(60);
const at = (h) => {
  const p = centreOf(h.q, h.r);
  return `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`;
};

// A tile in the garden. One that is set down while the visitor watches drops
// into place; the tiles of a saved garden pop in from the middle outwards.
const Tile = memo(function Tile({ tile, fresh, gust }) {
  // How this tile arrives is decided once, when it first appears.
  const [entry] = useState(() => (fresh ? 'drop' : 'pop'));
  const p = centreOf(tile.q, tile.r);
  const delay = entry === 'pop' ? Math.min(1.6, 0.1 + Math.hypot(p.x, p.y) / 700) : 0;
  return (
    <g data-tile={keyOf(tile.q, tile.r)} transform={at(tile)} className={gust ? 'gust' : undefined}>
      {entry === 'drop' && <polygon className="tile-dust" points={DUST_HEX} />}
      <g className={`tile-body tile-${entry}`} style={{ animationDelay: `${delay}s` }}>
        <TileArt type={tile.type} look={tile.look} />
      </g>
    </g>
  );
});

// The garden itself. React draws the tiles and the open slots; the
// MapController moves the camera and reports taps. controllerRef receives the
// controller so the zoom buttons can reach it.
// `selected` is the key of a tile that was just clicked and may be moved: it gets a Move button.
export default function GardenMap({ tiles, slots, hand, bounds, placed, gust, selected, controllerRef, onTap }) {
  const svgRef = useRef(null);
  const boundsRef = useRef(bounds);
  boundsRef.current = bounds;
  const tapRef = useRef(onTap);
  tapRef.current = onTap;

  useEffect(() => {
    const controller = new MapController(svgRef.current, { bounds: boundsRef.current, onTap: (tap) => tapRef.current(tap) });
    controllerRef.current = controller;
    return () => {
      controller.destroy();
      controllerRef.current = null;
    };
  }, [controllerRef]);

  useEffect(() => {
    controllerRef.current?.setBounds(bounds);
  }, [controllerRef, bounds]);

  // The open slot under the mouse, where a preview of the tile in hand is shown.
  const [hover, setHover] = useState(null);
  const hoverSlot = hand && hover && slots.find((s) => keyOf(s.q, s.r) === hover);
  const overSlot = (e) => {
    if (e.pointerType === 'touch') return; // a finger has no hover
    setHover(e.target.closest('[data-slot]')?.getAttribute('data-slot') || null);
  };

  const selectedTile = !hand && selected && tiles.find((t) => keyOf(t.q, t.r) === selected);

  const border = useMemo(() => tiles.map((t) => ({ key: keyOf(t.q, t.r), transform: at(t) })), [tiles]);

  return (
    <svg
      ref={svgRef}
      className="garden-map"
      width="100%"
      height="100%"
      role="application"
      aria-label="Your zen garden. Drag to move around, scroll or pinch to zoom, plus and minus to zoom, zero to see the whole garden."
    >
      <defs><HexClip /></defs>
      <g data-world="">
        {/* Shaded earth and a mossy bank around the garden, where WikiTown has shallows and beach. */}
        <g opacity={0.5}>
          {border.map((b) => <polygon key={b.key} points={BORDER_HEX} transform={b.transform} fill="#0f2117" stroke="#0f2117" strokeWidth={30} strokeLinejoin="round" />)}
        </g>
        <g>
          {border.map((b) => <polygon key={b.key} points={BORDER_HEX} transform={b.transform} fill="#4c6a39" stroke="#4c6a39" strokeWidth={10} strokeLinejoin="round" />)}
        </g>
        <g>
          {border.map((b) => <polygon key={b.key} points={BORDER_HEX} transform={b.transform} fill="#6a8a4b" />)}
        </g>
        {/* Where the tile in hand may go. The one under the mouse shows the tile lying there. */}
        {hand && (
          <g data-slots="" onPointerOver={overSlot} onPointerLeave={() => setHover(null)}>
            {slots.map((s) => (
              <g key={keyOf(s.q, s.r)} data-slot={keyOf(s.q, s.r)} data-moved={hand.moved ? '' : undefined} transform={at(s)} className={keyOf(s.q, s.r) === hover ? 'slot over' : 'slot'}>
                <polygon className="slot-hex" points={SLOT_HEX} />
              </g>
            ))}
            {hoverSlot && (
              <g transform={at(hoverSlot)} pointerEvents="none">
                <g className="slot-ghost"><TileArt type={hand.type} look={hand.look} /></g>
              </g>
            )}
          </g>
        )}
        <g data-tiles="">
          {tiles.map((t) => {
            const key = keyOf(t.q, t.r);
            return <Tile key={key} tile={t} fresh={key === placed} gust={key === gust} />;
          })}
        </g>
        {/* Over the tile just clicked, if that tile is free to go: a Move button and, beside it, a round one that removes the tile. */}
        {selectedTile && (
          <g transform={`${at(selectedTile)} translate(-21 -66)`} className="tile-actions">
            <g data-move={selected} className="move-chip" role="button" aria-label="Move this tile">
              <g className="chip-body">
                <rect x={-47} y={-17} width={94} height={34} rx={17} />
                <path d="M-31 0h14M-24 -7v14M-34 0l3 -3v6zM-14 0l-3 -3v6zM-24 -10l-3 3h6zM-24 10l-3 -3h6z" />
                <text x={12} y={5.5} textAnchor="middle">Move</text>
              </g>
            </g>
            <g data-remove={selected} transform="translate(72 0)" className="remove-chip" role="button" aria-label="Remove this tile">
              <g className="chip-body">
                <circle r={17} />
                <path d="M-5.500 -5.500L5.500 5.500M5.500 -5.500L-5.500 5.500" />
              </g>
            </g>
          </g>
        )}
      </g>
    </svg>
  );
}
