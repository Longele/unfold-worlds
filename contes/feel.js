// Shared by every story: how it feels on a phone, and what the app remembers.
// - vibrations a finger can feel: a tap with each touch, a happy pattern when something is found or picked;
// - every spot and choice is easier to hit: an invisible margin around it (small fingers miss small targets);
// - a child who seems stuck sees the spots pulse gently after a while;
// - a choice is plainly picked: it grows and gets a tick, the other fades, and the choice is written big;
// - inside the app (not on the website): an app reader — segmented progress at the top with back and sound on
//   either side, a floating dock at the bottom with a big "Next" in the app's colours (day or night);
// - for the app's library: where the child is in this story, the stories finished, and the next episode at the end.
// Everything stays on the device (localStorage); nothing is sent.
import { LEARN } from './learn.js?v=202611291800';
const ID = location.pathname.split('/').filter(Boolean).pop();
// class mode (Sunday school, classe.html): a leader projects the story and the class makes the gestures together;
// nothing is saved on the leader's device (no progress, no bedtime), and the end shows a QR code to replay at home
let classe = false; try { classe = new URLSearchParams(location.search).has('classe') || sessionStorage.getItem('contes-classe') === '1'; if (classe) sessionStorage.setItem('contes-classe', '1'); } catch {}
// each child has their own progress (the app's Parents space); the first child keeps the original key
const KID = (() => { try { return localStorage.getItem('contes-kid-on'); } catch { return null; } })();
const KEY = !KID || KID === 'k1' ? 'contes-prog' : 'contes-prog-' + KID;
const dodoGet = () => { if (classe) return null; try { return JSON.parse(localStorage.getItem('contes-dodo') || 'null'); } catch { return null; } };
const dodoSet = (d) => { try { localStorage.setItem('contes-dodo', JSON.stringify(d)); } catch {} };
const NEXT = { lina: 'lina2', nala: 'nala2', noel: 'noel2' };
const T = { fr: { next: 'Épisode suivant', sticker: 'Nouvel autocollant !', go: 'Suivant', talk: 'Pour en parler ensemble', talkS: 'Quelques questions à poser à votre enfant :', gn: 'Bonne nuit', talkC: 'Questions pour la classe', talkCS: 'À poser au groupe, sans bonne ou mauvaise réponse :', home: 'Continue à la maison !', homeS: 'Montre ce code à tes parents : ils le scannent avec leur téléphone, et tu revis l’histoire chez toi.' }, en: { next: 'Next episode', sticker: 'New sticker!', go: 'Next', talk: 'To talk about together', talkS: 'A few questions to ask your child:', gn: 'Good night', talkC: 'Questions for the class', talkCS: 'To ask the group, with no right or wrong answer:', home: 'Keep going at home!', homeS: 'Show this code to your parents: they scan it with their phone, and you live the story again at home.' } };

const buzz = (p) => { try { navigator.vibrate?.(p); } catch {} };
const QUIET = /^(page|theme|amb|flutter|whoosh|wind|rain|sea|night)/;
const HAPPY = /found|uncurl|chime|ding|yay|good|win|sparkle|magic|done|bell|tada|cheer|hug|ok/;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const write = (all) => { if (classe) return; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {} };

// in the app? (the app's home leaves a mark for the session; an installed web app runs standalone)
let inApp = false;
try { inApp = sessionStorage.getItem('contes-inapp') === '1' || new URLSearchParams(location.search).has('app'); } catch {}
inApp = inApp || classe || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
let th = 'auto'; try { th = localStorage.getItem('contes-theme') || 'auto'; } catch {}
const hr = new Date().getHours(), night = th === 'night' || (th === 'auto' && (hr >= 19 || hr < 7)) || !!dodoGet();
const H = document.documentElement;
H.style.setProperty('--feel', night ? '#ffd166' : '#c4462b'); H.style.setProperty('--feelink', night ? '#1a1d52' : '#fff8ec');
// a page of the book never moves under a child's hand (tester, 2026-12-02: a touch during the story moved the screen
// and it stayed so until the end). Safari on iPhone and iPad ignores "user-scalable=no": a pinch with one finger
// outside the picture zoomed the page, and the story's own guard on the picture then blocked the pinch that would
// undo it. So: no pinch and no page drag anywhere, except inside a part that scrolls (the end card, the questions);
// and if the page is zoomed anyway (a setting that forces zoom), two fingers are let through to zoom it back out.
{
  const zoomed = () => (window.visualViewport?.scale || 1) > 1.01;
  const scroller = (el) => { for (; el && el !== document.body; el = el.parentElement) { const o = getComputedStyle(el).overflowY; if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1) return true; } return false; };
  addEventListener('gesturestart', (e) => { if (!zoomed()) e.preventDefault(); }, { passive: false });
  addEventListener('touchmove', (e) => {
    if (e.touches.length > 1) { if (zoomed()) e.stopImmediatePropagation(); else e.preventDefault(); return; }
    if (!zoomed() && !scroller(e.target)) e.preventDefault();
  }, { passive: false, capture: true });
  addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
}
if (inApp) { H.classList.add('inapp'); H.dataset.tone = night ? 'night' : 'day'; }
if (classe) {
  H.classList.add('classe');
  // the first touch or key: full screen, and the screen stays awake; the mouse pointer hides when still
  const big = () => { micOn(); try { if (!document.fullscreenElement) H.requestFullscreen?.().catch(() => {}); navigator.wakeLock?.request('screen').catch(() => {}); } catch {} };
  addEventListener('pointerdown', big, { once: true, capture: true }); addEventListener('keydown', big, { once: true, capture: true });
  // a presentation remote sends Page Down / Page Up: the same as Space (go on) and the left arrow (back)
  addEventListener('keydown', (e) => { const k = { PageDown: ' ', PageUp: 'ArrowLeft' }[e.key]; if (!k) return; e.preventDefault(); e.stopImmediatePropagation(); dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true })), 60); }, true);
  // home and "more stories" lead back to the class page, not to the website
  const back = () => { for (const l of document.querySelectorAll('a[href="../"]')) l.href = '../classe.html'; }; document.readyState === 'loading' ? addEventListener('DOMContentLoaded', back) : back();
  let idle = 0; addEventListener('mousemove', () => { H.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => H.classList.add('idle'), 2500); });
}

// line icons drawn as CSS masks, so a button's text can change language without losing its picture
const MASK = (d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/></svg>`)}")`;
const SPEAK = MASK('M4 9.5h3.5L12 6v12l-4.5-3.5H4zM15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10');
const BOOK = MASK('M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5zM12 6.5v13');
const HAND = MASK('M10 13V5.5a1.5 1.5 0 0 1 3 0V12M13 10.5a1.5 1.5 0 0 1 3 0V12M16 11a1.5 1.5 0 0 1 3 0v3a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.8-2.4l-2.4-3.2a1.5 1.5 0 0 1 2.3-1.9L10 15');
const css = document.createElement('style');
css.textContent = `
html, body { touch-action: pan-x pan-y; }
@font-face { font-family: 'Fredoka'; font-weight: 500 700; src: url(../fonts/fredoka.woff2) format('woff2'); font-display: swap; }
#spots .spot::before, #spots .choice::before { content: ''; position: absolute; inset: -24%; border-radius: inherit; }
#spots .choice { min-height: 56px; min-width: 120px; transition: transform .35s cubic-bezier(.34,1.56,.64,1), opacity .35s, filter .35s; }
#spots .choice.picked { transform: translate(-50%, -50%) scale(1.22) !important; animation: none !important; box-shadow: 0 0 0 6px #fff, 0 0 40px 14px rgba(255, 214, 90, .95) !important; z-index: 3; }
#spots .choice.picked::after { content: '✓'; position: absolute; top: -18px; right: -16px; width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: #3cb86a; color: #fff; font-size: 24px; font-weight: 700; border: 3px solid #fff; box-shadow: 0 3px 8px rgba(0,0,0,.35); }
#spots .choice.unpicked { opacity: .2; filter: grayscale(1); transform: translate(-50%, -50%) scale(.85) !important; animation: none !important; }
.feelpick { position: fixed; left: 50%; top: 42%; z-index: 60; transform: translate(-50%, -50%) scale(.4); opacity: 0; transition: all .45s cubic-bezier(.34,1.56,.64,1); pointer-events: none; padding: 16px 26px; border-radius: 26px; background: var(--feel); color: var(--feelink); font: 700 30px 'Fredoka', 'Comic Neue', system-ui, sans-serif; box-shadow: 0 0 0 5px #fff, 0 18px 40px rgba(0,0,0,.45); white-space: nowrap; }
.feelpick small { display: block; font-size: 15px; opacity: .85; text-align: center; }
.feelpick.on { transform: translate(-50%, -50%) scale(1); opacity: 1; }
#spots .spot.nudge { animation: feelnudge 1.1s ease-in-out 2 !important; }
@keyframes feelnudge { 0%, 100% { box-shadow: 0 0 0 0 rgba(255, 230, 140, 0); } 50% { box-shadow: 0 0 0 10px rgba(255, 230, 140, .55), 0 0 30px 12px rgba(255, 230, 140, .45); } }
#endcard .feelnext { display: inline-flex; align-items: center; justify-content: center; gap: 10px; margin-top: 12px; background: var(--feel) !important; color: var(--feelink) !important; font-family: 'Fredoka', 'Comic Neue', system-ui, sans-serif; box-shadow: 0 5px 0 rgba(0,0,0,.25) !important; }
.feelsticker { position: fixed; left: 50%; top: 22%; z-index: 99; transform: translate(-50%, -50%) scale(.2) rotate(-20deg); opacity: 0; transition: all .6s cubic-bezier(.34,1.56,.64,1); text-align: center; pointer-events: none; font: 700 20px 'Fredoka', 'Comic Neue', system-ui, sans-serif; color: #fff; text-shadow: 0 2px 6px rgba(0,0,0,.6); }
.feelsticker i { display: block; width: 120px; height: 120px; margin: 0 auto 8px; border-radius: 50%; background: center/cover; border: 6px solid #fff; box-shadow: 0 10px 30px rgba(0,0,0,.5); }
.feelsticker.on { transform: translate(-50%, -50%) scale(1) rotate(-4deg); opacity: 1; }

/* ---------------- the app's reader (only inside the app) */
html.inapp { --rbg: #fff5e6; --glass: rgba(255, 255, 255, .9); --gink: #2d2150; --gdim: rgba(45, 33, 80, .14); }
html.inapp[data-tone=night] { --rbg: #0f1238; --glass: rgba(26, 29, 82, .9); --gink: #f5f3ff; --gdim: rgba(245, 243, 255, .18); }
html.inapp body { background: radial-gradient(circle at 12% 0%, color-mix(in srgb, var(--feel) 28%, transparent) 0, transparent 40%), var(--rbg) !important; }
html.inapp[data-tone=day] body { background: radial-gradient(rgba(45, 33, 80, .07) 1.2px, transparent 1.7px) 0 0 / 18px 18px, radial-gradient(circle at 10% 0%, #ffd9b8 0, rgba(255, 217, 184, 0) 36%), var(--rbg) !important; }
html.inapp body::before { display: none; }
html.inapp .page { padding: calc(env(safe-area-inset-top) + 66px) 8px calc(env(safe-area-inset-bottom) + 150px) !important; gap: 10px; }
html.inapp .panel { border: 3px solid #fff !important; border-radius: 22px !important; box-shadow: 0 18px 44px rgba(0, 0, 0, .3) !important; }
html.inapp .foot { position: absolute; left: 12px; right: 12px; width: auto !important; box-sizing: border-box; bottom: calc(env(safe-area-inset-bottom) + 12px); z-index: 20; height: 78px; max-width: 560px; margin: 0 auto; padding: 10px 12px; gap: 10px; border-radius: 28px; background: var(--glass); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); box-shadow: 0 16px 36px rgba(0, 0, 0, .28); border: 1px solid var(--gdim); }
.feeltop { position: fixed; top: calc(env(safe-area-inset-top) + 10px); left: 12px; right: 12px; z-index: 21; display: flex; align-items: center; gap: 12px; }
html.inapp .feeltop .home, html.inapp .feeltop #replay { flex: none; width: 46px; height: 46px; margin: 0; border: 0 !important; border-radius: 16px; background: var(--glass) !important; color: var(--gink); box-shadow: 0 6px 18px rgba(0, 0, 0, .2) !important; display: grid; place-items: center; }
html.inapp .feeltop #replay svg { fill: var(--gink); stroke: var(--gink); width: 24px; height: 24px; }
html.inapp .feeltop #replay.busy { background: var(--feel) !important; } html.inapp .feeltop #replay.busy svg { fill: var(--feelink); stroke: var(--feelink); }
html.inapp .feeltop .home svg { fill: var(--gink); }
html.inapp .feeltop #dots { flex: 1; display: flex; gap: 4px; margin: 0; overflow: visible; }
html.inapp .feeltop #dots i { flex: 1 1 0; min-width: 0; height: 6px; border-radius: 9px; background: var(--gdim); transform: none !important; box-shadow: 0 1px 2px rgba(0,0,0,.15); }
html.inapp .feeltop #dots i.past { background: color-mix(in srgb, var(--feel) 70%, transparent); }
html.inapp .feeltop #dots i.on { background: var(--feel); }
html.inapp .foot #prev { width: 58px; height: 58px; margin: 0; border: 0 !important; border-radius: 20px; background: var(--gdim) !important; color: var(--gink) !important; box-shadow: none !important; font-size: 26px; }
html.inapp .foot #next { flex: 1; width: auto !important; height: 58px !important; margin-left: auto; border: 0 !important; border-radius: 20px; background: var(--gdim) !important; color: var(--gink) !important; box-shadow: none !important; font-size: 0 !important; opacity: .55; animation: none !important; transition: background .3s, opacity .3s, transform .2s; }
html.inapp .foot #next::after { content: '${T.fr.go}  →'; font: 700 21px 'Fredoka', 'Comic Neue', system-ui, sans-serif; }
html[lang=en].inapp .foot #next::after { content: '${T.en.go}  →'; }
html.inapp .foot #next.on { opacity: 1; background: var(--feel) !important; color: var(--feelink) !important; box-shadow: 0 5px 0 rgba(0, 0, 0, .2), 0 0 24px color-mix(in srgb, var(--feel) 60%, transparent) !important; animation: feelready 1.8s ease-in-out infinite !important; }
@keyframes feelready { 50% { transform: scale(1.03); } }
html.inapp .foot #next:active, html.inapp .foot #prev:active, html.inapp .feeltop .home:active, html.inapp .feeltop #replay:active { transform: scale(.94); }
html.inapp .hint { position: absolute; left: 50%; bottom: calc(env(safe-area-inset-bottom) + 100px); z-index: 19; transform: translateX(-50%); width: max-content; max-width: 92vw; height: auto !important; min-height: 0 !important; padding: 9px 16px; border-radius: 999px; background: var(--glass); color: var(--gink) !important; text-shadow: none !important; font: 700 17px 'Fredoka', 'Comic Neue', system-ui, sans-serif !important; box-shadow: 0 8px 20px rgba(0, 0, 0, .22); white-space: normal; text-align: center; }
html.inapp .hint:not(.on) { visibility: hidden; }
html.inapp .hint.on { animation: feelhint 2s ease-in-out infinite !important; }
@keyframes feelhint { 0%, 100% { transform: translateX(-50%); } 50% { transform: translate(-50%, -3px); } }
/* the story's cover and last card inside the app: the app's own font, soft buttons, no comic outlines */
html.inapp .cover .parents { display: none; }
html.inapp .ctx h1 { font-family: 'Fredoka', 'Comic Neue', system-ui, sans-serif; font-weight: 700; letter-spacing: 0; line-height: 1; text-shadow: 0 4px 22px rgba(0,0,0,.55); text-wrap: balance; }
html.inapp .ctx .kick { color: #ffc85a; }
html.inapp .cover .btn, html.inapp .endcard .btn { font-family: 'Fredoka', 'Comic Neue', system-ui, sans-serif; font-weight: 600; font-size: 20px; border: 0 !important; border-radius: 20px !important; padding: 17px 20px; }
html.inapp .cover .btn:active, html.inapp .endcard .btn:active { transform: scale(.97); }
html.inapp .cover .btn.main, html.inapp .endcard .btn.main, html.inapp #endcard .feelnext { background: linear-gradient(180deg, color-mix(in srgb, var(--feel) 82%, #fff), var(--feel)) !important; color: var(--feelink) !important; box-shadow: 0 12px 28px color-mix(in srgb, var(--feel) 45%, transparent) !important; }
html.inapp .cover .btn:not(.main), html.inapp .endcard .btn:not(.main):not(.feelnext) { background: rgba(255,255,255,.14) !important; color: #fff !important; box-shadow: inset 0 0 0 1px rgba(255,255,255,.32) !important; -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); }
html.inapp .cover .langs { display: none !important; }
html.inapp #readMe, html.inapp #readSelf { display: inline-flex; align-items: center; justify-content: center; gap: 10px; }
html.inapp #readMe::before, html.inapp #readSelf::before { content: ''; flex: none; width: 26px; height: 26px; background: currentColor; -webkit-mask: ${SPEAK} center/contain no-repeat; mask: ${SPEAK} center/contain no-repeat; }
html.inapp #readSelf::before { -webkit-mask-image: ${BOOK}; mask-image: ${BOOK}; }
html.inapp .hint.tap { display: inline-flex; align-items: center; gap: 8px; }
html.inapp .hint.tap::before { content: ''; flex: none; width: 24px; height: 24px; background: currentColor; -webkit-mask: ${HAND} center/contain no-repeat; mask: ${HAND} center/contain no-repeat; animation: feeltap 1.4s ease-in-out infinite; transform-origin: 50% 90%; }
@keyframes feeltap { 0%, 60%, 100% { transform: none; } 30% { transform: translateY(3px) scale(.86); } }
html.inapp .cover .langs button { font-family: 'Fredoka', 'Comic Neue', system-ui, sans-serif; font-weight: 500; }
html.inapp .endcard::before { background: rgba(28, 22, 34, .74) !important; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); }
html.inapp .endcard { color: #fff; }
html.inapp .fin { font-family: 'Fredoka', 'Comic Neue', system-ui, sans-serif !important; font-weight: 700; font-size: 52px !important; line-height: 1.05; color: #fff !important; -webkit-text-stroke: 0 !important; text-shadow: 0 6px 26px rgba(0,0,0,.35) !important; letter-spacing: 0; text-wrap: balance; }
html.inapp .fin::before { content: '★'; display: block; font-size: 44px; color: #ffc85a; margin-bottom: 6px; }
`;
document.head.append(css);

// the progress segments at the top: the pages already read are filled too
const dots = () => document.getElementById('dots');
const markPast = () => { const d = dots(); if (!d) return; let past = true; for (const i of d.children) { if (i.classList.contains('on')) past = false; i.classList.toggle('past', past); } };
if (inApp) { const top = () => { const h = document.querySelector('.foot .home'), r = document.getElementById('replay'), d = dots(); if (!h || document.querySelector('.feeltop')) return; const bar = document.createElement('div'); bar.className = 'feeltop'; bar.append(h, ...(d ? [d] : []), ...(r ? [r] : [])); document.body.append(bar); }; document.readyState === 'loading' ? addEventListener('DOMContentLoaded', top) : top(); }
{ const watch = () => { const d = dots(); if (d) new MutationObserver(markPast).observe(d, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }; document.readyState === 'loading' ? addEventListener('DOMContentLoaded', watch) : watch(); }

let lastTouch = performance.now(), lastNudge = 0;
addEventListener('pointerdown', (e) => { lastTouch = performance.now(); buzz(e.target.closest?.('button, a, .spot, .choice') ? 30 : 15); }, { capture: true });
setInterval(() => { // stuck for a while: the spots still to touch pulse
  const now = performance.now(); if (now - lastTouch < 10000 || now - lastNudge < 7000) return;
  const todo = document.querySelectorAll('#spots .spot:not(.done)'); if (!todo.length) return;
  lastNudge = now; for (const s of todo) { s.classList.remove('nudge'); void s.offsetWidth; s.classList.add('nudge'); }
}, 1000);

// a story left in the middle opens where the child stopped: the cover says so, with a way to start again
let restart = false;
const saved = () => { const p = read()[ID]; return p && p.at > 0 && p.of > 1 && p.at < p.of ? p : null; };
const RT = { fr: { kick: 'Reprendre', at: (a, n) => `Page ${a}/${n}`, again: 'Recommencer', fresh: 'Au début', go: 'C’est parti', back: (a) => `Page ${a}` },
  en: { kick: 'Continue', at: (a, n) => `Page ${a}/${n}`, again: 'Start over', fresh: 'From page 1', go: 'Here we go', back: (a) => `Page ${a}` } };
const ICO = {
  again: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M3.5 3.5v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
{ const banner = () => {
    const p = saved(), me = document.getElementById('readMe'); if (!p || !me || document.querySelector('.feelresume')) return;
    const box = document.createElement('div'); box.className = 'feelresume';
    const draw = () => {
      const L = RT[H.lang === 'en' ? 'en' : 'fr'], k = restart ? 0 : (p.at + 1) / p.of, C = 2 * Math.PI * 21;
      box.classList.toggle('fresh', restart);
      box.innerHTML = `<div class="fr-ring"><svg viewBox="0 0 52 52"><circle class="tr" cx="26" cy="26" r="21"/><circle class="pr" cx="26" cy="26" r="21" stroke-dasharray="${(C * k).toFixed(1)} ${C.toFixed(1)}"/></svg><span>${restart ? ICO.check : p.at + 1}</span></div>`
        + `<div class="fr-tx"><small>${restart ? L.go : L.kick}</small><b>${restart ? L.fresh : L.at(p.at + 1, p.of)}</b></div>`
        + `<button type="button" class="fr-btn">${restart ? ICO.back + L.back(p.at + 1) : ICO.again + L.again}</button>`;
      box.querySelector('button').onclick = (e) => { e.stopPropagation(); restart = !restart; buzz(30); draw(); };
    };
    draw(); me.before(box); new MutationObserver(draw).observe(H, { attributes: true, attributeFilter: ['lang'] });
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', banner) : banner(); }
css.textContent += `
.feelresume { display: flex; align-items: center; gap: 10px; margin: 0 0 4px; padding: 11px 11px 11px 11px; border-radius: 22px; color: #fff; font-family: 'Fredoka', 'Comic Neue', system-ui, sans-serif;
  background: linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,.04)), rgba(14,18,40,.38); -webkit-backdrop-filter: blur(16px) saturate(140%); backdrop-filter: blur(16px) saturate(140%);
  border: 1px solid rgba(255,255,255,.3); box-shadow: 0 14px 34px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.25); animation: frin .5s cubic-bezier(.34,1.56,.64,1) both; }
@keyframes frin { from { opacity: 0; transform: translateY(10px) scale(.97); } }
.fr-ring { position: relative; flex: none; width: 48px; height: 48px; }
.fr-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
.fr-ring .tr { fill: rgba(0,0,0,.25); stroke: rgba(255,255,255,.22); stroke-width: 5; }
.fr-ring .pr { fill: none; stroke: #ffd166; stroke-width: 5; stroke-linecap: round; transition: stroke-dasharray .6s cubic-bezier(.34,1.56,.64,1); filter: drop-shadow(0 0 6px rgba(255,209,102,.6)); }
.fr-ring span { position: absolute; inset: 0; display: grid; place-items: center; font-weight: 700; font-size: 19px; color: #fff; }
.fr-ring span svg { width: 22px; height: 22px; transform: none; color: #ffd166; }
.fr-tx { flex: 1; min-width: 0; text-align: left; line-height: 1.15; }
.fr-tx small { display: block; font-size: 12px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #ffd166; }
.fr-tx b { display: block; font-size: 19px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fr-btn { flex: none; display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 13px 0 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,.38); background: rgba(255,255,255,.12); color: #fff; font: 600 14px 'Fredoka', 'Comic Neue', system-ui, sans-serif; cursor: pointer; transition: background .2s, transform .15s; }
.fr-btn svg { width: 17px; height: 17px; }
.fr-btn:active { transform: scale(.95); background: rgba(255,255,255,.22); }
.feelresume.fresh .fr-btn { background: #ffd166; border-color: #ffd166; color: #2a1a05; }
@media (max-width: 360px) { .fr-tx b { font-size: 17px; } .fr-btn { padding: 0 11px 0 9px; font-size: 14px; } }
`;

const sounds = new Set(); const play0 = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () { sounds.add(this); return play0.apply(this, arguments); };
let sleepy = 0;
function sleep() {
  if (sleep.done) return; sleep.done = 1; for (const a of sounds) try { a.pause(); } catch {}
  const lang = document.documentElement.lang === 'en' ? 'en' : 'fr', o = document.createElement('div'); o.className = 'feeldodo'; o.innerHTML = `<span></span><b>${T[lang].gn}</b>`;
  document.body.append(o); requestAnimationFrame(() => requestAnimationFrame(() => o.classList.add('on')));
  setTimeout(() => location.replace('../app.html?app=1&nointro'), 2200);
}
if (inApp) setInterval(() => { const d = dodoGet(); if (!d || !d.until || Date.now() < d.until) return; if (d.mode === 'one') return sleep(); if (!sleepy) { sleepy = Date.now(); setTimeout(sleep, 60000); } }, 3000);
css.textContent += `
.feeldodo { position: fixed; inset: 0; z-index: 99; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px; background: radial-gradient(120% 80% at 50% 0%, #2c3277, #0b0e2c); color: #fff; opacity: 0; transition: opacity 1.2s; font: 700 34px 'Fredoka', 'Comic Neue', system-ui, sans-serif; }
.feeldodo.on { opacity: 1; } .feeldodo span { width: 90px; height: 90px; border-radius: 50%; box-shadow: -20px 10px 0 0 #ffd166; transform: rotate(-20deg) translateX(14px); }
.feeltalk { margin-top: 16px; max-width: 420px; width: 100%; text-align: left; color: #fff; font: 500 16px/1.4 'Fredoka', 'Comic Neue', system-ui, sans-serif; }
.feeltalk summary { list-style: none; cursor: pointer; text-align: center; padding: 10px 14px; border-radius: 999px; background: rgba(255,255,255,.1); box-shadow: inset 0 0 0 1px rgba(255,255,255,.25); font-weight: 600; }
.feeltalk summary::-webkit-details-marker { display: none; }
.feeltalk[open] { padding: 0 0 4px; } .feeltalk p { margin: 12px 4px 4px; opacity: .8; font-size: 15px; } .feeltalk ol { margin: 0; padding-left: 26px; } .feeltalk li { margin: 6px 0; }
`;
// the end of a story is a small party: confetti and a fanfare (the first time), a softer one when read again,
// and only slow golden stars, without sound, at bedtime
function party(first) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const bed = !!dodoGet(); let quiet = bed; try { quiet = quiet || localStorage.getItem('contes-sound') === '0'; } catch {}
  if (!quiet) try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const notes = first ? [523, 659, 784, 1047, 784, 1047] : [659, 784, 1047];
    notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + .05 + i * (first ? .11 : .1) + (first && i > 3 ? .08 : 0); o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + (i === notes.length - 1 ? .9 : .25)); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1); });
    setTimeout(() => ac.close(), 2500); } catch {}
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = innerWidth * devicePixelRatio, Hh = c.height = innerHeight * devicePixelRatio, k = devicePixelRatio;
  c.className = 'feelparty'; document.body.append(c);
  const COL = bed ? ['#ffd166', '#ffe9a8', '#fff'] : ['#e9694a', '#f3b33d', '#4fa98a', '#5b7fd6', '#ff9ec4', '#ffd166'];
  const n = bed ? 36 : first ? 150 : 60, P = Array.from({ length: n }, (_, i) => bed
    ? { x: Math.random() * W, y: -Math.random() * Hh * .6, vx: (Math.random() - .5) * .4 * k, vy: (.6 + Math.random() * .8) * k, r: (3 + Math.random() * 4) * k, a: 0, va: .02, c: COL[i % 3], star: 1 }
    : { x: W / 2 + (Math.random() - .5) * W * .3, y: Hh * .62, vx: (Math.random() - .5) * 16 * k, vy: -(10 + Math.random() * 14) * k, r: (4 + Math.random() * 5) * k, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: COL[i % COL.length] });
  const t0 = performance.now(), dur = bed ? 5000 : 3400;
  const star = (r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } x.closePath(); x.fill(); };
  (function f(now) { const e = now - t0; x.clearRect(0, 0, W, Hh); x.globalAlpha = Math.min(1, Math.max(0, (dur - e) / 700));
    for (const p of P) { if (!p.star) { p.vy += .45 * k; p.vx *= .985; p.vy *= .985; } p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c;
      if (p.star) star(p.r); else x.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9); x.restore(); }
    if (e < dur) requestAnimationFrame(f); else c.remove(); })(t0);
}
css.textContent += `
/* class mode: on a big screen the group cue is large, says "all together", and the pointer hides */
html.classe .hint.on { font-size: clamp(20px, 2.6vw, 40px) !important; padding: .5em 1.1em !important; max-width: 80vw; }
html.classe .hint.on:not(.tap)::before { content: '👐 TOUS ENSEMBLE'; display: block; margin-bottom: .2em; font-size: .55em; letter-spacing: .14em; color: var(--feel); }
html[lang=en].classe .hint.on:not(.tap)::before { content: '👐 ALL TOGETHER'; }
html.classe.idle, html.classe.idle * { cursor: none !important; }
/* no dock on the big screen (a click, Space or a presentation remote moves on): the picture takes the height */
html.classe .foot, html.classe .keys { display: none !important; }
html.classe .page { padding: 58px 8px 84px !important; }
html.classe .hint { bottom: 14px !important; }
html.classe .hint.on { flex-direction: column; gap: 0; }
html.classe .feeltalk { max-width: 760px; font-size: clamp(16px, 1.7vw, 26px); } html.classe .feeltalk summary { font-size: .9em; }
html.classe .feelhome { position: fixed; right: 3vw; bottom: 4vh; z-index: 30; flex-direction: column; text-align: center; gap: 10px; max-width: min(300px, 26vw); margin: 0; font-size: clamp(13px, 1.2vw, 18px); box-shadow: 0 16px 40px rgba(0,0,0,.4); } html.classe .feelhome img { width: clamp(120px, 15vw, 230px); height: auto; } html.classe .feelhome b { font-size: 1.35em; }
.feelhome { display: flex; align-items: center; gap: 18px; margin-top: 18px; max-width: 520px; padding: 14px; border-radius: 22px; background: #fff; color: #22284c; text-align: left; font: 500 16px/1.35 'Fredoka', 'Comic Neue', system-ui, sans-serif; }
.feelhome img { flex: none; width: 132px; height: 132px; } .feelhome b { display: block; font-size: 22px; margin-bottom: 4px; }
html.classe .endcard { overflow-y: auto; justify-content: flex-start; padding-top: 4vh; }
`;
css.textContent += `.feelparty { position: fixed; inset: 0; width: 100%; height: 100%; z-index: 98; pointer-events: none; }`;
// ---- class mode: the whole class moves the story. Each act gets an instruction for a group (a gesture with a
// sound), and the computer's microphone listens to the room: clapping, shouting or blowing fills a meter (or, for the
// calm moments, silence does); when it is full the act moves on as if Space was pressed. Only the sound level is read:
// nothing is recorded or sent. The leader can always press Space instead.
const G = (fr, en, mode = 'loud') => ({ fr, en, mode });
const COUNT = G('Comptez tous ensemble, à voix haute !', 'Count out loud, all together!');
const HELLO = G('Dites bonjour tous ensemble, très fort !', 'Say hello all together, loud!');
const TRACE = G('Tracez le chemin en l’air avec le doigt… et tapez des pieds !', 'Trace the way in the air with your finger… and stamp your feet!');
const DRIVE = G('Tenez le volant… « vroum vroum ! »', 'Hold the wheel… “vroom vroom!”');
const LOOK = G('Faites des jumelles avec vos mains… cherchez… et criez « là ! »', 'Make binoculars with your hands… look… and shout “there!”');
const HUSH = G('Chut… silence complet !', 'Shh… total silence!', 'quiet');
const LAND = G('Comptez ensemble : 3, 2, 1… on se pose !', 'Count together: 3, 2, 1… landing!');
const GROUP = {
  count: COUNT, moons: COUNT, taps: G('Tapez tous dans vos mains, en rythme !', 'Everybody clap, in rhythm!'),
  lots: G('Secouez le pot imaginaire… « chik chik chik ! »', 'Shake the pretend pot… “chik chik chik!”'),
  drop: G('Portez-les tous ensemble : 1, 2, 3, hop !', 'Carry them together: 1, 2, 3, hop!'), feed: G('Donnez-leur à manger : « miam miam ! »', 'Feed them: “yum yum!”'),
  pairs: G('Faites monter les animaux : imitez leurs cris !', 'Bring the animals in: make their sounds!'),
  heart: G('Main sur le cœur… chut, silence complet', 'Hand on your heart… shh, total silence', 'quiet'), still: G('Ne bougez plus… chut !', 'Freeze… shh!', 'quiet'),
  quiet: HUSH, silent: HUSH, lamp: G('Chut… on cherche dans le noir, sans un bruit', 'Shh… we search in the dark, without a sound', 'quiet'),
  rock: G('Bercez le bébé dans vos bras… tout doucement, chut', 'Rock the baby in your arms… gently, shh', 'quiet'),
  swaddle: G('Emmaillotez le bébé… tout doucement, chut', 'Swaddle the baby… gently, shh', 'quiet'),
  hello: HELLO, greet: HELLO, ask: G('Demandez-le tous ensemble, très fort !', 'Ask it all together, loud!'),
  sounds: G('Appelez-les tous ensemble : « ohé ! »', 'Call them all together: “hey!”'),
  shout: G('Criez tous ensemble, très fort !', 'Shout all together, loud!'), stopstar: G('Criez « STOP ! » tous ensemble !', 'Shout “STOP!” all together!'),
  paint: G('Peignez dans l’air avec vos mains… « fchhh ! »', 'Paint in the air with your hands… “fshhh!”'), rub: G('Frottez vos mains très vite… « chhhh ! »', 'Rub your hands really fast… “shhhh!”'),
  path: TRACE, trace: TRACE, walk: G('Marchez sur place en tapant des pieds !', 'Walk on the spot, stamping your feet!'),
  row: G('Ramez tous ensemble : « oh hisse ! »', 'Row all together: “heave ho!”'), steer: DRIVE, drive: DRIVE, wheels: DRIVE,
  fly: G('Battez des ailes… « fouuuu ! »', 'Flap your wings… “whoosh!”'), leap: G('Sautez sur place tous ensemble !', 'Jump on the spot, all together!'), jump: G('Sautez sur place tous ensemble !', 'Jump on the spot, all together!'),
  blow: G('Soufflez tous très fort !', 'Everybody blow really hard!'), storm: G('Faites la tempête : « wouuuuh ! »', 'Make the storm: “woooosh!”'), rain: G('Tapotez vos genoux comme la pluie !', 'Pat your knees like the rain!'),
  loupe: G('Cherchez avec les yeux… et criez « trouvé ! »', 'Look with your eyes… and shout “found it!”'), binocs: LOOK, scope: LOOK,
  skyfind: G('Montrez l’étoile du doigt et criez « là ! »', 'Point at the star and shout “there!”'), portal: G('Comptez ensemble : 3, 2, 1… partez !', 'Count together: 3, 2, 1… go!'),
  carnet: G('Applaudissez !', 'Applause!'), stamp: G('Applaudissez !', 'Applause!'), grow: G('Levez-vous doucement comme la plante, en tapant des mains !', 'Rise slowly like the plant, clapping your hands!'),
  lights: G('Allumez la ville : tapez dans vos mains !', 'Light up the city: clap your hands!'), fish: G('Nagez avec les bras… « splash ! »', 'Swim with your arms… “splash!”'),
  release: G('Ouvrez les mains… « envole-toi ! »', 'Open your hands… “fly away!”'), landing: LAND, retro: LAND, press: G('Poussez tous ensemble : « hop ! »', 'Push all together: “hop!”'),
  choice: G('Votez à main levée ! Le moniteur clique sur le choix de la classe.', 'Vote with your hands up! The leader clicks the class’s choice.', 'vote'),
};
const GDEF = G('Tapez tous dans vos mains !', 'Everybody clap your hands!');
const GT = { fr: { all: '👐 TOUS ENSEMBLE', loud: ['👏 Plus fort !', '👏 Encore !', '🎉 Bravo !'], quiet: ['🤫 Chut…', '🤫 Encore un peu…', '🎉 Bravo !'], nomic: 'Le moniteur avance avec Espace' },
  en: { all: '👐 ALL TOGETHER', loud: ['👏 Louder!', '👏 Keep going!', '🎉 Well done!'], quiet: ['🤫 Shh…', '🤫 A little more…', '🎉 Well done!'], nomic: 'The leader moves on with Space' } };
let mic = null; // null: not asked yet, false: refused or missing
async function micOn() {
  if (mic !== null || !classe) return; mic = false;
  try { const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } });
    const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(st).connect(an);
    mic = { an, buf: new Float32Array(an.fftSize) }; if (gbox) groupShow(gkind); } catch { mic = false; }
}
const level = () => { mic.an.getFloatTimeDomainData(mic.buf); let q = 0; for (const v of mic.buf) q += v * v; return Math.sqrt(q / mic.buf.length); };
// a short press for the lively acts; the calm ones (hold still, keep the secret) need Space held, like a finger kept on the screen
const press = (hold = 80) => { dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); setTimeout(() => dispatchEvent(new KeyboardEvent('keyup', { key: ' ', bubbles: true })), hold); };
const gstack = []; let gbox = null, gkind = '', graf = 0;
function groupShow(kind) {
  gkind = kind; const g = GROUP[kind] || GDEF, lang = H.lang === 'en' ? 'en' : 'fr', L = GT[lang]; cancelAnimationFrame(graf);
  if (!gbox) { gbox = document.createElement('div'); gbox.className = 'feelgroup'; document.body.append(gbox); }
  const meter = g.mode !== 'vote' && mic;
  gbox.className = 'feelgroup ' + g.mode;
  gbox.innerHTML = `<small>${L.all}</small><b>${g[lang]}</b><span class="sub"></span>${meter ? '<div class="gm"><i></i><em></em></div>' : g.mode === 'vote' ? '' : `<span class="nomic">${L.nomic}</span>`}`;
  H.classList.add('grouping');
  setTimeout(() => { const h = document.getElementById('hint'); if (gbox && h && h.textContent && !h.classList.contains('tap')) gbox.querySelector('.sub').textContent = h.textContent; }, 400);
  if (!meter) return;
  const fill = gbox.querySelector('.gm i'), lab = gbox.querySelector('.gm em'), t0 = performance.now(), cal = [];
  let p = 0, last = t0, base = 0.01, rest = 0, rounds = 0;
  const tick = (now) => {
    const dt = Math.min(64, now - last); last = now; const v = level();
    if (now - t0 < 1400) { cal.push(v); if (now - t0 > 700) base = Math.min(0.03, cal.slice().sort((a, b) => a - b)[cal.length >> 1]); }
    else if (now < rest) {}
    else if (g.mode === 'quiet') { if (v < Math.max(0.02, base * 1.4)) p += dt / 3200; else p = Math.max(0, p - dt / 700); }
    else { const thr = Math.max(0.045, base * 2.4); if (v > thr) p += (dt / 1700) * Math.min(2, v / thr); else p = Math.max(0, p - dt / 5000); }
    if (p >= 1) { const hold = g.mode === 'quiet' ? 3600 : 80; p = 0; rounds++; rest = now + hold + 1500; gbox.classList.remove('win'); void gbox.offsetWidth; gbox.classList.add('win'); buzz([60, 40, 90]); press(hold); }
    fill.style.width = (p * 100).toFixed(1) + '%';
    lab.textContent = now < rest ? L[g.mode === 'quiet' ? 'quiet' : 'loud'][2] : L[g.mode === 'quiet' ? 'quiet' : 'loud'][rounds ? 1 : 0];
    graf = requestAnimationFrame(tick);
  };
  graf = requestAnimationFrame(tick);
}
function groupHide() { cancelAnimationFrame(graf); gbox?.remove(); gbox = null; H.classList.remove('grouping'); }
css.textContent += `
html.classe.grouping .hint:not(.tap) { display: none !important; }
.feelgroup { position: fixed; left: 50%; bottom: 14px; z-index: 40; translate: -50% 0; width: min(880px, 92vw); padding: 14px 26px 18px; border-radius: 28px; text-align: center; color: #fff;
  background: rgba(20, 24, 60, .86); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); box-shadow: 0 18px 50px rgba(0,0,0,.45); font-family: 'Fredoka', 'Comic Neue', system-ui, sans-serif; animation: gin .45s cubic-bezier(.34,1.56,.64,1) both; }
@keyframes gin { from { opacity: 0; transform: translateY(20px) scale(.96); } }
.feelgroup small { display: block; font-size: clamp(13px, 1.3vw, 19px); font-weight: 700; letter-spacing: .14em; color: #ffd166; }
.feelgroup b { display: block; margin: 4px 0 2px; font-size: clamp(24px, 3vw, 46px); line-height: 1.12; font-weight: 700; text-wrap: balance; }
.feelgroup .sub { display: block; font-size: clamp(13px, 1.2vw, 18px); opacity: .7; min-height: 1.2em; }
.feelgroup .nomic { display: block; margin-top: 6px; font-size: clamp(13px, 1.2vw, 18px); opacity: .75; }
.feelgroup .gm { position: relative; height: clamp(30px, 3.6vw, 48px); margin-top: 12px; border-radius: 999px; background: rgba(255,255,255,.14); overflow: hidden; }
.feelgroup .gm i { position: absolute; inset: 0 auto 0 0; width: 0; border-radius: inherit; background: linear-gradient(90deg, #e9694a, #ffd166); transition: width .12s linear; }
.feelgroup.quiet .gm i { background: linear-gradient(90deg, #5b7fd6, #a9c4ff); }
.feelgroup .gm em { position: absolute; inset: 0; display: grid; place-items: center; font-style: normal; font-weight: 700; font-size: clamp(16px, 1.8vw, 26px); text-shadow: 0 1px 6px rgba(0,0,0,.5); }
.feelgroup.win { animation: gwin .6s ease; } @keyframes gwin { 30% { transform: scale(1.05); box-shadow: 0 0 0 6px #ffd166, 0 18px 50px rgba(0,0,0,.45); } }
/* on a landscape screen the cue sits beside the picture, never over it (the act's objects are often at the bottom) */
@media (min-aspect-ratio: 5/4) { .feelgroup { left: auto; right: 3vw; bottom: auto; top: 50%; translate: 0 -50%; width: min(460px, calc(50vw - 24vh - 40px)); padding: 22px 24px 24px; } }
`;

// ---------------------------------------------------------------- TV layout (a phone turned sideways, cast to a TV)
// The comics are drawn upright, so on a wide screen the picture takes the whole height in the middle, the narration
// moves to its left in big type (a live copy of the caption, its words still light up as they are read), and the
// buttons go to its right. The width of the two side columns follows the real width of the picture.
const TVQ = matchMedia('(orientation: landscape) and (min-aspect-ratio: 4/3)');
css.textContent += `
.feelside { display: none; }
@media (orientation: landscape) and (min-aspect-ratio: 4/3) {
  :root { --side: var(--sidew, calc(50vw - 28.2vh - 40px)); }
  .page, html.inapp .page, html.classe .page { padding: calc(env(safe-area-inset-top) + 10px) 8px calc(env(safe-area-inset-bottom) + 10px) !important; justify-content: center !important; }
  .layer .cap { display: none !important; }
  .feelside { display: block; position: absolute; left: max(14px, env(safe-area-inset-left)); top: 50%; z-index: 7; width: var(--side); max-height: 78vh; overflow: hidden; box-sizing: border-box;
    padding: .5em .75em; border: 3px solid #121212; border-radius: 12px; background: #fff3b8; color: #121212; box-shadow: 4px 5px 0 rgba(0, 0, 0, .35);
    font: 400 clamp(16px, 5.2vh, 42px)/1.3 'Comic Neue', 'Comic Sans MS', system-ui, sans-serif; text-wrap: pretty;
    opacity: 0; transform: translateY(-46%); transition: opacity .35s, transform .35s; pointer-events: none; }
  .feelside.on { opacity: 1; transform: translateY(-50%); }
  .feelside span { border-radius: 6px; transition: background .08s; } .feelside span.on { background: #ffc94a; box-shadow: 0 0 0 2px #ffc94a; }
  html.inapp .feelside { border: 0; border-radius: 22px; background: var(--glass); color: var(--gink); box-shadow: 0 16px 36px rgba(0, 0, 0, .28); font-family: 'Fredoka', 'Comic Neue', system-ui, sans-serif; font-weight: 500; }
  html.inapp .feelside span.on { background: var(--feel); color: var(--feelink); box-shadow: 0 0 0 3px var(--feel); }
  .bubble { font-size: clamp(12px, 3.5vh, 26px) !important; max-width: 88% !important; padding: .4em .7em !important; border-width: 2px !important; }
  .choice { font-size: clamp(13px, 3.8vh, 26px) !important; padding: .5em .7em !important; }
  .pow { font-size: clamp(24px, 8vh, 64px) !important; }
  .keys { display: none !important; }
  .hint, html.inapp .hint, html.classe .hint { position: absolute !important; left: max(14px, env(safe-area-inset-left)) !important; right: auto !important; bottom: calc(env(safe-area-inset-bottom) + 12px) !important; top: auto !important;
    transform: none !important; width: auto !important; max-width: var(--side) !important; text-align: left !important; z-index: 19; }
  .hint.on, html.inapp .hint.on { animation: feelhintL 2s ease-in-out infinite !important; }
  /* the website's reader: its buttons to the right of the picture */
  html:not(.inapp):not(.classe) .foot { position: absolute; right: max(14px, env(safe-area-inset-right)); bottom: calc(env(safe-area-inset-bottom) + 12px); width: var(--side) !important; max-width: 340px; flex-wrap: wrap; justify-content: flex-end; row-gap: 12px; }
  html:not(.inapp):not(.classe) .foot .dots { flex: 1 0 100%; order: -1; flex-wrap: wrap; }
  /* the app's reader: the top bar and the dock both in the right column */
  html.inapp .feeltop { left: auto; right: max(12px, env(safe-area-inset-right)); width: var(--side); max-width: 340px; }
  html.inapp .foot { left: auto !important; right: max(12px, env(safe-area-inset-right)) !important; width: var(--side) !important; max-width: 340px; height: 68px; padding: 8px 10px; margin: 0 !important; }
  html.inapp .foot #prev { width: 50px; height: 50px; } html.inapp .foot #next { height: 50px !important; }
  html.inapp .foot #next::after { font-size: 19px; }
  .feelgroup { width: min(460px, var(--side)) !important; }
  /* the cover: the picture on the left, the title and buttons on the right */
  .cover { justify-content: center !important; }
  .cimg::after { background: linear-gradient(90deg, rgba(0, 0, 0, 0) 32%, rgba(0, 0, 0, .55) 55%, rgba(0, 0, 0, .78)) !important; }
  .ctx { margin: 0 0 0 auto !important; width: min(48vw, 460px) !important; max-width: none !important; padding: 12px max(24px, env(safe-area-inset-right)) 12px 12px !important; gap: 8px !important; max-height: 100vh; overflow-y: auto; }
  .ctx h1 { font-size: clamp(28px, 10vh, 64px) !important; margin-bottom: 4px !important; }
  .cover .btn { padding: 11px 16px !important; font-size: clamp(16px, 4.4vh, 20px) !important; }
  .endcard { max-width: min(560px, 92vw) !important; justify-content: flex-start !important; overflow-y: auto; padding-top: 4vh !important; }
  .fin { font-size: clamp(48px, 16vh, 96px) !important; margin-bottom: 0 !important; }
}
@keyframes feelhintL { 0%, 100% { translate: 0 0; } 50% { translate: 0 -3px; } }
`;
/* ---------------- Gouache, the app's look since 1.8 (chosen 2026-11-30, over a coral gradient and comic outlines
   that every generated app has): the buttons, captions and bubbles are painted in the same medium as the pictures.
   The swatches in ../ui/ are SVG images drawn once at the element's real size; the app since 1.8, the website too since the same day. */
css.textContent += `
@font-face { font-family: 'Andika'; font-weight: 400; src: url(../fonts/andika-400.woff2) format('woff2'); font-display: swap; }
@font-face { font-family: 'Andika'; font-weight: 700; src: url(../fonts/andika-700.woff2) format('woff2'); font-display: swap; }
@font-face { font-family: 'Fraunces'; font-weight: 600 800; src: url(../fonts/fraunces.woff2) format('woff2'); font-display: swap; }
html { --gt: 'Fraunces', Georgia, serif; --gu: 'Andika', system-ui, sans-serif; --comic: var(--gu) !important; --pow: var(--gt) !important; }
html.inapp { --gink: #22284c; --gsw: url(../ui/sw-paper.svg); --gdimsw: url(../ui/sw-dim.svg); }
html.inapp[data-tone=night] { --gink: #f5f3ff; --gsw: url(../ui/sw-night.svg); --gdimsw: url(../ui/sw-mist.svg); }
html.inapp[data-tone=day] body { background: radial-gradient(circle at 10% 0%, #f7d9bd 0, rgba(247, 217, 189, 0) 38%), #f4ecdf !important; }
html .panel { border: 0 !important; border-radius: 6px !important; box-shadow: 0 18px 44px rgba(0, 0, 0, .35) !important; }
/* the narration: a torn strip of watercolour paper, navy ink, no outline */
html .cap, html .feelside { background: url(../ui/sw-paper.svg) 0 0 / 100% 100% no-repeat !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important;
  filter: drop-shadow(0 6px 9px rgba(40, 25, 10, .3)); color: #22284c !important; font-family: var(--gu) !important; font-weight: 400 !important; }
html .cap { padding: 14px 18px !important; font-size: clamp(16px, 4.3vw, 21px) !important; line-height: 1.38 !important; }
html .feelside { padding: .7em 1em !important; font-size: clamp(15px, 4.3vh, 42px) !important; line-height: 1.3 !important; }
html .bubble { background: url(../ui/sw-bubble.svg) 0 0 / 100% 100% no-repeat !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important;
  filter: drop-shadow(0 5px 8px rgba(40, 25, 10, .28)); color: #22284c !important; padding: 12px 18px !important; font-weight: 700 !important; }
html .bubble.angel, html .bubble.choir { filter: drop-shadow(0 0 12px rgba(255, 214, 110, .95)); }
html .tail path { fill: #fbf6ec !important; stroke: none !important; }
/* the word being read: a stroke of ochre paint under it, not a yellow box */
html .cap span.on, html .bubble span.on, html .feelside span.on { background: linear-gradient(176deg, rgba(217, 154, 43, 0) 44%, rgba(217, 154, 43, .78) 48%, rgba(217, 154, 43, .62) 92%, rgba(217, 154, 43, 0) 95%) !important;
  box-shadow: none !important; color: #22284c !important; border-radius: 2px !important; }
html .bubble .more, html .cap .more { color: #c4462b !important; opacity: 1; }
/* what to touch on the picture: an ochre swatch */
html .choice { background: url(../ui/sw-oc.svg) 0 0 / 100% 100% no-repeat !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important;
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, .35)); color: #22284c !important; font-family: var(--gt) !important; font-weight: 700 !important; padding: 14px 20px !important; }
/* the dock: no glass bar, painted buttons; "next" turns vermilion when it is time */
html.inapp .foot { background: none !important; border: 0 !important; box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
html.inapp .foot #prev, html.inapp .foot #next { background: var(--gsw) 0 0 / 100% 100% no-repeat !important; border-radius: 0 !important; color: var(--gink) !important; filter: drop-shadow(0 4px 8px rgba(0, 0, 0, .22)); }
html.inapp .foot #next:not(.on) { opacity: .62 !important; }
html.inapp .foot #next.on { background: url(../ui/sw-ve.svg) 0 0 / 100% 100% no-repeat !important; color: #fff8ec !important; box-shadow: none !important; filter: drop-shadow(0 8px 12px rgba(120, 30, 10, .35)); }
html.inapp .foot #next::after { font-family: var(--gt) !important; font-weight: 700 !important; }
html.inapp .feeltop .home, html.inapp .feeltop #replay { background: var(--gsw) 0 0 / 100% 100% no-repeat !important; border-radius: 0 !important; box-shadow: none !important; filter: drop-shadow(0 4px 8px rgba(0, 0, 0, .25)); }
html.inapp .feeltop #replay.busy { background: url(../ui/sw-ve.svg) 0 0 / 100% 100% no-repeat !important; } html.inapp .feeltop #replay.busy svg { fill: #fff8ec; stroke: #fff8ec; }
html.inapp .hint { background: var(--gsw) 0 0 / 100% 100% no-repeat !important; border-radius: 0 !important; box-shadow: none !important; filter: drop-shadow(0 4px 8px rgba(0, 0, 0, .25));
  color: var(--gink) !important; font-family: var(--gt) !important; font-weight: 700 !important; padding: 11px 22px !important; }
/* sound words and labels drawn on the pictures: the book's title face, no comic stroke */
html .pow, html .fin, html .phase, html .heights b { -webkit-text-stroke: 0 !important; font-weight: 800 !important; letter-spacing: 0 !important; }
html .pow { color: #f3c25a !important; text-shadow: 0 3px 0 rgba(34, 40, 76, .6), 0 0 22px rgba(0, 0, 0, .4) !important; }
html .phase, html .heights b { text-shadow: 0 2px 0 rgba(34, 40, 76, .6), 0 0 10px rgba(0, 0, 0, .4) !important; }
html .maplabel, html .parch b { font-family: var(--gt) !important; font-weight: 700 !important; letter-spacing: 0 !important; }
/* cover and last card */
html .ctx h1, html .fin { font-family: var(--gt) !important; font-weight: 800 !important; letter-spacing: -.01em !important; }
html .ctx .kick { color: #f0b54a; }
html .btn { font-family: var(--gt) !important; font-weight: 700 !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
html .btn.main, html #endcard .feelnext { background: url(../ui/sw-ve.svg) 0 0 / 100% 100% no-repeat !important; color: #fff8ec !important; filter: drop-shadow(0 8px 14px rgba(0, 0, 0, .35)); }
html .btn:not(.main):not(.feelnext) { background: url(../ui/sw-mist.svg) 0 0 / 100% 100% no-repeat !important; color: #fff8ec !important; }
html .feelpick { background: url(../ui/sw-ve.svg) 0 0 / 100% 100% no-repeat !important; border-radius: 0 !important; box-shadow: none !important; filter: drop-shadow(0 14px 24px rgba(0, 0, 0, .45)); color: #fff8ec !important; font-family: var(--gt) !important; padding: 18px 30px !important; }
html .feelsticker, html .feeldodo b, html .feeltalk summary, html .fr-btn, html .fr-tx b { font-family: var(--gt) !important; font-weight: 700 !important; }
html .feelresume, html .feeltalk, html .feelhome { font-family: var(--gu) !important; }
html .feelresume.fresh .fr-btn { background: url(../ui/sw-oc.svg) 0 0 / 100% 100% no-repeat !important; border: 0 !important; border-radius: 0 !important; color: #22284c !important; }
/* the website's reader: round painted buttons under the picture, the hint in the title face */
html:not(.inapp) .foot .home, html:not(.inapp) .foot .prev, html:not(.inapp) .foot .replay, html:not(.inapp) .foot .next { border: 0 !important; border-radius: 0 !important; box-shadow: none !important;
  background: url(../ui/ci-mist.svg) 0 0 / 100% 100% no-repeat !important; color: #fff8ec !important; }
html:not(.inapp) .foot .replay svg { fill: #fff8ec; stroke: #fff8ec; }
html:not(.inapp) .foot .next.on, html:not(.inapp) .foot .replay.busy { background-image: url(../ui/ci-ve.svg) !important; filter: drop-shadow(0 6px 10px rgba(120, 30, 10, .4)); }
html:not(.inapp) .dots i.on { background: #c4462b !important; }
html:not(.inapp) .hint { font-family: var(--gt) !important; color: #f0b54a !important; }
html:not(.inapp) .langs button { font-family: var(--gt); border: 0 !important; border-radius: 0 !important; background: url(../ui/sw-mist.svg) 0 0 / 100% 100% no-repeat !important; color: #fff8ec !important; opacity: .85; }
html:not(.inapp) .langs button.on { background-image: url(../ui/sw-ve.svg) !important; opacity: 1; }
`;
function tvSide() {
  const page = document.getElementById('page'), layer = document.getElementById('layer'), panel = document.getElementById('panel');
  if (!page || !layer || !panel) return;
  const side = document.createElement('div'); side.className = 'feelside'; side.setAttribute('aria-hidden', 'true'); page.append(side);
  // the copy follows the caption on the picture: same words, same lit word, gone when it goes
  const sync = () => { const cap = [...layer.querySelectorAll('.cap')].filter((c) => !c.classList.contains('gone')).pop();
    if (!cap) { side.classList.remove('on'); return; } if (side.innerHTML !== cap.innerHTML) side.innerHTML = cap.innerHTML; side.classList.add('on'); };
  new MutationObserver(sync).observe(layer, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  // the side columns are as wide as the space the picture leaves (offsetWidth: the page turn tilts the panel, its drawn box is narrower)
  const width = () => { const w = (innerWidth - panel.offsetWidth) / 2 - 34; H.style.setProperty('--sidew', Math.max(150, Math.round(w)) + 'px'); };
  new ResizeObserver(width).observe(panel); addEventListener('resize', width); width();
}
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', tvSide) : tvSide();

export const feel = {
  // the left-right tilt of the phone as the child sees it, upright or turned sideways (the games that tilt use it)
  tilt(e) { const o = screen.orientation?.angle ?? (typeof orientation === 'number' ? orientation : 0); const a = ((o % 360) + 360) % 360;
    return a === 90 ? e.beta : a === 270 ? -e.beta : a === 180 ? -e.gamma : e.gamma; },
  // the page to open on: where the child stopped, unless they asked to start again
  // class mode: each story hands its acts over once; every act then shows the group instruction while it runs
  wrapActs(acts) {
    if (!classe || acts.__group) return; acts.__group = 1;
    for (const k of Object.keys(acts)) { const f = acts[k]; if (typeof f !== 'function' || k === 'seq' || k === 'swap') continue;
      acts[k] = function () { const r = f.apply(this, arguments); gstack.push(k); groupShow(k);
        Promise.resolve(r).finally(() => { const i = gstack.lastIndexOf(k); if (i >= 0) gstack.splice(i, 1); gstack.length ? groupShow(gstack[gstack.length - 1]) : groupHide(); }); return r; }; }
  },
  resume(panels) { const p = saved(); return !restart && p && p.at < panels.length ? p.at : 0; },
  sfx(n) { if (!QUIET.test(n)) buzz(HAPPY.test(n) ? [45, 60, 70] : 30); },
  page(i, n) { const all = read(), p = all[ID] || {}; p.at = i; p.of = n; p.t = Date.now(); all[ID] = p; write(all); if (sleepy) sleep(); },
  end(lang) {
    const all = read(), p = all[ID] || {}, first = !p.done; p.done = (p.done || 0) + 1; p.at = 0; p.t = Date.now(); all[ID] = p; write(all); buzz([60, 80, 60, 80, 120]);
    const L = T[lang] || T.fr, card = document.getElementById('endcard'); if (inApp) party(first);
    if (first) { // the first time: a sticker for the album (the story's own picture)
      const img = document.querySelector('#panel img.art, .cover img, img')?.getAttribute('src');
      const s = document.createElement('div'); s.className = 'feelsticker'; s.innerHTML = `<i style="background-image:url(${img || ''})"></i>${L.sticker}`;
      document.body.append(s); requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('on'))); setTimeout(() => { s.classList.remove('on'); setTimeout(() => s.remove(), 700); }, 2600);
    }
    const d = inApp && dodoGet(); if (d && d.mode === 'one' && !d.until) { d.until = Date.now() + 20000; dodoSet(d); }
    const X = inApp && LEARN[ID]?.[lang];
    if (X && card && !card.querySelector('.feeltalk')) {
      const b = document.createElement('details'); b.className = 'feeltalk';
      b.innerHTML = `<summary>💬 ${classe ? L.talkC : L.talk}</summary><p>${classe ? L.talkCS : L.talkS}</p><ol>${X.talk.map((q) => `<li>${q}</li>`).join('')}</ol>`; card.append(b);
      if (classe) { b.open = true; const q = document.createElement('div'); q.className = 'feelhome'; q.innerHTML = `<img src="../qr/${ID}.svg" alt=""><div><b>${L.home}</b><span>${L.homeS}</span></div>`; card.append(q); }
    }
    const nx = d ? null : NEXT[ID];
    if (nx && card && !card.querySelector('.feelnext')) {
      const a = document.createElement('a'); a.className = 'btn main feelnext'; a.href = `../${nx}/?lang=${lang}`; a.textContent = `${L.next} →`;
      (card.querySelector('.btn.main') || card.lastElementChild)?.before(a);
    }
  },
};
// the child picks a path: make it plain which one (the button, and the choice written big), then go on
export function picked(btn) {
  btn.classList.add('picked'); for (const b of btn.parentNode.querySelectorAll('.choice')) if (b !== btn) b.classList.add('unpicked');
  buzz([60, 50, 90]);
  const lab = document.createElement('div'); lab.className = 'feelpick'; lab.innerHTML = `✓ ${btn.textContent}`;
  document.body.append(lab); requestAnimationFrame(() => requestAnimationFrame(() => lab.classList.add('on')));
  return new Promise((r) => setTimeout(() => { lab.classList.remove('on'); setTimeout(() => lab.remove(), 400); r(); }, 1400));
}
