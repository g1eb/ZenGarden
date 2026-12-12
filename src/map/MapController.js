import gsap from 'gsap';
import { FAR_ZOOM, ZOOM_IN_LIMIT, ZOOM_OUT_LIMIT, ZOOM_STEP } from '../config.js';
import { SIZE } from '../game/hex.js';
import { D } from './motion.js';

// Drives the garden's camera directly on the SVG: dragging, wheel and pinch
// zoom, zoom keys. This is WikiTown's MapController with the town-specific
// parts (selection, labels, keyboard walking) taken out; the camera maths,
// limits and gestures are the same. It works outside React so that panning
// never triggers a re-render. The one thing it reports is a tap: a press and
// release without a drag, on a tile, on an open slot, on a tile's Move or Remove button,
// or on none of them. It also says where on the screen the tap landed.
export class MapController {
  constructor(svg, { bounds, onTap }) {
    this.svg = svg;
    this.onTap = onTap;
    this.bounds = bounds;

    // Camera: the map point at the centre of the view, and the zoom.
    this.view = { fx: 0, fy: 0, s: 1 };
    this.size = { w: 800, h: 600 };
    this.base = 1;
    this.drag = null;
    this.touches = new Map(); // active touch points, for pinch zoom
    this.pinch = null;

    this.world = svg.querySelector('[data-world]');

    this.listen(true);
    this.measure();
    Object.assign(this.view, this.home());
    this.apply();
  }

  destroy() {
    this.listen(false);
    gsap.killTweensOf(this.view);
  }

  listen(on) {
    const f = on ? 'addEventListener' : 'removeEventListener';
    const s = this.svg;
    s[f]('pointerdown', this.down);
    s[f]('pointermove', this.move);
    s[f]('pointerup', this.up);
    s[f]('pointercancel', this.up);
    s[f]('click', this.click);
    s[f]('wheel', this.wheel, { passive: false });
    window[f]('resize', this.refit);
    window[f]('keydown', this.pageKey);
  }

  // ---- Camera

  // The garden grew or was reset. The camera stays where it is; only the
  // limits on panning and zooming out move with the garden.
  setBounds(bounds) {
    this.bounds = bounds;
    this.measure();
  }

  measure() {
    const b = this.svg.getBoundingClientRect();
    this.size = { w: b.width, h: b.height };
    // The zoom at which the whole garden fits, with a little forest around it.
    const B = this.bounds;
    const width = B.x1 - B.x0 + Math.sqrt(3) * SIZE + 40;
    const height = B.y1 - B.y0 + 2 * SIZE + 40;
    this.base = Math.max(0.12, Math.min(1.2, b.width / width, b.height / height));
  }

  home() {
    const B = this.bounds;
    return { fx: (B.x0 + B.x1) / 2, fy: (B.y0 + B.y1) / 2, s: this.base };
  }

  apply() {
    const v = this.view;
    const z = this.size;
    this.world.setAttribute('transform', `translate(${z.w / 2} ${z.h / 2}) scale(${v.s}) translate(${-v.fx} ${-v.fy})`);
    // Seen from far off, the tiles stop moving (see map.css).
    const far = v.s < FAR_ZOOM;
    if (far !== this.far) {
      this.far = far;
      this.svg.toggleAttribute('data-far', far);
    }
  }

  go(to, duration = 0.75) {
    gsap.to(this.view, { ...to, duration: D(duration), ease: 'power3.inOut', overwrite: true, onUpdate: () => this.apply() });
  }

  refit = () => {
    this.measure();
    gsap.killTweensOf(this.view);
    Object.assign(this.view, this.home());
    this.apply();
  };

  // ---- Zoom

  clampCentre(fx, fy) {
    const B = this.bounds;
    return {
      fx: Math.max(B.x0 - 80, Math.min(B.x1 + 80, fx)),
      fy: Math.max(B.y0 - 80, Math.min(B.y1 + 80, fy)),
    };
  }

  clampZoom(s) {
    return Math.max(this.base * ZOOM_OUT_LIMIT, Math.min(ZOOM_IN_LIMIT, s));
  }

  // Screen position of the view's centre, and the map point under screen point (px, py).
  centre() {
    return { x: this.size.w / 2, y: this.size.h / 2 };
  }

  mapPointAt(px, py) {
    const c = this.centre();
    return { x: this.view.fx + (px - c.x) / this.view.s, y: this.view.fy + (py - c.y) / this.view.s };
  }

  // Camera that shows map point m at screen point (px, py) at zoom s.
  viewWith(s, m, px, py) {
    const c = this.centre();
    return { s, ...this.clampCentre(m.x - (px - c.x) / s, m.y - (py - c.y) / s) };
  }

  // Zoom in (factor > 1) or out around the centre of the view, animated.
  zoomBy(factor) {
    const c = this.centre();
    this.go(this.viewWith(this.clampZoom(this.view.s * factor), this.mapPointAt(c.x, c.y), c.x, c.y), 0.3);
  }

  // Back to the whole garden.
  resetView() {
    this.go(this.home());
  }

  // Mouse wheel and trackpad: zoom around the pointer.
  wheel = (e) => {
    e.preventDefault();
    const r = this.svg.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const lines = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? r.height : 1;
    // Trackpad pinches arrive as small ctrl+wheel deltas and need more gain.
    const gain = e.ctrlKey ? 0.01 : 0.0015;
    const s = this.clampZoom(this.view.s * Math.exp(-e.deltaY * lines * gain));
    gsap.killTweensOf(this.view);
    Object.assign(this.view, this.viewWith(s, this.mapPointAt(px, py), px, py));
    this.apply();
  };

  // Two fingers: the map point under their midpoint stays under it while the
  // distance between them sets the zoom, so one gesture pans and zooms.
  startPinch() {
    const [a, b] = [...this.touches.values()];
    const r = this.svg.getBoundingClientRect();
    gsap.killTweensOf(this.view);
    this.drag = null;
    this.svg.removeAttribute('data-dragging');
    this.pinch = {
      distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      s: this.view.s,
      anchor: this.mapPointAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top),
    };
  }

  movePinch() {
    const [a, b] = [...this.touches.values()];
    const r = this.svg.getBoundingClientRect();
    const s = this.clampZoom(this.pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / this.pinch.distance);
    Object.assign(this.view, this.viewWith(s, this.pinch.anchor, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top));
    this.apply();
  }

  // The zoom keys work from anywhere on the page as long as nothing is being
  // typed and no dialog is open: + and - zoom, 0 shows the whole garden. The
  // number pad's keys count too. With Ctrl or Cmd held these belong to the
  // browser's own page zoom.
  pageKey = (e) => {
    const active = document.activeElement;
    if (document.querySelector('[role="dialog"]')) return;
    if (active && (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName))) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') this.zoomBy(ZOOM_STEP);
    else if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') this.zoomBy(1 / ZOOM_STEP);
    else if (e.key === '0') this.resetView();
    else return;
    e.preventDefault();
  };

  // ---- Pointer: drag to pan, tap to place or read a tile, pinch to zoom

  down = (e) => {
    if (e.button) return;
    if (e.pointerType === 'touch') {
      this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.touches.size === 2) this.startPinch();
      if (this.touches.size > 1) return;
    }
    const on = (attr) => {
      const el = e.target.closest && e.target.closest(`[${attr}]`);
      return el ? el.getAttribute(attr) : null;
    };
    this.drag = { x: e.clientX, y: e.clientY, fx: this.view.fx, fy: this.view.fy, moved: false, tile: on('data-tile'), slot: on('data-slot'), move: on('data-move'), remove: on('data-remove') };
    this.tap = null;
  };

  move = (e) => {
    if (this.touches.has(e.pointerId)) this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pinch) {
      if (this.touches.size === 2) this.movePinch();
      return;
    }
    const d = this.drag;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) > 6) {
      d.moved = true;
      // With the pointer captured, the click that ends a drag lands on the map
      // itself, not on a tile or slot, so a drag never places a tile or scores.
      try { this.svg.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
      this.svg.setAttribute('data-dragging', '');
      gsap.killTweensOf(this.view);
    }
    if (d.moved) {
      Object.assign(this.view, this.clampCentre(d.fx - dx / this.view.s, d.fy - dy / this.view.s));
      this.apply();
    }
  };

  up = (e) => {
    this.touches.delete(e.pointerId);
    if (this.pinch) {
      // Lifting one finger ends the pinch; the finger left behind neither drags nor taps.
      if (this.touches.size < 2) this.pinch = null;
      return;
    }
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    this.svg.removeAttribute('data-dragging');
    if (!d.moved && e.type === 'pointerup') this.tap = { tile: d.tile, slot: d.slot, move: d.move, remove: d.remove, x: e.clientX, y: e.clientY };
  };

  // A tap is acted on at the click that follows it, not on pointerup, so that it
  // happens after the Zen Points counter, which listens for clicks, has seen it.
  click = () => {
    const tap = this.tap;
    this.tap = null;
    if (tap) this.onTap(tap);
  };
}
