import { ZOOM_STEP } from '../config.js';

// On-screen zoom buttons for visitors without a wheel, trackpad or touch screen.
export default function ZoomControls({ controllerRef }) {
  return (
    <div className="zoom" role="group" aria-label="Garden zoom">
      <button onClick={() => controllerRef.current?.zoomBy(ZOOM_STEP)} aria-label="Zoom in">+</button>
      <button onClick={() => controllerRef.current?.zoomBy(1 / ZOOM_STEP)} aria-label="Zoom out">−</button>
      <button onClick={() => controllerRef.current?.resetView()} aria-label="Show the whole garden" title="Show the whole garden">
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <path d="M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
