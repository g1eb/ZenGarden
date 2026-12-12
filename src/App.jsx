import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createAudio } from './audio/engine.js';
import AboutDialog from './components/AboutDialog.jsx';
import Deck from './components/Deck.jsx';
import Forest from './components/Forest.jsx';
import GardenMap from './components/GardenMap.jsx';
import Hand from './components/Hand.jsx';
import MuteButton from './components/MuteButton.jsx';
import ResetButton from './components/ResetButton.jsx';
import Saying from './components/Saying.jsx';
import ShareButton from './components/ShareButton.jsx';
import ZenPoints from './components/ZenPoints.jsx';
import ZoomControls from './components/ZoomControls.jsx';
import './components/controls.css';
import { MUTE_KEY, REVEAL_TIME, TILE_REST } from './config.js';
import { sayingOf } from './data/sayings.js';
import { TYPE_BY_ID } from './data/tiles.js';
import { createDeck } from './game/deck.js';
import { freshGarden, loadGarden, makeCard, saveGarden } from './game/garden.js';
import { boundsOf, canLift, keyOf, openSlots } from './game/hex.js';

// The tile lands this long after the click that places it (see .tile-drop in map.css), in seconds.
const LANDING = 0.26;
// How long a gust keeps a plant moving after it is placed or clicked, in ms.
const GUST_TIME = 2600;

const audio = createAudio();
const deck = createDeck();

function readMuted() {
  try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
}

export default function App() {
  const [garden, setGarden] = useState(loadGarden);
  const [muted, setMuted] = useState(readMuted);
  const [revealing, setRevealing] = useState(false); // the drawn tile is being held up in the middle
  const [drawn, setDrawn] = useState(false); // a tile has been drawn during this visit
  const [nudge, setNudge] = useState(false);
  const [saying, setSaying] = useState(null); // { text, n }
  const [placed, setPlaced] = useState(null); // key of the tile set down last
  const [gust, setGust] = useState(null); // key of the tile the wind is in
  const [about, setAbout] = useState(false);
  const [selected, setSelected] = useState(null); // key of the clicked tile that is offered a Move button
  const controller = useRef(null);
  const clicker = useRef(null);
  const timers = useRef({});
  const resting = useRef(new Map()); // tile key -> timer that ends its rest
  const live = useRef(garden);
  live.current = garden;

  const { tiles, hand } = garden;
  const slots = useMemo(() => openSlots(tiles), [tiles]);
  // The slots count towards the size of the garden, so there is always room to reach them.
  const bounds = useMemo(() => boundsOf([...tiles, ...slots]), [tiles, slots]);

  useEffect(() => saveGarden(garden), [garden]);

  // Escape closes the About dialog if it is open; otherwise it lets go of the
  // tile in hand. (The start-over panel handles its own Escape.)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (about) setAbout(false);
      else if (!document.querySelector('.reset-ask')) letGoRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [about]);

  // ---- Sound

  // Sound may only start from a click, tap or key press, so the first one wakes it.
  useEffect(() => {
    audio.setMuted(readMuted());
    const wake = () => audio.unlock();
    const events = ['pointerdown', 'pointerup', 'keydown', 'click'];
    events.forEach((type) => window.addEventListener(type, wake, true));
    return () => events.forEach((type) => window.removeEventListener(type, wake, true));
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    audio.setMuted(next);
    try { localStorage.setItem(MUTE_KEY, next ? '1' : '0'); } catch { /* storage blocked */ }
  };

  const after = (name, ms, fn) => {
    clearTimeout(timers.current[name]);
    timers.current[name] = setTimeout(fn, ms);
  };
  useEffect(() => () => {
    Object.values(timers.current).forEach(clearTimeout);
    resting.current.forEach(clearTimeout);
  }, []);

  // What a tile does when it is set down or clicked: show its saying, make its
  // sound and, if it is a plant, catch the wind for a moment.
  const stir = useCallback((tile, delay = 0) => {
    const key = keyOf(tile.q, tile.r);
    setSaying((last) => ({ text: sayingOf(tile), n: (last?.n || 0) + 1 }));
    const sound = TYPE_BY_ID[tile.type].sound;
    if (sound) after('sound', delay, () => audio.play(sound));
    if (sound === 'wind') {
      after('gust-on', delay, () => setGust(key));
      after('gust-off', delay + GUST_TIME, () => setGust(null));
    }
  }, []);

  // ---- The game

  const draw = () => {
    if (hand) {
      // One tile at a time: point at the one already in hand.
      setNudge(true);
      after('nudge', 420, () => setNudge(false));
      return;
    }
    audio.draw();
    setSelected(null);
    setGarden((g) => ({ ...g, hand: makeCard(deck.draw()) }));
    holdUp();
  };

  // Show the tile now in hand in the middle of the screen for a moment.
  const holdUp = () => {
    setDrawn(true);
    setRevealing(true);
    after('reveal', REVEAL_TIME, () => setRevealing(false));
  };

  // Pick a tile back up off the edge of the garden, as if it had just been
  // drawn, so that it can be set down somewhere else (or back where it was).
  const lift = (key) => {
    const g = live.current;
    const tile = g.tiles.find((t) => keyOf(t.q, t.r) === key);
    if (g.hand || !tile || !canLift(g.tiles, key)) return;
    // Its spot is empty now: whatever lands there next starts fresh.
    clearTimeout(resting.current.get(key));
    resting.current.delete(key);
    audio.draw();
    setSelected(null);
    setGust(null);
    setGarden({ tiles: g.tiles.filter((t) => t !== tile), hand: { type: tile.type, say: tile.say, look: tile.look, moved: true, from: { q: tile.q, r: tile.r } } });
    holdUp();
  };
  const liftRef = useRef(lift);
  liftRef.current = lift;

  // Take a tile off the edge of the garden for good, for one set down by
  // mistake. The same tiles that can be moved can be removed, so the garden
  // never gets a hole in it and never falls into two pieces. Points already
  // earned are kept.
  const remove = (key) => {
    const g = live.current;
    const tile = g.tiles.find((t) => keyOf(t.q, t.r) === key);
    if (g.hand || !tile || !canLift(g.tiles, key)) return;
    clearTimeout(resting.current.get(key));
    resting.current.delete(key);
    audio.draw();
    setSelected(null);
    setGust(null);
    setGarden({ ...g, tiles: g.tiles.filter((t) => t !== tile) });
  };
  const removeRef = useRef(remove);
  removeRef.current = remove;

  // Start a tile's rest: until it is over, clicking the tile shows its saying
  // without a point. The mark on the element is what the Zen Points counter
  // looks for (see ZenPoints.jsx); a tile only just set down is not drawn yet,
  // so the mark goes on at the next frame.
  const rest = (key) => {
    clearTimeout(resting.current.get(key));
    resting.current.set(key, setTimeout(() => {
      resting.current.delete(key);
      document.querySelector(`[data-tile="${key}"]`)?.removeAttribute('data-resting');
    }, TILE_REST));
    requestAnimationFrame(() => document.querySelector(`[data-tile="${key}"]`)?.setAttribute('data-resting', ''));
  };

  // Let go of the tile in hand, on Escape or a click on the forest. A tile
  // drawn from the deck is discarded, and another can be drawn. A tile that was
  // picked up to be moved goes back where it came from, as if never touched.
  const letGo = () => {
    const g = live.current;
    if (!g.hand) return;
    const { type, say, look, moved, from } = g.hand;
    if (moved) {
      if (!from || g.tiles.some((t) => t.q === from.q && t.r === from.r)) return; // nowhere to put it back: it stays in hand
      const key = keyOf(from.q, from.r);
      setGarden({ tiles: [...g.tiles, { q: from.q, r: from.r, type, say, look }], hand: null });
      setPlaced(key);
      audio.thump(LANDING);
      rest(key); // picking a tile up and putting it down again earns nothing
    } else {
      setGarden({ ...g, hand: null });
      audio.draw();
    }
    clearTimeout(timers.current.reveal);
    setRevealing(false);
  };
  const letGoRef = useRef(letGo);
  letGoRef.current = letGo;
  const restRef = useRef(rest);
  restRef.current = rest;

  // A tap on the map, reported by the MapController. By the time it arrives,
  // the Zen Points counter has already seen the click and scored it.
  const onTap = useCallback(({ tile, slot, move, remove: gone, x, y }) => {
    const g = live.current;
    if (gone) {
      removeRef.current(gone);
    } else if (move) {
      liftRef.current(move);
    } else if (slot && g.hand) {
      const [q, r] = slot.split(',').map(Number);
      if (g.tiles.some((t) => t.q === q && t.r === r)) return;
      const { type, say, look, moved } = g.hand;
      const set = { q, r, type, say, look };
      if (moved) restRef.current(slot); // a moved tile scores nothing, now or by being clicked straight after
      setGarden({ tiles: [...g.tiles, set], hand: null });
      setPlaced(slot);
      setRevealing(false);
      audio.thump(LANDING);
      stir(set, 650);
    } else if (tile) {
      const found = g.tiles.find((t) => keyOf(t.q, t.r) === tile);
      if (!found) return;
      audio.tap();
      stir(found, 120);
      // A tile on the edge of the garden is offered Move and Remove buttons.
      setSelected(!g.hand && canLift(g.tiles, tile) ? tile : null);
      // This click scored unless the tile was resting. Either way it now rests,
      // and until the rest is over clicking it shows the saying without a point.
      if (!resting.current.has(tile)) restRef.current(tile);
    } else if (g.hand) {
      // A tap on the forest lets go of the tile in hand, but not a tap on the
      // tile's own card. Clicks pass through the card to the map (so a slot
      // behind it can still be used), which is why the map hears this one at all.
      const card = document.querySelector('.hand-card')?.getBoundingClientRect();
      const onCard = card && x >= card.left && x <= card.right && y >= card.top && y <= card.bottom;
      if (!onCard) letGoRef.current();
    } else {
      setSelected(null); // a tap on the forest puts the Move button away
    }
  }, [stir]);

  const reset = () => {
    Object.values(timers.current).forEach(clearTimeout);
    resting.current.forEach(clearTimeout);
    resting.current.clear();
    document.querySelectorAll('[data-resting]').forEach((el) => el.removeAttribute('data-resting'));
    setGarden(freshGarden());
    setSelected(null);
    setPlaced(null);
    setGust(null);
    setSaying(null);
    setRevealing(false);
    clicker.current?.reset();
    // Wait for the map to learn the garden's new size before framing it.
    requestAnimationFrame(() => controller.current?.resetView());
  };

  const onMilestone = useCallback(() => {
    // Let the thump of the tile die away before the chimes ring.
    setTimeout(() => audio.chime(), 700);
  }, []);

  const getStats = () => ({ tiles: live.current.tiles.length, points: clicker.current?.hits || 0 });

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-hex" />
          <h1>Zen Garden</h1>
        </div>
        <ZenPoints clickerRef={clicker} onMilestone={onMilestone} />
        <div className="header-space" />
        <ShareButton getStats={getStats} />
        <MuteButton muted={muted} onToggle={toggleMute} />
        <ResetButton onReset={reset} />
        <button className="btn-link" onClick={() => setAbout(true)}>About</button>
      </header>

      <main className="main">
        <Forest />
        <GardenMap tiles={tiles} slots={slots} hand={hand} bounds={bounds} placed={placed} gust={gust} selected={selected} controllerRef={controller} onTap={onTap} />
        <ZoomControls controllerRef={controller} />
        <Deck waiting={!!hand} onDraw={draw} />
        <Saying saying={saying} />
        {hand && <Hand card={hand} revealing={revealing} nudge={nudge} old={!drawn} />}
        {!hand && tiles.length < 4 && <div className="hint">Click the deck to draw a tile</div>}
        {about && <AboutDialog onClose={() => setAbout(false)} />}
      </main>
    </div>
  );
}
