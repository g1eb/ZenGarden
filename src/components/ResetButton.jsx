import { useEffect, useRef, useState } from 'react';

// Starting over cannot be undone, so the button asks first, in a small panel under itself.
export default function ResetButton({ onReset }) {
  const [asking, setAsking] = useState(false);
  const wrap = useRef(null);
  const keep = useRef(null);

  useEffect(() => {
    if (!asking) return undefined;
    keep.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') setAsking(false); };
    const onDown = (e) => { if (!wrap.current.contains(e.target)) setAsking(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [asking]);

  return (
    <span className="reset" ref={wrap}>
      <button className="btn-round" onClick={() => setAsking((on) => !on)} aria-expanded={asking} aria-label="Start the garden over" title="Start over">
        <svg viewBox="0 0 22 22" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4.500 11a6.500 6.500 0 1 0 2.200-4.900" />
          <path d="M4 3.800v3.800h3.800" />
        </svg>
      </button>
      {asking && (
        <div className="reset-ask" role="dialog" aria-label="Start over?">
          <strong>Start over?</strong>
          <p>Your garden goes back to a single tile and your Zen Points to zero.</p>
          <div className="reset-actions">
            <button className="btn-pill" ref={keep} onClick={() => setAsking(false)}>Keep my garden</button>
            <button className="btn-pill danger" onClick={() => { setAsking(false); onReset(); }}>Start over</button>
          </div>
        </div>
      )}
    </span>
  );
}
