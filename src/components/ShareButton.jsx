import { useEffect, useRef, useState } from 'react';

const linkToGarden = () => `${window.location.origin}${window.location.pathname}`;

// Phones and tablets have a share sheet worth using; elsewhere copying is quicker.
const canShare = () => typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches;

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or a page not served over HTTPS.
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(field);
    field.select();
    let done = false;
    try { done = document.execCommand('copy'); } catch { done = false; }
    field.remove();
    return done;
  }
}

// Copies the link to Zen Garden, or opens the share sheet on a phone, where the
// message also says how far the visitor's own garden has come. `getStats`
// returns { tiles, points } at the moment of sharing.
export default function ShareButton({ getStats }) {
  const [note, setNote] = useState('');
  const timer = useRef(null);
  const sharing = canShare();
  const label = sharing ? 'Share Zen Garden' : 'Copy the link to Zen Garden';

  useEffect(() => () => clearTimeout(timer.current), []);

  const say = (text) => {
    setNote(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNote(''), 2200);
  };

  const onClick = async () => {
    const url = linkToGarden();
    if (sharing) {
      const { tiles, points } = getStats();
      const text = `My zen garden has ${tiles} ${tiles === 1 ? 'tile' : 'tiles'} and ${points.toLocaleString('en-US')} Zen Points. Come and grow your own.`;
      try {
        await navigator.share({ title: 'Zen Garden', text, url });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return; // the visitor closed the sheet
      }
    }
    say((await copy(url)) ? 'Link copied' : 'Could not copy the link');
  };

  return (
    <span className="share">
      <button className="btn-round" onClick={onClick} aria-label={label} title={label}>
        {note === 'Link copied' ? <CheckIcon /> : <LinkIcon />}
      </button>
      {/* Read out by screen readers when it changes. */}
      <span className={note ? 'share-note on' : 'share-note'} role="status">{note}</span>
    </span>
  );
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.300 11.700a3.600 3.600 0 0 0 5.100 0l2.700-2.700a3.600 3.600 0 0 0-5.100-5.100l-1 1" />
      <path d="M11.700 8.300a3.600 3.600 0 0 0-5.100 0L3.900 11a3.600 3.600 0 0 0 5.100 5.100l1-1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.500 10.500l3.600 3.600 7.400-8" />
    </svg>
  );
}
