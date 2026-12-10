const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

// Animation duration that collapses to zero when the visitor prefers reduced motion.
export const D = (seconds) => (reduced.matches ? 0 : seconds);

export const motionOn = () => !reduced.matches;
