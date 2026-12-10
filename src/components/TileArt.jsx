import { memo } from 'react';
import { ART } from '../data/art.js';
import { GROUND, TYPE_BY_ID } from '../data/tiles.js';
import { hexPoints } from '../game/hex.js';

const GROUND_HEX = hexPoints(58);
const SHEEN_HEX = hexPoints(50);
export const CLIP_HEX = hexPoints(56);

// One tile, face up, centred on 0,0: its ground and its drawing. The drawing is
// clipped to the hexagon by the clip path with the given id, which the
// surrounding <svg> must define (see HexClip).
const TileArt = memo(function TileArt({ type, look = 0, clip }) {
  const kind = TYPE_BY_ID[type];
  const ground = GROUND[kind.ground];
  return (
    <>
      <polygon points={GROUND_HEX} fill={ground.fill} stroke={ground.edge} strokeWidth={3} strokeLinejoin="round" />
      <polygon points={SHEEN_HEX} fill="#fff" opacity={0.12} />
      <g clipPath={`url(#${clip})`} dangerouslySetInnerHTML={{ __html: ART[type](look, ground) }} />
    </>
  );
});

export default TileArt;

export const HexClip = ({ id }) => <clipPath id={id}><polygon points={CLIP_HEX} /></clipPath>;
