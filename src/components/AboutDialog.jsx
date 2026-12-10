import { useEffect, useRef } from 'react';
import './about.css';

export default function AboutDialog({ onClose }) {
  const back = useRef(null);
  useEffect(() => { back.current?.focus(); }, []);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label="About Zen Garden" onClick={(e) => e.stopPropagation()}>
        <h2>About Zen Garden</h2>
        <p className="tagline">Take a break and relax, one tile at a time.</p>
        <p>
          Zen Garden is a small, quiet game with no way to lose. Draw a tile from the deck, set it down beside your
          garden, and read the few kind words that come with it. It might be raked sand, a mossy rock, a tea house,
          a koi pond or a cherry tree in bloom: you never know which is next.
        </p>
        <p>
          Every tile you place earns a Zen Point, and so does stopping to read one again. There is no clock and no
          goal, and nothing is final: a tile on the edge of the garden can be picked up and moved. Stay for one tile or
          for a hundred.
        </p>
        <p className="fine">
          Your garden is saved in this browser, so it will be here when you come back. The music and every sound are
          made on your device as you play. Zen Garden uses no cookies, accounts or analytics.
        </p>
        <button className="btn-primary" ref={back} onClick={onClose}>Back to the garden</button>
      </div>
    </div>
  );
}
