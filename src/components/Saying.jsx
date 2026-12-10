import { SAYING_TIME } from '../config.js';
import './saying.css';

// The saying of the tile just placed or clicked: it fades in at the top, stays
// a few seconds and fades out. `saying.n` changes with every showing, so the
// same words shown twice in a row still fade in afresh.
export default function Saying({ saying }) {
  return (
    <div className="saying-wrap" aria-live="polite">
      {saying && (
        <p key={saying.n} className="saying" style={{ animationDuration: `${SAYING_TIME}ms` }}>
          {saying.text}
        </p>
      )}
    </div>
  );
}
