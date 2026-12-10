import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { forestMarkup } from './forest.js';
import './forest.css';

// The forest wallpaper, redrawn to fit whenever the space it fills changes size.
export default memo(function Forest() {
  const ref = useRef(null);
  const [size, setSize] = useState(null);

  useEffect(() => {
    let timer = null;
    const measure = () => {
      const box = ref.current.getBoundingClientRect();
      setSize({ w: Math.ceil(box.width), h: Math.ceil(box.height) });
    };
    measure();
    // Wait for a resize to finish before drawing a thousand plants again.
    const watcher = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(measure, 150);
    });
    watcher.observe(ref.current);
    return () => {
      clearTimeout(timer);
      watcher.disconnect();
    };
  }, []);

  const markup = useMemo(() => (size && size.w > 0 && size.h > 0 ? forestMarkup(size.w, size.h) : ''), [size]);

  return (
    <svg
      ref={ref}
      className="forest"
      aria-hidden="true"
      viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}
      preserveAspectRatio="xMidYMid slice"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
});
