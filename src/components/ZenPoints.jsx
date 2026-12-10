import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createClicker } from 'clicker-js';
import { CHIME_EVERY, POINTS_KEY } from '../config.js';
import './points.css';

// The score: one Zen Point (ZP) for every new tile set down in the garden, and one
// for clicking a placed tile to read its saying, as long as that tile has
// rested since it last gave a point.
// clicker-js does the counting and keeps the total in this browser's
// localStorage. It counts clicks that land on a target, so the targets are
// chosen to be exactly the clicks that score:
const TARGETS = {
  // An open slot only exists while a tile is in hand, and a click on one always
  // places it. Slots for a tile that was picked up to be moved are marked and do
  // not score: only a tile drawn from the deck earns a point when it is set down.
  place: '[data-slot]:not([data-moved])',
  // A placed tile, unless it is resting (see App.jsx).
  read: '[data-tile]:not([data-resting])',
};

// clickerRef receives the clicker so that Reset can zero it. onMilestone is
// called each time the score reaches a multiple of ten.
export default function ZenPoints({ clickerRef, onMilestone }) {
  const [points, setPoints] = useState(0);
  const score = useRef(null);
  const plus = useRef(null);
  const party = useRef(null);
  const milestone = useRef(onMilestone);
  milestone.current = onMilestone;

  useEffect(() => {
    const clicker = createClicker({ targets: TARGETS, storageKey: POINTS_KEY });
    clickerRef.current = clicker;
    setPoints(clicker.hits);

    // Jump up, bounce back down, throb for a couple of seconds, then settle: the same celebration as WikiTown's.
    const celebrate = ({ counts }) => {
      if (counts.hits > 0 && counts.hits % CHIME_EVERY === 0) milestone.current?.(counts.hits);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      party.current?.kill();
      party.current = gsap.timeline()
        .fromTo(score.current, { scale: 1, y: 0 }, { scale: 1.5, y: -5, duration: 0.16, ease: 'power2.out' })
        .to(score.current, { scale: 1.12, y: 0, duration: 0.55, ease: 'bounce.out' })
        .to(score.current, { scale: 1.3, duration: 0.28, ease: 'sine.inOut', yoyo: true, repeat: 5 })
        .to(score.current, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' })
        .fromTo(plus.current, { opacity: 1, x: 0, y: 0, scale: 0.6 }, { opacity: 0, x: 10, y: 30, scale: 1.3, duration: 1, ease: 'power1.out' }, 0);
    };

    const offChange = clicker.on('change', (counts) => setPoints(counts.hits));
    const offHit = clicker.on('hit', celebrate);
    return () => {
      offChange();
      offHit();
      clicker.destroy();
      clickerRef.current = null;
      party.current?.kill();
    };
  }, [clickerRef]);

  const shown = points.toLocaleString('en-US');
  return (
    <div className="zp" title="Zen Points: place tiles and read their sayings to score">
      <span className="zp-score" ref={score} aria-hidden="true">
        <span className="zp-num">{shown}</span>
        <span className="zp-unit">ZP</span>
      </span>
      <span className="zp-plus" ref={plus} aria-hidden="true">+1</span>
      <span className="sr-only">{shown} Zen Points</span>
    </div>
  );
}
