// Sound design, no voices and no music bed: CORPUS ElevenLabs SFX + a procedural bell whose pitch climbs
// with each revealed point. Silence between clicks is deliberate, the room hears the speaker, not a soundtrack.
let ctx, master, verb, muted = false;
const raw = {}, buf = {};
const NAMES = ['whoosh_a', 'whoosh_b', 'ui_tick', 'ui_open', 'dust', 'awaken', 'membrane', 'spark', 'heartbeat'];
export const prefetch = Promise.all(NAMES.map((n) => fetch(`audio/${n}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => b && (raw[n] = b)).catch(() => null)));

// tiny synthetic hall so the bell blooms instead of clicking
function impulse(sec = 2.8) {
  const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  return b;
}
export async function unlock() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
  verb = ctx.createConvolver(); verb.buffer = impulse(); const vg = ctx.createGain(); vg.gain.value = 0.35; verb.connect(vg); vg.connect(master);
  await prefetch; await Promise.all(extra);
  await Promise.all(Object.entries(raw).map(async ([n, b]) => { try { buf[n] = await ctx.decodeAudioData(b.slice(0)); } catch { /* skip */ } }));
}
// a world can bring its own recorded sounds (audio/<pack>/<name>.mp3), fetched as soon as the world is known
let pack = '';
const extra = [];
export function addSamples(p, names, v = '') { // v: the pack's version, so a re-recorded sound is never served from cache
  pack = p;
  for (const n of names) {
    const key = `${p}/${n}`;
    extra.push(fetch(`audio/${key}.mp3${v ? `?v=${encodeURIComponent(v)}` : ''}`).then((r) => (r.ok ? r.arrayBuffer() : null)).then(async (b) => {
      if (!b) return; raw[key] = b;
      if (ctx) { try { buf[key] = await ctx.decodeAudioData(b.slice(0)); } catch { /* skip */ } } // world loaded after unlock
    }).catch(() => null));
  }
}
const has = (n) => !!(pack && buf[`${pack}/${n}`]);
export function play(name, vol = 0.6, rate = 1) {
  if (!ctx || !buf[name]) return;
  const s = ctx.createBufferSource(); s.buffer = buf[name]; s.playbackRate.value = rate;
  const g = ctx.createGain(); g.gain.value = vol; s.connect(g); g.connect(master); g.connect(verb); s.start();
}
// pentatonic bell: each new point sits one note higher than the last
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export function bell(step, root = 220, vol = 0.12) {
  if (!ctx || bellVoice === 'none') return; // a world can keep its clicks silent
  const t = ctx.currentTime, f = root * Math.pow(2, SCALE[Math.min(step, SCALE.length - 1)] / 12);
  if (bellVoice === 'harp') { // a recorded harp string (D5) moved along the D major pentatonic, else the synth harp
    if (has('harp')) return play(`${pack}/harp`, Math.min(1, vol * 7), 0.5 * Math.pow(2, SCALE[Math.min(step, SCALE.length - 1)] / 12));
    return voice('harp', f, { vol: vol * 6 });
  }
  const out = ctx.createGain(); out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vol, t + 0.008); out.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
  out.connect(master); out.connect(verb);
  for (const [m, a] of [[1, 1], [2.01, 0.35], [3.99, 0.12]]) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.value = a;
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 2.7);
  }
}
export function setMuted(m) { muted = m; if (master) master.gain.linearRampToValueAtTime(m ? 0 : 0.9, ctx.currentTime + 0.4); }
export const isMuted = () => muted;
export const ready = () => !!ctx && ctx.state === 'running';

// ---------------------------------------------------------------- orchestra (worlds that ask for it, e.g. Maestro)
// Procedural instruments, no samples: an orchestra tuning on the A, a voice per desk, a final chord.
// Scenes call them through cues ('tune', 'chord', 'cello:D3', 'harp-arp:D4'…), see cue().
let bellVoice = 'bell';
export function setBell(v) { bellVoice = v || 'bell'; }
const NOTE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
function hz(n) { const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); if (!m) return 440; return 440 * Math.pow(2, (NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] - 4) * 12) / 12); }
function out(t, vol, a, dur, rel, wet = 0.9) {
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a);
  g.gain.setValueAtTime(vol, t + Math.max(a, dur)); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, dur) + rel);
  g.connect(master); const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); return g;
}
function vibrato(o, f, t, depth = 0.004, rate = 5.3, delay = 0.35, end = 9) {
  const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = rate + Math.random() * 0.4;
  lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * depth, t + delay + 0.4);
  l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + end);
}
function osc(type, f, t, end, dest, gain = 1, cents = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; o.detune.value = cents; g.gain.value = gain;
  o.connect(g); g.connect(dest); o.start(t); o.stop(end); return o;
}
function noise(t, dur) { const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; s.start(t); return s; }
function lp(f, q = 0.7, dest) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; b.connect(dest); return b; }
// one instrument note. detune: start offset in cents that glides to pitch (the tuning)
export function voice(kind, note, { at = 0, dur = 2.6, vol = 1, swell = 0, detune = 0 } = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at, f = typeof note === 'number' ? note : hz(note), end = t + dur + 3.2;
  const glide = (o) => { if (detune) { o.detune.setValueAtTime(o.detune.value + detune, t); o.detune.linearRampToValueAtTime(o.detune.value, t + Math.min(dur, 2.4)); } };
  if (kind === 'cello' || kind === 'violins' || kind === 'strings') {
    const g = out(t, 0.05 * vol, 0.32 + swell, dur, 1.3), f2 = lp(Math.min(kind === 'cello' ? 2400 : 4600, f * 5), 0.6, g);
    for (const c of [-8, 0, 7]) { const o = osc('sawtooth', f, t, end, f2, 1, c); vibrato(o, f, t); glide(o); }
  } else if (kind === 'horn') {
    const g = out(t, 0.075 * vol, 0.14 + swell, dur, 1), fl = lp(f * 1.4, 1.1, g);
    fl.frequency.setValueAtTime(f * 1.4, t); fl.frequency.linearRampToValueAtTime(Math.min(3200, f * 5), t + 0.22 + swell); fl.frequency.linearRampToValueAtTime(Math.min(2400, f * 3.2), t + 0.7 + swell);
    glide(osc('sawtooth', f, t, end, fl)); glide(osc('sine', f / 2, t, end, g, 0.5));
  } else if (kind === 'clarinet' || kind === 'oboe') {
    const g = out(t, (kind === 'oboe' ? 0.06 : 0.055) * vol, 0.06 + swell, dur, 0.8), fl = lp(f * (kind === 'oboe' ? 6 : 3.4), kind === 'oboe' ? 2.5 : 0.8, g);
    const o = osc(kind === 'oboe' ? 'sawtooth' : 'square', f, t, end, fl); vibrato(o, f, t, 0.0045, 5.6, 0.45); glide(o);
  } else if (kind === 'flute') {
    const g = out(t, 0.11 * vol, 0.12 + swell, dur, 0.9);
    const o = osc('sine', f, t, end, g); osc('triangle', f, t, end, g, 0.25); vibrato(o, f, t, 0.006, 5, 0.3); glide(o);
    const n = noise(t, dur + 1), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 9; const ng = ctx.createGain(); ng.gain.value = 0.18; n.connect(bp); bp.connect(ng); ng.connect(g);
  } else if (kind === 'harp') {
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
    g.connect(master); g.connect(verb);
    for (const [m, a] of [[1, 1], [2, 0.45], [3, 0.2], [4.01, 0.1]]) osc('sine', f * m, t, t + 2.5, g, a);
  } else if (kind === 'harp-arp') {
    [0, 4, 7, 12, 16].forEach((s, i) => voice('harp', f * Math.pow(2, s / 12), { at: at + i * 0.11, vol }));
  } else if (kind === 'timpani') {
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.34 * vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    g.connect(master); g.connect(verb);
    const o = osc('sine', f * 1.08, t, t + 2.7, g); o.frequency.exponentialRampToValueAtTime(f, t + 0.09); osc('sine', f * 1.5, t, t + 1.2, g, 0.25);
    const n = noise(t, 0.25), fl = lp(500, 0.7, g); const ng = ctx.createGain(); ng.gain.value = 0.5; n.connect(ng); ng.connect(fl);
  } else if (kind === 'timpani-roll') { // crescendo roll ending on a stroke
    const hits = Math.round(dur / 0.075);
    for (let i = 0; i < hits; i++) voice('timpani', f, { at: at + i * 0.075, vol: vol * (0.12 + 0.5 * (i / hits)) });
    voice('timpani', f, { at: at + dur, vol });
  }
}
// the orchestra tunes: the oboe gives the A, everyone joins out of tune and slides onto it
export function tune() {
  if (!ctx) return;
  voice('oboe', 'A4', { dur: 2.2, vol: 1.1 });
  const kinds = [['cello', 'A2'], ['cello', 'A3'], ['violins', 'A4'], ['violins', 'A4'], ['violins', 'A5'], ['horn', 'A3'], ['clarinet', 'A4'], ['flute', 'A5'], ['oboe', 'A4']];
  kinds.forEach(([k, n], i) => voice(k, n, { at: 1.1 + i * 0.16 + Math.random() * 0.35, dur: 3.2 - i * 0.08, vol: 0.55, swell: 0.6, detune: (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 22) }));
}
// all six desks together: a D major chord with a sparkle, a timpani roll underneath
export function chord() {
  if (!ctx) return;
  voice('timpani-roll', 'D2', { dur: 1.6, vol: 0.9 });
  const o = { dur: 4.2, vol: 0.9, swell: 0.5 };
  voice('cello', 'D2', o); voice('cello', 'D3', o); voice('horn', 'A3', o); voice('horn', 'D4', o); voice('clarinet', 'F#4', o);
  voice('violins', 'A4', o); voice('violins', 'D5', o); voice('flute', 'E5', { ...o, vol: 0.8 }); voice('flute', 'F#5', { ...o, vol: 0.6 });
  voice('harp-arp', 'D4', { at: 1.6, vol: 0.9 });
}
// a scene's cue, several separated by spaces: a recorded sample of the world's pack ('tune', 'finale', 'cello'…),
// else the synth stand-in ('tune', 'chord'/'finale', 'kind' or 'kind:Note')
const SYNTH = { cello: 'D2', horn: 'A4', clarinet: 'F#4', flute: 'A5', violins: 'D5', timpani: 'D2', harp_arp: 'D4' };
export function cue(list, vol = 1) {
  for (const c of [].concat(list)) for (const one of String(c).split(/\s+/)) {
    const [k, n] = one.split(':');
    if (!n && has(k)) { play(`${pack}/${k}`, 0.9 * vol); continue; }
    if (k === 'tune') tune(); else if (k === 'chord' || k === 'finale') chord();
    else if (k === 'harp_arp') voice('harp-arp', n || 'D4', { vol }); else if (n || SYNTH[k]) voice(k, n || SYNTH[k], { vol });
  }
}
