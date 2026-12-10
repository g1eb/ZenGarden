// Every sound in the garden, made in the browser with the Web Audio API. There
// are no audio files. The background music is composed as it plays (a low
// drone, slow chords and scattered plucked notes on a five-note scale), so it
// has no loop point and never repeats.
//
// Browsers only allow sound after the visitor has clicked, tapped or pressed a
// key, so nothing is built until unlock() is called from such an event.

// The yo scale on D (D E G A B): no semitones, so any notes sound well together.
const SCALE = [293.66, 329.63, 392.0, 440.0, 493.88];
const note = (step, octave = 0) => SCALE[((step % 5) + 5) % 5] * 2 ** (octave + Math.floor(step / 5));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// How far ahead the music is written, and how often more is added, in seconds.
const LOOK_AHEAD = 12;
const TOP_UP = 4;
// Overall volume.
const LEVEL = 0.85;

// `context` and `music` are for tests: an offline context to render into, and
// `music: false` to hear the sounds of the game on their own.
export function createAudio({ context = null, music = true } = {}) {
  let ctx = context;
  let out = null; // { master, music, fx, wet }
  let noise = null;
  let muted = false;
  let musicUntil = 0;
  let nextChord = 0;
  let nextPluck = 0;
  let timer = null;
  let stream = null; // the standing sound of running water, while a waterfall is in the garden
  let streamOn = false;

  // ---- Setup

  function build() {
    // Everything passes through here. The levels of the single sounds are set
    // so that even all at once they stay clear of distortion; a compressor
    // would be the usual safety net, but the browser's own flattens the thump.
    const master = ctx.createGain();
    master.gain.value = muted ? 0 : LEVEL;
    master.connect(ctx.destination);

    // A long soft echo, as in a quiet hall: noise that dies away, used as a reverb.
    const seconds = 3.6;
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = impulse.getChannelData(c);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.2;
    }
    const reverb = ctx.createConvolver();
    reverb.buffer = impulse;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    wet.connect(reverb).connect(master);

    const musicBus = ctx.createGain();
    musicBus.gain.value = 0.34; // the music sits well under the sounds of the game
    musicBus.connect(master);
    const fx = ctx.createGain();
    fx.gain.value = 0.9;
    fx.connect(master);

    const length = ctx.sampleRate * 2;
    noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    out = { master, music: musicBus, fx, wet };
  }

  // Called from a click, tap or key press. Safe to call every time.
  function unlock() {
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      ctx = new Ctx();
    }
    if (!out) {
      build();
      startMusic();
      setStream(streamOn);
    }
    if (!muted && ctx.state === 'suspended') ctx.resume();
    return true;
  }

  const ready = () => !!out && !muted;

  function setMuted(value) {
    muted = value;
    if (!out) return;
    const t = ctx.currentTime;
    out.master.gain.cancelScheduledValues(t);
    out.master.gain.setTargetAtTime(muted ? 0 : LEVEL, t, 0.08);
    // While muted the whole engine is put to sleep, so it costs nothing.
    if (muted) setTimeout(() => { if (muted && ctx.state === 'running') ctx.suspend(); }, 400);
    else if (ctx.state === 'suspended') ctx.resume();
  }

  // ---- Building blocks

  // A sine (or other) tone with a quick start and a long fade. `to` is where it plays into.
  function tone(freq, at, { gain = 0.1, attack = 0.01, decay = 2, type = 'sine', to = out.fx, send = 0.3, pan = 0 } = {}) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(gain, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) p.pan.value = pan;
    osc.connect(g);
    const last = p ? g.connect(p) : g;
    last.connect(to);
    if (send) {
      const s = ctx.createGain();
      s.gain.value = send;
      last.connect(s).connect(out.wet);
    }
    osc.start(at);
    osc.stop(at + attack + decay + 0.05);
    return osc;
  }

  // A stretch of filtered noise. Returns its filter and gain so the caller can shape them.
  function hiss(at, seconds, { type = 'bandpass', freq = 1000, q = 1, to = out.fx, send = 0 } = {}) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(filter).connect(g).connect(to);
    if (send) {
      const s = ctx.createGain();
      s.gain.value = send;
      g.connect(s).connect(out.wet);
    }
    src.start(at, Math.random() * 1.5);
    if (seconds) src.stop(at + seconds + 0.1);
    return { src, filter, gain: g.gain };
  }

  // ---- Music

  // A plucked string: a clear note with a quieter octave above it.
  function pluck(freq, at, gain = 0.1, to = out.music) {
    const pan = rand(-0.6, 0.6);
    tone(freq, at, { gain, attack: 0.008, decay: rand(2.6, 4.2), to, send: 0.7, pan });
    tone(freq * 2, at, { gain: gain * 0.22, attack: 0.006, decay: 1.2, to, send: 0.5, pan });
    tone(freq * 3.01, at, { gain: gain * 0.06, attack: 0.004, decay: 0.5, to, send: 0.3, pan });
  }

  // A slow chord that swells and fades over most of a minute.
  function chord(at) {
    const root = pick([0, 2, 3, 0, 4]);
    const length = rand(20, 28);
    for (const step of [root, root + 2, root + 4]) {
      for (const detune of [-4, 5]) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = note(step, -1);
        osc.detune.value = detune;
        const soft = ctx.createBiquadFilter();
        soft.type = 'lowpass';
        soft.frequency.value = 700;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(0.04, at + length * 0.4);
        g.gain.linearRampToValueAtTime(0, at + length);
        osc.connect(soft).connect(g);
        g.connect(out.music);
        const s = ctx.createGain();
        s.gain.value = 0.6;
        g.connect(s).connect(out.wet);
        osc.start(at);
        osc.stop(at + length + 0.1);
      }
    }
    return length;
  }

  // The drone under everything: the home note and its fifth, breathing slowly.
  function drone(at) {
    for (const [freq, level, rate] of [[73.42, 0.06, 0.05], [110, 0.04, 0.037], [146.83, 0.03, 0.061]]) {
      for (const detune of [-3, 3]) {
        const osc = ctx.createOscillator();
        osc.frequency.value = freq;
        osc.detune.value = detune;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(level, at + 6);
        const breath = ctx.createOscillator();
        breath.frequency.value = rate + detune * 0.002;
        const depth = ctx.createGain();
        depth.gain.value = level * 0.45;
        breath.connect(depth).connect(g.gain);
        osc.connect(g).connect(out.music);
        osc.start(at);
        breath.start(at);
      }
    }
  }

  // Write the music from `musicUntil` up to time `until`.
  function compose(until) {
    while (nextChord < until) nextChord += chord(nextChord) * rand(0.6, 0.85);
    while (nextPluck < until) {
      // Mostly single notes; now and then a short falling or rising phrase.
      const phrase = Math.random() < 0.3 ? pick([2, 3, 3, 4]) : 1;
      let step = Math.floor(rand(0, 9));
      let at = nextPluck;
      for (let i = 0; i < phrase; i++) {
        pluck(note(step, 0), at, rand(0.09, 0.17));
        step += pick([-2, -1, 1, 2]);
        at += rand(0.32, 0.7);
      }
      nextPluck = at + rand(2.4, 7.5);
    }
    musicUntil = until;
  }

  function startMusic() {
    if (!music) return;
    const t = ctx.currentTime + 0.1;
    drone(t);
    nextChord = t + 1;
    nextPluck = t + 3;
    compose(t + LOOK_AHEAD);
    // An offline context (used to test the engine) has no clock to top up from.
    if (typeof ctx.resume !== 'function' || ctx.constructor.name === 'OfflineAudioContext') return;
    timer = setInterval(() => {
      // Time stands still while muted, so there is nothing new to write.
      if (ctx.state !== 'running') return;
      // After a long sleep (a laptop lid, a background tab) start again from now.
      if (nextPluck < ctx.currentTime) nextPluck = ctx.currentTime + 1;
      if (nextChord < ctx.currentTime) nextChord = ctx.currentTime + 1;
      if (ctx.currentTime + LOOK_AHEAD - TOP_UP > musicUntil) compose(ctx.currentTime + LOOK_AHEAD);
    }, TOP_UP * 1000);
  }

  // ---- Sounds of the game

  // A tile set down: a low soft thud with the click of stone on stone.
  function thump(delay = 0) {
    if (!ready()) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(155, t);
    osc.frequency.exponentialRampToValueAtTime(46, t + 0.17);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.8, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    osc.connect(g).connect(out.fx);
    const s = ctx.createGain();
    s.gain.value = 0.12;
    g.connect(s).connect(out.wet);
    osc.start(t);
    osc.stop(t + 0.4);

    const body = hiss(t, 0.09, { type: 'lowpass', freq: 850, q: 0.7 });
    body.gain.setValueAtTime(0.42, t);
    body.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    tone(1150, t, { gain: 0.05, attack: 0.002, decay: 0.03, type: 'triangle', send: 0.1 });
  }

  // A card turned over: a short brush of paper.
  function draw() {
    if (!ready()) return;
    const t = ctx.currentTime;
    const h = hiss(t, 0.2, { freq: 2600, q: 0.8 });
    h.filter.frequency.setValueAtTime(1800, t);
    h.filter.frequency.exponentialRampToValueAtTime(4200, t + 0.16);
    h.gain.setValueAtTime(0.0001, t);
    h.gain.exponentialRampToValueAtTime(0.32, t + 0.03);
    h.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  }

  // One soft note for a tile that is clicked.
  function tap() {
    if (!ready()) return;
    pluck(note(Math.floor(rand(0, 7)), 0), ctx.currentTime, 0.2, out.fx);
  }

  // Wind chimes: a handful of small bells set swinging, each ringing at its own moment.
  function chime() {
    if (!ready()) return;
    let t = ctx.currentTime + 0.05;
    const count = 6 + Math.floor(rand(0, 3));
    for (let i = 0; i < count; i++) {
      const f = note(Math.floor(rand(0, 7)), 2);
      const level = rand(0.05, 0.1);
      const pan = rand(-0.7, 0.7);
      // A metal tube rings with overtones that are not whole multiples of its note.
      tone(f, t, { gain: level, attack: 0.004, decay: 3.2, send: 0.8, pan });
      tone(f * 2.76, t, { gain: level * 0.3, attack: 0.003, decay: 1.6, send: 0.6, pan });
      tone(f * 5.4, t, { gain: level * 0.1, attack: 0.002, decay: 0.7, send: 0.4, pan });
      t += rand(0.07, 0.26);
    }
  }

  // A gust through leaves.
  function wind() {
    if (!ready()) return;
    const t = ctx.currentTime;
    const low = hiss(t, 2.6, { freq: 420, q: 1.1, send: 0.2 });
    low.filter.frequency.setValueAtTime(380, t);
    low.filter.frequency.linearRampToValueAtTime(1050, t + 1.0);
    low.filter.frequency.linearRampToValueAtTime(460, t + 2.5);
    low.gain.setValueAtTime(0, t);
    low.gain.linearRampToValueAtTime(0.4, t + 0.9);
    low.gain.linearRampToValueAtTime(0, t + 2.5);
    const leaves = hiss(t, 2.6, { type: 'highpass', freq: 3600, q: 0.5 });
    leaves.gain.setValueAtTime(0, t);
    leaves.gain.linearRampToValueAtTime(0.06, t + 1.1);
    leaves.gain.linearRampToValueAtTime(0, t + 2.3);
  }

  // Water over stones: a soft rush with a few bright drips in it.
  function water() {
    if (!ready()) return;
    const t = ctx.currentTime;
    const rush = hiss(t, 3.2, { freq: 1300, q: 0.6, send: 0.25 });
    rush.gain.setValueAtTime(0, t);
    rush.gain.linearRampToValueAtTime(0.2, t + 0.5);
    rush.gain.linearRampToValueAtTime(0.14, t + 2);
    rush.gain.linearRampToValueAtTime(0, t + 3.1);
    for (let i = 0; i < 7; i++) {
      const at = t + rand(0.1, 2.6);
      const drip = tone(rand(700, 1500), at, { gain: rand(0.03, 0.07), attack: 0.004, decay: 0.09, send: 0.5, pan: rand(-0.5, 0.5) });
      drip.frequency.exponentialRampToValueAtTime(drip.frequency.value * 1.5, at + 0.08);
    }
  }

  // The shishi-odoshi: a hollow bamboo arm knocking on stone, then a little water.
  function knock() {
    if (!ready()) return;
    const t = ctx.currentTime;
    tone(430, t, { gain: 0.3, attack: 0.002, decay: 0.12, type: 'triangle', send: 0.5 });
    tone(865, t, { gain: 0.12, attack: 0.002, decay: 0.07, send: 0.4 });
    const click = hiss(t, 0.05, { freq: 1900, q: 1.5, send: 0.3 });
    click.gain.setValueAtTime(0.2, t);
    click.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    const pour = hiss(t + 0.25, 1.4, { freq: 1500, q: 0.7, send: 0.2 });
    pour.gain.setValueAtTime(0, t + 0.25);
    pour.gain.linearRampToValueAtTime(0.13, t + 0.5);
    pour.gain.linearRampToValueAtTime(0, t + 1.6);
  }

  // The cat: a small, soft mew, sliding up and back down.
  function mew() {
    if (!ready()) return;
    const t = ctx.currentTime;
    for (const [mult, gain] of [[1, 0.07], [2, 0.03], [3, 0.012]]) {
      const voice = tone(620 * mult, t, { gain, attack: 0.05, decay: 0.38, type: 'triangle', send: 0.4 });
      voice.frequency.setValueAtTime(620 * mult, t);
      voice.frequency.linearRampToValueAtTime(900 * mult, t + 0.12);
      voice.frequency.linearRampToValueAtTime(700 * mult, t + 0.4);
    }
  }

  // The dog: one gentle, low woof.
  function woof() {
    if (!ready()) return;
    const t = ctx.currentTime;
    const bark = tone(260, t, { gain: 0.16, attack: 0.012, decay: 0.16, type: 'triangle', send: 0.3 });
    bark.frequency.setValueAtTime(260, t);
    bark.frequency.exponentialRampToValueAtTime(140, t + 0.15);
    const breath = hiss(t, 0.16, { type: 'lowpass', freq: 700, q: 0.8, send: 0.2 });
    breath.gain.setValueAtTime(0.0001, t);
    breath.gain.exponentialRampToValueAtTime(0.12, t + 0.015);
    breath.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
  }

  // Running water in the background for as long as the garden has a waterfall.
  function setStream(on) {
    streamOn = on;
    if (!out) return;
    const t = ctx.currentTime;
    if (on && !stream) {
      stream = hiss(t, 0, { freq: 950, q: 0.45, to: out.music, send: 0.15 });
      stream.gain.setValueAtTime(0, t);
    }
    if (stream) stream.gain.setTargetAtTime(on ? 0.11 : 0, t, 1.2);
  }

  const SOUNDS = { wind, water, knock, mew, woof };

  return {
    unlock,
    setMuted,
    get muted() { return muted; },
    thump,
    draw,
    tap,
    chime,
    setStream,
    // The sound a kind of tile makes, by the name in data/tiles.js. Unknown names make none.
    play(name) { SOUNDS[name]?.(); },
    // For tests: build on the given context without waiting for a click.
    start() { if (!out) { build(); startMusic(); } },
    destroy() {
      clearInterval(timer);
      if (ctx && typeof ctx.close === 'function' && ctx.state !== 'closed') ctx.close();
    },
  };
}
