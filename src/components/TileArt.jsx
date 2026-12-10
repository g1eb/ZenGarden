import { memo } from 'react';
import { ART } from '../data/art.js';
import { GROUND, TYPE_BY_ID } from '../data/tiles.js';
import { hexPoints } from '../game/hex.js';

const GROUND_HEX = hexPoints(58);
const SHEEN_HEX = hexPoints(50);
export const CLIP_HEX = hexPoints(56);

// One tile, face up, centred on 0,0: its ground and its drawing. The few
// drawings that reach past the hexagon clip themselves (see data/art.js), using
// the clip path the map defines with HexClip.
const TileArt = memo(function TileArt({ type, look = 0 }) {
  const kind = TYPE_BY_ID[type];
  const ground = GROUND[kind.ground];
  return (
    <>
      <polygon points={GROUND_HEX} fill={ground.fill} stroke={ground.edge} strokeWidth={3} strokeLinejoin="round" />
      <polygon points={SHEEN_HEX} fill="#fff" opacity={0.12} />
      <g dangerouslySetInnerHTML={{ __html: ART[type](look, ground) }} />
    </>
  );
});

export default TileArt;

export const HexClip = () => <clipPath id="zg-hex"><polygon points={CLIP_HEX} /></clipPath>;
