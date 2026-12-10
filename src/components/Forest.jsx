import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { forestMarkup } from './forest.js';
import './forest.css';

// The forest wallpaper. It is close to a thousand plants, far too many to
// redraw while anything moves, so it is painted once onto a canvas and kept as
// a flat picture. Only the glints of light on the creek are live, in a small
// drawing of their own laid over the picture. Both are redone when the space
// they fill changes size.
export default memo(function Forest() {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const [size, setSize] = useState(null);

  useEffect(() => {
    let timer = null;
    const measure = () => {
      const box = wrap.current.getBoundingClientRect();
      setSize({ w: Math.ceil(box.width), h: Math.ceil(box.height) });
    };
    measure();
    // Wait for a resize to finish before drawing a thousand plants again.
    const watcher = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(measure, 150);
    });
    watcher.observe(wrap.current);
    return () => {
      clearTimeout(timer);
      watcher.disconnect();
    };
  }, []);

  const forest = useMemo(() => (size && size.w > 0 && size.h > 0 ? forestMarkup(size.w, size.h) : null), [size]);

  // Paint the still part: hand the SVG to the browser as an image, then copy it to the canvas.
  useEffect(() => {
    if (!forest) return undefined;
    const { w, h } = size;
    const sharp = Math.min(2, window.devicePixelRatio || 1);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${forest.still}</svg>`;
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const picture = new Image();
    let current = true;
    picture.onload = () => {
      if (current) {
        const c = canvas.current;
        c.width = Math.round(w * sharp);
        c.height = Math.round(h * sharp);
        c.getContext('2d').drawImage(picture, 0, 0, c.width, c.height);
      }
      URL.revokeObjectURL(url);
    };
    picture.onerror = () => URL.revokeObjectURL(url);
    picture.src = url;
    return () => { current = false; };
  }, [forest, size]);

  return (
    <div className="forest" ref={wrap} aria-hidden="true">
      <canvas ref={canvas} />
      {forest && <svg viewBox={`0 0 ${size.w} ${size.h}`} dangerouslySetInnerHTML={{ __html: forest.glints }} />}
    </div>
  );
});
