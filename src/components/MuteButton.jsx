// The round button that silences everything: the music and every sound of the game.
export default function MuteButton({ muted, onToggle }) {
  const label = muted ? 'Turn sound on' : 'Mute music and sounds';
  return (
    <button className="btn-round" onClick={onToggle} aria-pressed={muted} aria-label={label} title={label}>
      <svg viewBox="0 0 22 22" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.500 8.500h3l4.500-3.800v12.600l-4.500-3.800h-3z" fill="currentColor" />
        {muted
          ? <path d="M14.500 8.500l5 5M19.500 8.500l-5 5" />
          : <path d="M14.300 8.200a4 4 0 0 1 0 5.600M16.800 5.600a7.600 7.600 0 0 1 0 10.800" />}
      </svg>
    </button>
  );
}
