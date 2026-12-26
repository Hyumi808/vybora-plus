/* VYBORA app — runs entirely in the visitor's browser.
   No accounts, no tracking, no server. Results stay on the visitor's device. */
(() => {
'use strict';

const CFG = window.VYBORA_CONFIG || {};
const K = window.VYBORA_CONTENT;
const VERSION = '2.1.0';
const SANS = '"Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
const SYM = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji","Segoe UI Symbol","Apple Symbols","Noto Sans Symbols 2","Noto Sans Symbols","DejaVu Sans",sans-serif';
const $ = (s, r = document) => r.querySelector(s);

/* ---------------- storage ---------------- */
const store = {
  get(k, d = null) { try { const v = localStorage.getItem('vybora.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('vybora.' + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
  del(k) { try { localStorage.removeItem('vybora.' + k); } catch (e) { /* ignore */ } },
  clearAll() { try { Object.keys(localStorage).filter(k => k.startsWith('vybora.')).forEach(k => localStorage.removeItem(k)); } catch (e) { /* ignore */ } }
};
const sess = {
  get(k) { try { return sessionStorage.getItem('vybora.' + k); } catch (e) { return null; } },
  set(k, v) { try { sessionStorage.setItem('vybora.' + k, v); } catch (e) { /* ignore */ } }
};

/* ---------------- helpers ---------------- */
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'style') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, String(v));
    }
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
const safeName = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20);
const safeUrl = u => { const s = String(u || '').trim(); return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : ''; };
const pad2 = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const fmtDate = sec => new Date(sec * 1000).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function hash32(str) { let x = 2166136261; for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pick = (arr, r) => arr[Math.floor(r() * arr.length)];
function shuffled(n) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function randomCode(len) { const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const b = new Uint8Array(len); crypto.getRandomValues(b); return Array.from(b, x => abc[x % abc.length]).join(''); }
const b64u = {
  enc(bytes) { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  dec(str) {
    if (!/^[A-Za-z0-9_-]*$/.test(str)) throw new Error('bad base64url');
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4));
    return Uint8Array.from(bin, c => c.charCodeAt(0));
  }
};
function siteUrl() {
  if (/^https?:$/.test(location.protocol)) return location.origin + location.pathname.replace(/[^/]*$/, '');
  return safeUrl(CFG.siteUrl) || 'https://hyumi808.github.io/vybora-plus/';
}
const shortSite = () => siteUrl().replace(/^https?:\/\//, '').replace(/\/$/, '');
const money = n => `${CFG.currency || '₱'}${n}`;
const plans = () => (Array.isArray(CFG.plans) ? CFG.plans : []).filter(p => p && p.enabled !== false && Number.isFinite(Number(p.price)));
const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------------- referral program (public side) ----------------
   The app only SHOWS referral codes and passes them along. Rewards, balances and
   payouts live in the owner's private Unlock Studio, never in these public files. */
const REF = Object.assign({ enabled: true, rewardPerFriend: 10, friendBonusDays: 3, cashoutMinimum: 100, payoutTime: '', promoPeriod: '', dtiPermit: '' }, CFG.referral || {});
const refOn = () => REF.enabled !== false;
const safeCode = s => { const c = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length >= 3 && c.length <= 12 ? c : ''; };
const refLink = code => `${siteUrl()}?ref=${encodeURIComponent(code)}`;
const fbAppId = () => String(CFG.facebookAppId || '').replace(/\D/g, '');

/* ---------------- identity logic ---------------- */
// 12 identities = ordered pairs (strongest energy p, second energy s) of the 4 energies.
const archIndex = (p, s) => p * 3 + (s > p ? s - 1 : s);
function archPair(idx) { const p = Math.floor(idx / 3); let s = idx % 3; if (s >= p) s++; return [p, s]; }
function computeCore(answers) {
  const counts = [0, 0, 0, 0];
  answers.forEach(e => { counts[e]++; });
  // Tie-breakers: the "strongest energy" self-report (Q9) and "what motivates you" (Q4),
  // then whichever tied energy was chosen most recently.
  const w = counts.map((c, e) => c + (answers[8] === e ? 0.5 : 0) + (answers[3] === e ? 0.25 : 0));
  const last = [0, 1, 2, 3].map(e => answers.lastIndexOf(e));
  const ranked = [0, 1, 2, 3].sort((a, b) => (w[b] - w[a]) || (last[b] - last[a]));
  return { arch: archIndex(ranked[0], ranked[1]), energies: counts, primary: ranked[0], secondary: ranked[1] };
}
function vibeMatch(a, b) {
  const [pa, sa] = archPair(a.arch), [pb, sb] = archPair(b.arch);
  const diff = a.energies.reduce((t, v, i) => t + Math.abs(v - b.energies[i]), 0);
  const sim = 1 - Math.min(diff, 20) / 20;
  let bonus = 0;
  if (pa === sb || pb === sa) bonus += 6;
  if (pa === pb) bonus += 4;
  const score = Math.max(55, Math.min(99, Math.round(58 + sim * 34 + bonus)));
  const key = [pa, pb].sort((x, y) => x - y).join('-');
  const tier = score >= 90 ? 'Cosmic match' : score >= 80 ? 'Strong vibes' : score >= 70 ? 'Good chemistry' : 'Opposites attract';
  return { score, tier, duo: K.duos[key], key };
}
function computePack(pk, answers) {
  const c = new Array(pk.results.length).fill(0);
  answers.forEach(v => { c[v]++; });
  const max = Math.max(...c);
  const tied = c.map((v, i) => (v === max ? i : -1)).filter(i => i >= 0);
  for (let i = answers.length - 1; i >= 0; i--) if (tied.includes(answers[i])) return answers[i];
  return tied[0];
}
const validEnergies = en => Array.isArray(en) && en.length === 4 && en.every(n => Number.isInteger(n) && n >= 0 && n <= 10) && en.reduce((a, b) => a + b, 0) === 10;
const validResult = r => !!r && Number.isInteger(r.arch) && r.arch >= 0 && r.arch < 12 && validEnergies(r.energies);

/* ---------------- state ---------------- */
const state = {
  result: null, nickname: '', matches: [], packs: {}, pendingMatch: null,
  card: { theme: 'midnight', size: 'feed', energy: false },
  quiz: null, resultTab: 'overview', justMatched: null, openMatch: null,
  pendingRef: null, focusId: null,
  preview: sess.get('preview') || 'plus'
};
function loadState() {
  const r = store.get('result');
  state.result = validResult(r) ? r : null;
  state.nickname = safeName(store.get('nickname', '') || (r && r.nickname) || '');
  state.matches = (store.get('matches', []) || []).filter(m => m && validResult(m)).map(m => ({ name: safeName(m.name), arch: m.arch, energies: m.energies }));
  const pk = store.get('packs', {}) || {};
  state.packs = {};
  for (const p of K.packs) if (pk[p.id] && Number.isInteger(pk[p.id].role) && pk[p.id].role >= 0 && pk[p.id].role < p.results.length) state.packs[p.id] = pk[p.id];
  const pm = store.get('pendingMatch');
  state.pendingMatch = pm && validResult(pm) ? { name: safeName(pm.name), arch: pm.arch, energies: pm.energies } : null;
  const pr = store.get('pendingRef');
  state.pendingRef = pr && safeCode(pr.code) ? { code: safeCode(pr.code), date: String(pr.date || '') } : null;
  Object.assign(state.card, store.get('card', {}) || {});
}

/* ---------------- VYBORA+ (signed unlock links) ----------------
   An unlock link carries a small pass (name, plan, expiry) signed with the owner's
   private key in the Unlock Studio. This app only holds the PUBLIC key, so it can
   check a pass but cannot create one. */
const plus = { keys: [], setup: true, configIssue: 'missing', active: null, expired: null };
const isPlus = () => (plus.setup ? state.preview === 'plus' : !!plus.active);

async function loadKeys() {
  const list = (Array.isArray(CFG.unlockPublicKeys) ? CFG.unlockPublicKeys : []).map(s => String(s || '').trim()).filter(Boolean);
  if (!list.length) return { keys: [], issue: 'missing' };
  if (!(window.crypto && crypto.subtle)) return { keys: [], issue: 'nocrypto' };
  const keys = [];
  for (const s of list) {
    try {
      const raw = b64u.dec(s);
      if (raw.length !== 65 || raw[0] !== 4) throw new Error('wrong length');
      const key = await crypto.subtle.importKey('raw', raw, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      const kid = b64u.enc(new Uint8Array(await crypto.subtle.digest('SHA-256', raw))).slice(0, 8);
      keys.push({ kid, key });
    } catch (e) { console.warn('VYBORA: an unlock public key in config.js is not valid and was ignored.'); }
  }
  return { keys, issue: keys.length ? null : 'invalid' };
}
async function verifyToken(input) {
  let token = String(input || '').trim();
  const m = token.match(/[?&#]unlock=([A-Za-z0-9_.-]+)/);
  if (m) token = m[1];
  if (!/^[A-Za-z0-9_-]{10,800}\.[A-Za-z0-9_-]{80,90}$/.test(token)) return { ok: false, reason: 'format' };
  const [p64, s64] = token.split('.');
  let payload;
  try { payload = JSON.parse(new TextDecoder().decode(b64u.dec(p64))); } catch (e) { return { ok: false, reason: 'format' }; }
  if (!payload || payload.v !== 1 || typeof payload.id !== 'string') return { ok: false, reason: 'format' };
  if (!plus.keys.length) return { ok: false, reason: 'nokeys' };
  let sig;
  try { sig = b64u.dec(s64); } catch (e) { return { ok: false, reason: 'format' }; }
  if (sig.length !== 64) return { ok: false, reason: 'format' };
  const data = new TextEncoder().encode(p64);
  let valid = false;
  for (const k of plus.keys) {
    if (payload.k && payload.k !== k.kid) continue;
    try { if (await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k.key, sig, data)) { valid = true; break; } } catch (e) { /* try next key */ }
  }
  if (!valid) return { ok: false, reason: 'signature' };
  payload.n = safeName(payload.n);
  payload.r = safeCode(payload.r);       // this member's own referral code
  payload.rf = safeCode(payload.rf);     // code they used when buying (if any)
  payload.b = Number.isInteger(payload.b) && payload.b > 0 && payload.b <= 31 ? payload.b : 0; // bonus days included
  if ((CFG.revokedPassIds || []).map(String).includes(payload.id)) return { ok: false, reason: 'revoked', payload };
  if (payload.exp && payload.exp < Date.now() / 1000) return { ok: false, reason: 'expired', payload };
  return { ok: true, payload, token };
}
async function initPlus() {
  const { keys, issue } = await loadKeys();
  plus.keys = keys; plus.setup = keys.length === 0; plus.configIssue = issue;
  const saved = store.get('pass');
  if (saved && !plus.setup) {
    const r = await verifyToken(saved);
    if (r.ok) plus.active = r.payload;
    else if (r.reason === 'expired' || r.reason === 'revoked') plus.expired = Object.assign({ reason: r.reason }, r.payload);
  }
}
async function activate(input) {
  const r = await verifyToken(input);
  if (r.ok) {
    store.set('pass', r.token);
    plus.active = r.payload; plus.expired = null;
    state.pendingRef = null; store.del('pendingRef'); // they're a member now; invite codes are for first purchases
    render({ keepScroll: true });
    const p = r.payload;
    modal({
      title: `Welcome to VYBORA+${p.n ? ', ' + p.n : ''}! ✦`,
      body: [
        h('p', null, p.exp ? `Your pass is active until ${fmtDate(p.exp)}.` : 'You have lifetime access. Thank you for being a founder!'),
        p.b ? h('p', null, `🎁 That includes +${p.b} bonus days from code ${p.rf}.`) : null,
        refOn() && p.r ? h('p', null, `Your own referral code is `, h('b', null, p.r), `. Find it anytime in Plus → Invite friends.`) : null,
        h('p', { class: 'small' }, 'Using VYBORA in another browser or as an installed app? Open the same link there, or paste it in Plus → Activate.')
      ],
      actions: [
        { label: state.result ? 'Open my full report' : 'Take the quiz', onClick: () => { if (state.result) { state.resultTab = 'report'; go('result'); } else startQuiz('core'); } },
        { label: 'Close', secondary: true }
      ]
    });
    return true;
  }
  const exp = r.payload && r.payload.exp ? fmtDate(r.payload.exp) : 'an earlier date';
  const msg = {
    format: 'That doesn’t look like a complete unlock link. Copy the whole link from our message and try again.',
    nokeys: 'VYBORA+ activation isn’t switched on for this site yet.',
    signature: 'This unlock link isn’t valid. Please copy the whole link from our message, or message us for help.',
    revoked: 'This unlock link has been turned off. Message us if you think this is a mistake.',
    expired: `This pass ended on ${exp}. Renew anytime to keep enjoying VYBORA+.`
  }[r.reason] || 'Something went wrong. Please try again.';
  modal({
    title: r.reason === 'expired' ? 'This pass has ended' : 'We couldn’t activate that link',
    body: [h('p', null, msg)],
    actions: [{ label: r.reason === 'expired' ? 'See passes' : 'OK', onClick: () => { if (r.reason === 'expired') go('plus'); } }]
  });
  return false;
}

/* ---------------- Vibe Match links ---------------- */
function encodeMe() {
  const r = state.result;
  return [encodeURIComponent(state.nickname || ''), r.arch.toString(36), r.energies.map(e => e.toString(36)).join('')].join('.');
}
const challengeLink = () => `${siteUrl()}?m=${encodeMe()}`;
function parseMatch(v) {
  if (!v || v.length > 120) return null;
  const parts = v.split('.');
  if (parts.length !== 3 || !/^[0-9ab]$/.test(parts[1]) || !/^[0-9a]{4}$/.test(parts[2])) return null;
  const m = { name: safeName(parts[0]), arch: parseInt(parts[1], 36), energies: [...parts[2]].map(c => parseInt(c, 36)) };
  return validResult(m) ? m : null;
}
const matchKey = m => `${m.name}|${m.arch}|${m.energies.join('')}`;
function addMatch(m) {
  state.matches = [m, ...state.matches.filter(x => matchKey(x) !== matchKey(m))].slice(0, 30);
  store.set('matches', state.matches);
  return m;
}
function handleIncoming(m) {
  const r = state.result;
  if (r && m.arch === r.arch && m.energies.join() === r.energies.join() && m.name === state.nickname) { toast('That’s your own link — send it to a friend!'); return; }
  if (r) {
    addMatch(m);
    const res = vibeMatch(r, m);
    modal({
      title: `You & ${m.name || 'your friend'}: ${res.score}%`,
      body: [h('p', { class: 'duo' }, res.duo.name), h('p', null, res.duo.click)],
      actions: [{ label: 'See the match', onClick: () => { state.openMatch = 0; go('match'); } }, { label: 'Close', secondary: true }]
    });
  } else {
    state.pendingMatch = m; store.set('pendingMatch', m); render();
  }
}

/* ---------------- quiz runner ---------------- */
const CORE = { id: 'core', questions: K.questions.map(([q, opts]) => ({ q, options: opts.map((t, i) => [t, i]) })) };
const packDef = id => K.packs.find(p => p.id === id);
const packPremium = id => { const c = CFG.packs && CFG.packs[id]; return c ? c.premium !== false : true; };
const quizDef = kind => (kind === 'core' ? CORE : packDef(kind));

function startQuiz(kind) {
  if (kind !== 'core') {
    const pk = packDef(kind);
    if (!pk) return;
    if (packPremium(kind) && !isPlus()) { upsell(pk.title); return; }
  }
  const def = quizDef(kind);
  state.quiz = { kind, idx: 0, answers: [], picked: [], order: def.questions.map(q => shuffled(q.options.length)) };
  go('quiz');
}
function choose(oi) {
  const q = state.quiz, def = quizDef(q.kind);
  q.picked[q.idx] = oi;
  q.answers[q.idx] = def.questions[q.idx].options[oi][1];
  if (q.idx < def.questions.length - 1) { q.idx++; render(); } else finishQuiz();
}
function quizBack() {
  const q = state.quiz;
  if (q.idx > 0) { q.idx--; render(); } else { state.quiz = null; go(q.kind === 'core' ? 'home' : 'quizzes'); }
}
function finishQuiz() {
  const q = state.quiz;
  state.quiz = null;
  if (q.kind === 'core') {
    const res = computeCore(q.answers);
    state.result = { arch: res.arch, energies: res.energies, code: 'VYB-' + randomCode(4), date: dayKey(), v: 2 };
    store.set('result', state.result);
    state.justMatched = null;
    if (state.pendingMatch) { state.justMatched = addMatch(state.pendingMatch); state.pendingMatch = null; store.del('pendingMatch'); }
    state.resultTab = 'overview';
    go('result');
  } else {
    state.packs[q.kind] = { role: computePack(packDef(q.kind), q.answers), date: dayKey() };
    store.set('packs', state.packs);
    go('pack/' + q.kind);
  }
}

/* ---------------- routing ---------------- */
const VIEWS = { home: viewHome, quiz: viewQuiz, result: viewResult, today: viewToday, match: viewMatch, quizzes: viewQuizzes, pack: viewPack, plus: viewPlus };
function parseRoute() { const [name, arg] = location.hash.replace(/^#/, '').split('/'); return VIEWS[name] ? { name, arg } : { name: 'home' }; }
function go(route) { const t = '#' + route; if (location.hash === t) render(); else location.hash = t; }
function render(opts = {}) {
  let r = parseRoute();
  if ((r.name === 'quiz' && !state.quiz) || (r.name === 'result' && !state.result)) r = { name: 'home' };
  if (r.name === 'pack' && !packDef(r.arg)) r = { name: 'quizzes' };
  if (location.hash && location.hash.replace(/^#/, '').split('/')[0] !== r.name) history.replaceState(null, '', '#' + r.name);
  $('#view').replaceChildren(h('div', { class: 'fade-in' }, VIEWS[r.name](r.arg)));
  renderChrome(r.name);
  if (!opts.keepScroll) window.scrollTo(0, 0);
  if (state.focusId) {
    const target = document.getElementById(state.focusId);
    state.focusId = null;
    if (target) target.scrollIntoView({ block: 'start' });
  }
}
window.addEventListener('hashchange', () => render());

function renderChrome(route) {
  document.querySelectorAll('#tabbar a').forEach(a => {
    const on = a.dataset.route === route || (route === 'result' && a.dataset.route === 'home') || (route === 'pack' && a.dataset.route === 'quizzes');
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  $('#tabbar').classList.toggle('hidden-q', route === 'quiz');
  const pill = $('#plusPill'), on = isPlus();
  pill.textContent = on ? (plus.setup ? 'VYBORA+ preview' : 'VYBORA+ ✓') : 'Get VYBORA+';
  pill.classList.toggle('on', on);
  $('#installBtn').classList.toggle('hidden', !installAvailable());
  renderBanners();
}
function renderBanners() {
  const box = $('#banners');
  box.replaceChildren();
  if (plus.setup) {
    const why = { missing: 'No unlock key in config.js yet', invalid: 'The unlock key in config.js isn’t valid', nocrypto: 'This browser can’t check unlock keys' }[plus.configIssue] || 'Unlock key not set';
    box.append(h('div', { class: 'banner' }, h('div', null,
      h('b', null, 'Setup mode. '), `${why}, so VYBORA+ is open to everyone as a preview. Preview as:`,
      h('span', { class: 'seg-mini' }, ['free', 'plus'].map(m => h('button', {
        type: 'button', class: state.preview === m ? 'on' : '',
        onclick: () => { state.preview = m; sess.set('preview', m); render({ keepScroll: true }); }
      }, m === 'free' ? 'Free' : 'VYBORA+'))))));
  }
  if (isInApp() && !sess.get('iabDismissed')) {
    box.append(h('div', { class: 'banner info' },
      h('div', null, h('b', null, 'Opened inside Facebook or Messenger? '), 'To save cards and install the app, tap ⋯ and choose “Open in browser”.'),
      h('button', { class: 'x', type: 'button', 'aria-label': 'Dismiss', onclick: () => { sess.set('iabDismissed', '1'); renderBanners(); } }, '×')));
  }
}

/* ---------------- shared UI pieces ---------------- */
const PLUS_FEATURES = () => {
  const list = [
    ['✦', 'Full Identity Report', 'Your superpower, hidden strength, love and friendship style, vibe careers and best matches.'],
    ['☀', 'Daily Vibe', 'A fresh reading every day: power move, lucky color, reflection question and streaks.'],
    ['❤', 'Vibe Match+', 'See where you click, where you might clash and what to try together.'],
    ['◈', 'Card Studio', 'Five premium card styles, plus Story and Square sizes for Facebook and Instagram.']
  ];
  const prem = K.packs.filter(p => packPremium(p.id)).map(p => p.title);
  if (prem.length) list.push(['✚', 'Quiz packs', `Exclusive packs, starting with ${prem.join(' and ')}.`]);
  if (refOn()) list.push(['🎁', 'Your own referral code', `Friends who buy with your code get +${REF.friendBonusDays} bonus days, and you earn ${money(REF.rewardPerFriend)} for each one who pays.`]);
  return list;
};
const BLUR_TEXT = [
  'Your superpower shows up when people need it most, and the people around you notice it more than you think.',
  'In friendship you are often the one who quietly keeps things together, even on the hard days.',
  'Your best match brings out a side of you that feels brave, light and completely yourself.',
  'At work and school you thrive when you can use your strengths in your own way.'
];
function locked(title, text) {
  return h('div', { class: 'locked' },
    h('div', { class: 'blur', 'aria-hidden': 'true' }, BLUR_TEXT.map(t => h('p', null, t))),
    h('div', { class: 'lock-cta' },
      h('div', { class: 'lk' }, '🔒'), h('h3', null, title), h('p', null, text),
      h('button', { class: 'btn gold', type: 'button', onclick: () => go('plus') }, 'Unlock with VYBORA+')));
}
const lockedInline = text => h('div', { class: 'lock-inline' }, h('span', null, '🔒 ' + text), h('button', { class: 'btn gold sm', type: 'button', onclick: () => go('plus') }, 'Unlock'));
const rsec = (title, text) => h('div', { class: 'rsec' }, h('h3', null, title), h('p', null, text));
const kv = (k, v) => h('div', { class: 'kv' }, h('b', null, k), h('p', null, v));
const tile = (ico, title, text) => h('article', { class: 'tile' }, h('div', { class: 'ico' }, ico), h('h3', null, title), h('p', null, text));
function needQuiz(text) {
  return h('div', { class: 'card center' }, h('div', { class: 'orb sm', style: { margin: '0 auto 10px' } }, '✦'), h('p', null, text),
    h('button', { class: 'btn', type: 'button', onclick: () => startQuiz('core') }, 'Take the 2-minute quiz'));
}
function upsell(what) {
  modal({
    title: `${what} is part of VYBORA+`,
    body: [h('p', null, 'Unlock it together with your full report, Daily Vibe, Vibe Match+ and every card style.')],
    actions: [{ label: 'See VYBORA+', onClick: () => go('plus') }, { label: 'Not now', secondary: true }]
  });
}
function energyBars(en) {
  const total = en.reduce((a, b) => a + b, 0) || 1;
  return h('div', { class: 'ebars' }, K.energies.map((e, i) => {
    const pct = Math.round(en[i] / total * 100);
    return h('div', { class: 'ebar' }, h('span', null, e.name),
      h('div', { class: 'track' }, h('div', { class: 'fill', style: { width: pct + '%', background: e.color } })),
      h('span', { class: 'pct' }, pct + '%'));
  }));
}
function compareBars(a, b) {
  return h('div', { class: 'ebars' }, K.energies.map((e, i) => h('div', { class: 'ebar two' }, h('span', null, e.name),
    h('div', { class: 'tracks' },
      h('div', { class: 'track' }, h('div', { class: 'fill', style: { width: a[i] * 10 + '%', background: '#f3c4ff' } })),
      h('div', { class: 'track' }, h('div', { class: 'fill', style: { width: b[i] * 10 + '%', background: '#9b6cff' } }))))));
}
function plusStrip() {
  const ps = plans();
  return h('section', { class: 'plus-strip' },
    h('div', { class: 'eyebrow' }, 'VYBORA+'),
    h('h2', null, 'Go deeper into your vibe'),
    h('ul', null, PLUS_FEATURES().map(f => h('li', null, h('span', null, f[0]), f[1]))),
    h('button', { class: 'btn gold', type: 'button', onclick: () => go('plus') }, ps.length ? `See passes from ${money(Math.min(...ps.map(p => Number(p.price))))}` : 'See VYBORA+'));
}

/* ---------------- referral UI ---------------- */
// A member's own code comes signed inside their pass. It keeps working after a pass
// ends (so nobody has to keep paying to stay "in"), but not if the pass was switched off.
const myRefCode = () => (plus.active && plus.active.r) || (plus.expired && plus.expired.reason === 'expired' && plus.expired.r) || '';
const previewCode = () => (plus.setup && state.preview === 'plus' ? 'DEMO10' : '');
const refShareText = code => `I'm on VYBORA+ ✦ Use my code ${code} when you get VYBORA+ and you'll get ${REF.friendBonusDays} bonus days. Start with the free 2-minute quiz:`;
function shareRefFacebook(code) {
  const link = refLink(code);
  if (isInApp()) { copyText(link, 'Link copied — paste it in a Facebook post'); return; }
  const id = fbAppId();
  const url = id
    ? `https://www.facebook.com/dialog/share?app_id=${id}&display=popup&href=${encodeURIComponent(link)}`
    : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
  window.open(url, '_blank', 'noopener,width=620,height=680');
}
async function shareRefMessenger(code) {
  const link = refLink(code), text = refShareText(code);
  if (isMobile() && navigator.share) {
    try { await navigator.share({ title: 'VYBORA', text, url: link }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const id = fbAppId();
  if (id && !isMobile() && !isInApp()) {
    window.open(`https://www.facebook.com/dialog/send?app_id=${id}&link=${encodeURIComponent(link)}&redirect_uri=${encodeURIComponent(siteUrl())}`, '_blank', 'noopener,width=620,height=680');
    return;
  }
  await copyText(`${text} ${link}`, 'Invite copied — paste it in a Messenger chat 💬');
  if (!isMobile() && !isInApp()) window.open('https://www.messenger.com/', '_blank', 'noopener');
}
function askBalance(code) {
  const msg = `Hi VYBORA! Referral balance check for code ${code}. (To cash out, my GCash number is: ____ )`;
  const msgr = safeUrl(CFG.messengerUrl);
  modal({
    title: 'Your referral balance',
    body: [
      h('p', null, 'We keep track of your rewards. Message us with your code and we’ll reply with your balance.'),
      h('p', { class: 'small' }, `Cash out to GCash once you have ${money(REF.cashoutMinimum)} or more${REF.payoutTime ? ` (we send it ${REF.payoutTime})` : ''}, or ask us to use it as credit on your next pass.`),
      h('textarea', { class: 'copybox', readonly: true, 'aria-label': 'Message to send us' }, msg)
    ],
    actions: [
      { label: msgr ? 'Copy & open Messenger' : 'Copy message', onClick: async () => { await copyText(msg, 'Message copied — paste it in Messenger'); if (msgr) window.open(msgr, '_blank', 'noopener'); } },
      { label: 'Close', secondary: true }
    ]
  });
}
function referralCard() {
  if (!refOn()) return null;
  const real = myRefCode(), code = real || previewCode();
  if (!code) {
    if (!plus.active) return null;
    return h('section', { class: 'card refer', id: 'refer' },
      h('div', { class: 'eyebrow' }, 'INVITE FRIENDS'),
      h('h2', null, 'Your referral code is on its way'),
      h('p', { class: 'small' }, 'Your pass was made before referral codes existed. Message us and we’ll send you a fresh link that includes your own code.'),
      safeUrl(CFG.messengerUrl) ? h('button', { class: 'btn sm secondary', type: 'button', onclick: () => window.open(safeUrl(CFG.messengerUrl), '_blank', 'noopener') }, 'Message us') : null);
  }
  const link = refLink(code);
  return h('section', { class: 'card refer', id: 'refer' },
    h('div', { class: 'eyebrow' }, `INVITE FRIENDS · EARN ${money(REF.rewardPerFriend)} PER PAYING FRIEND`),
    h('h2', null, 'Your referral code'),
    !real ? h('p', { class: 'small' }, 'Preview — every real pass comes with its own code.') : null,
    real && !plus.active ? h('p', { class: 'small' }, 'Your pass has ended, but your referral code still works.') : null,
    h('div', { class: 'code-row' },
      h('div', { class: 'ref-code', 'aria-label': 'Your referral code' }, code),
      h('button', { class: 'btn sm secondary', type: 'button', onclick: () => copyText(code, 'Code copied!') }, 'Copy code')),
    h('div', { class: 'linkbox' }, link),
    h('div', { class: 'actions' },
      h('button', { class: 'btn fb', type: 'button', onclick: () => shareRefFacebook(code) }, 'Share on Facebook'),
      h('button', { class: 'btn msgr', type: 'button', onclick: () => shareRefMessenger(code) }, 'Send in Messenger'),
      h('button', { class: 'btn secondary', type: 'button', onclick: () => copyText(link, 'Link copied!') }, 'Copy link')),
    h('ol', { class: 'steps' },
      h('li', null, 'Send your link or code to friends who’d enjoy VYBORA.'),
      h('li', null, `When a friend buys any VYBORA+ pass with your code, they get +${REF.friendBonusDays} bonus days.`),
      h('li', null, `You earn ${money(REF.rewardPerFriend)} for each friend who pays. Use it as credit on your next pass, or cash out to GCash once you reach ${money(REF.cashoutMinimum)}.`)),
    h('p', { class: 'small' }, 'Rewards are only for friends who actually pay — not for clicks, shares, likes or free quiz plays. No joining fee, one level only, not MLM. ', h('a', { href: 'referral.html' }, 'Referral terms')),
    REF.dtiPermit ? h('p', { class: 'small' }, String(REF.dtiPermit)) : null,
    h('div', { class: 'actions', style: { justifyContent: 'flex-start' } },
      h('button', { class: 'btn sm ghost', type: 'button', onclick: () => askBalance(code) }, 'Check my balance / cash out')));
}
function setPendingRef(raw, manual) {
  const code = safeCode(raw);
  if (!code) { toast('Referral codes are 3–12 letters and numbers'); return false; }
  if (code === myRefCode()) { toast('That’s your own referral code — share it with friends!'); return false; }
  if (plus.active || myRefCode()) { toast('Referral bonuses are for new VYBORA+ members'); return false; }
  state.pendingRef = { code, date: dayKey() };
  store.set('pendingRef', state.pendingRef);
  if (manual) { toast(`Code ${code} added 🎁`); render({ keepScroll: true }); }
  return true;
}
function pendingRefBanner() {
  const pr = state.pendingRef;
  if (!refOn() || !pr || plus.active || myRefCode()) return null;
  return h('div', { class: 'invite gift' },
    h('div', { class: 'tiny' }, 'YOU WERE INVITED 🎁'),
    h('p', null, 'Code ', h('b', null, pr.code), ` gives you +${REF.friendBonusDays} bonus days on any VYBORA+ pass with an end date. Just include it when you pay.`),
    h('button', { class: 'btn sm gold', type: 'button', onclick: () => go('plus') }, 'See passes'));
}
function refCodeBox() {
  if (!refOn() || plus.active || myRefCode()) return null;
  const pr = state.pendingRef;
  const input = h('input', { class: 'input', type: 'text', maxlength: '12', placeholder: 'e.g. HELEN10', value: pr ? pr.code : '', 'aria-label': 'Referral code', autocomplete: 'off', spellcheck: 'false' });
  return h('div', { class: 'card flat', id: 'refbox' },
    h('h3', null, pr ? `Referral code ${pr.code} ✓` : 'Have a referral code?'),
    h('p', { class: 'small' }, `A friend’s code gives you +${REF.friendBonusDays} bonus days on any pass with an end date (Lifetime passes never end).`),
    h('div', { class: 'row' }, input, h('button', { class: 'btn secondary', type: 'button', onclick: () => setPendingRef(input.value, true) }, pr ? 'Change' : 'Add')),
    pr ? h('button', { class: 'link', type: 'button', onclick: () => { state.pendingRef = null; store.del('pendingRef'); render({ keepScroll: true }); } }, 'Remove code') : null);
}
function orderMessage(p) {
  const code = refOn() && state.pendingRef ? state.pendingRef.code : '';
  return [
    `Hi VYBORA! I'd like the ${p.name} (${money(p.price)}).`,
    `Nickname for my pass: ${state.nickname || '____'}`,
    code ? `Referral code: ${code}` : null,
    'I will send my payment receipt here.'
  ].filter(Boolean).join('\n');
}

/* ---------------- views ---------------- */
function viewHome() {
  const r = state.result, out = [];
  out.push(pendingRefBanner());
  if (state.pendingMatch && !r) {
    const m = state.pendingMatch, fa = K.archetypes[m.arch];
    out.push(h('div', { class: 'invite' },
      h('div', { class: 'tiny' }, 'VIBE MATCH INVITE 💞'),
      h('p', null, h('b', null, m.name || 'A friend'), ` (${fa.name}) wants to see how your vibes match. Take the 2-minute quiz to find out!`),
      h('button', { class: 'btn', type: 'button', onclick: () => startQuiz('core') }, 'Start the quiz')));
  }
  if (r) {
    const a = K.archetypes[r.arch];
    out.push(h('section', { class: 'hello' },
      h('div', { class: 'eyebrow' }, state.nickname ? `WELCOME BACK, ${state.nickname.toUpperCase()}` : 'WELCOME BACK'),
      h('div', { class: 'mini-id', role: 'button', tabindex: '0', onclick: () => go('result'), onkeydown: e => { if (e.key === 'Enter') go('result'); } },
        h('div', { class: 'orb sm' }, a.symbol),
        h('div', null, h('div', { class: 'tiny' }, 'YOUR IDENTITY'), h('h2', null, a.name), h('div', { class: 'traits' }, a.traits))),
      h('div', { class: 'quick' },
        h('button', { type: 'button', onclick: () => go('today') }, h('span', { class: 'qi' }, '☀'), 'Today’s vibe'),
        h('button', { type: 'button', onclick: () => go('match') }, h('span', { class: 'qi' }, '❤'), 'Vibe Match'),
        h('button', { type: 'button', onclick: () => go('result') }, h('span', { class: 'qi' }, '◈'), 'My identity')),
      refOn() && myRefCode() && plus.active
        ? h('button', { class: 'invite-tile', type: 'button', onclick: () => { state.focusId = 'refer'; go('plus'); } },
            h('span', { class: 'qi' }, '🎁'),
            h('span', null, h('b', null, 'Invite friends'), ` — earn ${money(REF.rewardPerFriend)} for each friend who gets VYBORA+ with your code ${myRefCode()}`))
        : null,
      h('div', { class: 'actions' }, h('button', { class: 'btn secondary sm', type: 'button', onclick: () => startQuiz('core') }, 'Retake the quiz'))));
  } else {
    out.push(h('section', { class: 'hero' },
      h('div', { class: 'eyebrow' }, 'A LITTLE SELF-DISCOVERY. A LOT OF FUN.'),
      h('h1', null, 'Who are you,', h('br'), h('span', { class: 'grad' }, 'really?')),
      h('p', null, 'Answer 10 playful questions and discover the digital identity that fits your vibe. Then see how you match with your friends.'),
      h('button', { class: 'btn', type: 'button', onclick: () => startQuiz('core') }, 'DISCOVER MY IDENTITY ↗'),
      h('div', { class: 'small', style: { marginTop: '12px' } }, 'Free to try · About 2 minutes · No account needed')));
    out.push(h('div', { class: 'tiles' },
      tile('✦', 'Discover', 'Find the identity that matches your energy — one of 12.'),
      tile('◈', 'Make it yours', 'Get an identity card with your name, traits and energy mix.'),
      tile('❤', 'Vibe Match', 'Send your link and see how compatible you are with friends.')));
  }
  if (!isPlus()) out.push(plusStrip());
  return out;
}

function viewQuiz() {
  const q = state.quiz, def = quizDef(q.kind), item = def.questions[q.idx], total = def.questions.length;
  return h('section', { class: 'quiz card' },
    h('div', { class: 'quiz-top' },
      h('button', { class: 'link', type: 'button', onclick: quizBack }, q.idx ? '← Back' : '← Exit'),
      h('div', { class: 'qnum' }, `QUESTION ${q.idx + 1} OF ${total}`)),
    h('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Quiz progress', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(q.idx) },
      h('div', { class: 'bar', style: { width: `${q.idx / total * 100}%` } })),
    q.kind !== 'core' ? h('div', { class: 'tiny' }, def.title.toUpperCase()) : null,
    h('h2', { id: 'qtext' }, item.q),
    h('div', { class: 'answers', role: 'group', 'aria-labelledby': 'qtext' },
      q.order[q.idx].map(oi => h('button', { class: 'answer' + (q.picked[q.idx] === oi ? ' picked' : ''), type: 'button', onclick: () => choose(oi) }, item.options[oi][0]))),
    h('p', { class: 'small' }, q.kind === 'core' ? 'Choose the answer that feels most like you. There are no right or wrong answers.' : 'Pick what you’d most likely do — no overthinking!'));
}

function viewResult() {
  const r = state.result, a = K.archetypes[r.arch];
  const tabs = [['overview', 'Overview'], ['report', 'Full report'], ['card', 'Card']];
  const body = state.resultTab === 'report' ? reportTab(r) : state.resultTab === 'card' ? cardStudio('core') : overviewTab(r);
  return [
    h('section', { class: 'result-head' },
      h('div', { class: 'eyebrow' }, 'YOUR VYBORA IDENTITY'),
      h('div', { class: 'orb' }, a.symbol),
      state.nickname ? h('div', { class: 'tiny' }, `${state.nickname.toUpperCase()} IS`) : null,
      h('h1', null, a.name),
      h('div', { class: 'traits' }, a.traits)),
    h('div', { class: 'segmented', role: 'tablist' }, tabs.map(([id, label]) => h('button', {
      type: 'button', role: 'tab', 'aria-selected': String(state.resultTab === id), class: state.resultTab === id ? 'on' : '',
      onclick: () => { state.resultTab = id; render({ keepScroll: true }); }
    }, label + (id === 'report' && !isPlus() ? ' 🔒' : '')))),
    body,
    h('p', { class: 'legal' }, 'VYBORA is an entertainment experience. This result is for fun and is not a psychological assessment or diagnosis.')
  ];
}
function overviewTab(r) {
  const a = K.archetypes[r.arch], jm = state.justMatched;
  return [
    h('p', { class: 'center lead' }, a.short),
    jm ? [matchCard(jm, true), h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: shareChallenge }, `Send your link back to ${jm.name || 'your friend'} 💞`))] : null,
    h('div', { class: 'card' }, h('h3', null, 'Your energy mix'), energyBars(r.energies)),
    h('div', { class: 'card' },
      h('h3', null, 'Share your vibe'),
      h('p', { class: 'small' }, 'Send your Vibe Match link — when friends take the quiz, you’ll both see how compatible you are.'),
      h('div', { class: 'actions' },
        h('button', { class: 'btn', type: 'button', onclick: shareChallenge }, 'Challenge a friend 💞'),
        h('button', { class: 'btn secondary', type: 'button', onclick: () => quickCard('core', 'share') }, 'Share my card'),
        h('button', { class: 'btn secondary', type: 'button', onclick: () => quickCard('core', 'save') }, 'Save card'))),
    isPlus()
      ? h('div', { class: 'card' }, h('h3', null, 'Your full report is ready ✦'),
          h('p', { class: 'small' }, 'Superpower, love and friendship style, vibe careers, best matches and your affirmation.'),
          h('button', { class: 'btn', type: 'button', onclick: () => { state.resultTab = 'report'; render({ keepScroll: true }); } }, 'Open my full report'))
      : locked('Your full report is waiting', 'Unlock your superpower, hidden strength, love and friendship style, vibe careers and best matches.'),
    h('div', { class: 'actions' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => startQuiz('core') }, 'Retake quiz'))
  ];
}
function reportTab(r) {
  if (!isPlus()) {
    return [locked('Unlock your full report', 'A full report written for your identity — from your superpower to your best matches.'),
      h('div', { class: 'card flat' }, h('h3', null, 'What’s inside'),
        h('div', { class: 'chips', style: { marginTop: '10px' } }, ['Superpower', 'Hidden strength', 'Growth edge', 'In friendship', 'In love', 'At work & school', 'How you recharge', 'Vibe careers', 'Your aesthetic', 'Best matches', 'Energy decoded', 'Affirmation'].map(t => h('span', { class: 'chip' }, t))))];
  }
  const a = K.archetypes[r.arch], [p, s] = archPair(r.arch);
  const mirror = K.archetypes[archIndex(s, p)];
  const rest = [0, 1, 2, 3].filter(e => e !== p && e !== s).sort((x, y) => (r.energies[y] - r.energies[x]) || (x - y));
  const growth = K.archetypes[archIndex(rest[0], rest[1])];
  const mline = (label, m, why) => h('div', { class: 'mline' }, h('div', { class: 'orb xs' }, m.symbol), h('div', null, h('b', null, `${label}: ${m.name}`), h('span', { class: 'small' }, why)));
  const total = r.energies.reduce((x, y) => x + y, 0) || 1;
  const order = [0, 1, 2, 3].sort((x, y) => (r.energies[y] - r.energies[x]) || (x - y));
  return h('div', { class: 'report' },
    rsec('Your superpower', a.superpower), rsec('Hidden strength', a.hidden), rsec('Growth edge', a.growth),
    rsec('In friendship', a.friends), rsec('In love', a.love), rsec('At work & school', a.work), rsec('How you recharge', a.recharge),
    h('div', { class: 'rsec' }, h('h3', null, 'Vibe careers (just for fun)'), h('div', { class: 'chips' }, a.careers.map(c => h('span', { class: 'chip' }, c)))),
    rsec('Your aesthetic', a.aesthetic),
    h('div', { class: 'rsec' }, h('h3', null, 'Best matches'),
      mline('Mirror match', mirror, 'Your same two energies in reverse order — you get each other fast and balance each other’s pace.'),
      mline('Growth match', growth, 'Strong where you’re quieter — the friend or partner who helps you grow.')),
    h('div', { class: 'rsec' }, h('h3', null, 'Your energy, decoded'), h('div', { class: 'edec' }, order.map((i, rank) => {
      const e = K.energies[i], pct = Math.round(r.energies[i] / total * 100);
      const line = rank === 0 ? `Your engine. You light up around ${e.loves}.`
        : rank === 1 && pct >= 20 ? `Your co-pilot. It steers you toward ${e.loves}.`
        : pct >= 20 ? `Your support energy. You lean on it when ${e.loves} matter most.`
        : `Your growth zone. Leaning into ${e.loves} now and then can surprise you.`;
      return h('div', null, h('b', { style: { color: e.color } }, `${e.name} ${pct}%`), h('span', null, line));
    }))),
    h('div', { class: 'affirm' }, h('div', { class: 'tiny' }, 'YOUR AFFIRMATION'), h('p', null, `“${a.affirmation}”`)));
}

function matchCard(m, hl) {
  const res = vibeMatch(state.result, m), fa = K.archetypes[m.arch];
  const more = isPlus()
    ? h('details', { class: 'kvs', open: hl ? true : null },
        h('summary', null, 'Duo details'),
        kv('Where you might clash', res.duo.clash), kv('Your duo tip', res.duo.tip), kv('Try this together', res.duo.idea),
        h('div', { class: 'legend' }, h('span', null, h('i', { style: { background: '#f3c4ff' } }), 'You'), h('span', null, h('i', { style: { background: '#9b6cff' } }), m.name || 'Friend')),
        compareBars(state.result.energies, m.energies))
    : lockedInline('See where you might clash, your duo tip and what to try together');
  return h('div', { class: 'match-card' + (hl ? ' hl' : '') },
    h('div', { class: 'match-head' }, h('div', { class: 'orb xs' }, fa.symbol),
      h('div', { class: 'grow' }, h('div', { class: 'tiny' }, 'VIBE MATCH WITH'), h('h3', null, `${m.name || 'A friend'} · ${fa.name}`)),
      h('div', { class: 'score' }, h('b', null, `${res.score}%`), h('span', null, res.tier))),
    h('div', { class: 'duo' }, res.duo.name),
    h('p', { style: { margin: '2px 0 0' } }, res.duo.click),
    more);
}

function viewToday() {
  const r = state.result;
  if (!r) return [h('h1', null, 'Daily Vibe'), needQuiz('Your Daily Vibe is made for your identity. Take the quiz first — it only takes 2 minutes.')];
  const a = K.archetypes[r.arch], [p] = archPair(r.arch);
  const R = rng(hash32(dayKey() + '|' + r.arch));
  const word = pick(K.daily.words, R), tip = pick(K.daily.tips[p], R), move = pick(K.daily.moves, R), color = pick(K.daily.colors, R), check = pick(K.daily.checks, R);
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const head = h('section', { class: 'today' },
    h('div', { class: 'eyebrow' }, date.toUpperCase()),
    h('div', { class: 'tiny', style: { marginTop: '14px' } }, `TODAY’S VIBE FOR ${a.name}`),
    h('div', { class: 'word grad' }, word));
  if (!isPlus()) return [head, locked('Your full Daily Vibe is ready', 'Get today’s power move, lucky color and reflection question — plus a new reading every day and streaks.')];
  const s = touchStreak();
  return [head,
    h('div', { class: 'center' }, h('span', { class: 'streak' }, `🔥 ${s.count}-day streak`)),
    h('div', { class: 'today-grid' }, rsec('Your energy today', tip), rsec('Power move', move), rsec('Lucky color', color), rsec('Vibe check', check)),
    h('div', { class: 'actions' }, h('button', { class: 'btn secondary', type: 'button', onclick: () => shareText(`My VYBORA vibe today: ${word} ✦ Power move: ${move}`, siteUrl(), 'My Daily Vibe') }, 'Share today’s vibe')),
    h('p', { class: 'legal' }, 'For fun and reflection. Come back tomorrow for a new reading.')];
}
function touchStreak() {
  const today = dayKey(), s = store.get('streak', { last: null, count: 0 }) || { last: null, count: 0 };
  if (s.last === today) return s;
  const y = new Date(); y.setDate(y.getDate() - 1);
  s.count = s.last === dayKey(y) ? (s.count || 0) + 1 : 1;
  s.last = today;
  store.set('streak', s);
  return s;
}

function viewMatch() {
  const out = [h('h1', null, 'Vibe Match'), h('p', { class: 'muted' }, 'Send your link to your barkada, crush or bestie. When they take the quiz, you’ll both see how your vibes match.')];
  if (!state.result) { out.push(needQuiz('Take the quiz first to get your own Vibe Match link.')); return out; }
  const link = challengeLink();
  out.push(h('div', { class: 'card' },
    h('h3', null, 'Your Vibe Match link'),
    state.nickname ? null : h('p', { class: 'small' }, 'Tip: add your name so friends know who sent it.'),
    h('div', { class: 'linkbox' }, link),
    h('div', { class: 'actions' },
      h('button', { class: 'btn', type: 'button', onclick: shareChallenge }, 'Share my link 💞'),
      h('button', { class: 'btn secondary', type: 'button', onclick: () => copyText(link) }, 'Copy link'),
      h('button', { class: 'btn secondary', type: 'button', onclick: () => askNickname(() => render({ keepScroll: true })) }, state.nickname ? 'Change my name' : 'Add my name'))));
  out.push(h('div', { class: 'sec-title' }, h('h2', null, 'Your matches'), state.matches.length ? h('span', { class: 'small' }, String(state.matches.length)) : null));
  if (!state.matches.length) out.push(h('div', { class: 'card empty' }, 'No matches yet. Share your link with your barkada and see who you click with!'));
  state.matches.forEach((m, i) => out.push(matchCard(m, state.openMatch === i)));
  state.openMatch = null;
  return out;
}

function viewQuizzes() {
  const r = state.result;
  const out = [h('h1', null, 'Quizzes'), h('p', { class: 'muted' }, 'More ways to discover your vibe — and to play with your barkada.')];
  out.push(h('div', { class: 'card pack' }, h('div', { class: 'pk-ico' }, '✦'),
    h('div', { class: 'grow' }, h('h3', null, 'Digital Identity', h('span', { class: 'badge' }, 'FREE')),
      h('div', { class: 'small' }, r ? `You’re ${K.archetypes[r.arch].name}` : '10 questions · about 2 minutes')),
    r ? h('button', { class: 'btn sm secondary', type: 'button', onclick: () => go('result') }, 'View') : null,
    h('button', { class: 'btn sm', type: 'button', onclick: () => startQuiz('core') }, r ? 'Retake' : 'Start')));
  K.packs.forEach(pk => {
    const prem = packPremium(pk.id), res = state.packs[pk.id], lk = prem && !isPlus();
    out.push(h('div', { class: 'card pack' }, h('div', { class: 'pk-ico' }, pk.symbol),
      h('div', { class: 'grow' },
        h('h3', null, pk.title, prem ? h('span', { class: 'badge gold' }, 'VYBORA+') : h('span', { class: 'badge' }, 'FREE'), pk.isNew ? h('span', { class: 'badge new' }, 'NEW') : null),
        h('div', { class: 'small' }, res ? `You’re ${pk.results[res.role].name}` : `${pk.blurb} · ${pk.questions.length} questions`)),
      res && !lk ? h('button', { class: 'btn sm secondary', type: 'button', onclick: () => go('pack/' + pk.id) }, 'View') : null,
      h('button', { class: 'btn sm' + (lk ? ' gold' : ''), type: 'button', onclick: () => (lk ? upsell(pk.title) : startQuiz(pk.id)) }, lk ? '🔒 Unlock' : res ? 'Retake' : 'Start')));
  });
  (Array.isArray(CFG.comingSoon) ? CFG.comingSoon : []).forEach(t => out.push(h('div', { class: 'card pack flat' }, h('div', { class: 'pk-ico' }, '⏳'),
    h('div', { class: 'grow' }, h('h3', null, String(t)), h('div', { class: 'small' }, 'Coming soon')))));
  return out;
}

function viewPack(id) {
  const pk = packDef(id), pr = state.packs[id];
  if (!pr) return [h('h1', null, pk.title), h('p', { class: 'muted' }, pk.blurb), h('button', { class: 'btn', type: 'button', onclick: () => startQuiz(id) }, 'Start')];
  const role = pk.results[pr.role], full = !packPremium(id) || isPlus();
  return [
    h('section', { class: 'result-head' },
      h('div', { class: 'eyebrow' }, pk.title.toUpperCase()),
      h('div', { class: 'orb' }, role.symbol),
      h('h1', null, role.name),
      h('div', { class: 'traits' }, role.traits),
      h('p', { class: 'muted', style: { marginTop: '6px', fontWeight: '700' } }, role.tagline)),
    h('p', { class: 'center lead' }, role.desc),
    full ? h('div', { class: 'report' }, rsec('Your barkada superpower', role.power), rsec('Who you need in your group', role.need), rsec('Your group-chat signature', role.signature), rsec('Tip for you', role.tip))
         : locked('Your full role report', 'See your barkada superpower, who you need in your group and your group-chat signature.'),
    h('div', { class: 'sec-title' }, h('h2', null, 'Your role card')),
    cardStudio(id),
    h('div', { class: 'actions' },
      h('button', { class: 'btn', type: 'button', onclick: () => shareText(`I’m ${role.name} in my barkada 😂 What’s your role?`, siteUrl() + '#quizzes', 'VYBORA Barkada Role') }, 'Ask my barkada'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => startQuiz(id) }, 'Retake')),
    h('p', { class: 'legal' }, 'Just for fun!')
  ];
}

function viewPlus() {
  const features = h('div', { class: 'features' }, PLUS_FEATURES().map(f => h('div', { class: 'feature' }, h('div', { class: 'fi' }, f[0]), h('b', null, f[1]), h('span', null, f[2]))));
  const out = [
    h('div', { class: 'eyebrow center' }, 'VYBORA+'),
    h('h1', { class: 'center' }, 'Go deeper into your vibe.'),
    h('p', { class: 'center muted lead' }, 'The free quiz stays free. VYBORA+ adds daily readings, deeper reports and more ways to play with your barkada.')
  ];
  if (plus.setup) out.push(h('div', { class: 'note warn' }, 'Setup mode: VYBORA+ is in preview for everyone until the owner adds an unlock key in config.js.'));
  if (plus.active) out.push(statusCard(), referralCard(), features); // members see their pass and code first
  else {
    out.push(features);
    if (plus.expired) out.push(h('div', { class: 'note warn' }, plus.expired.reason === 'revoked'
      ? 'Your previous unlock link was turned off. Message us if you think this is a mistake.'
      : `Your pass ended on ${fmtDate(plus.expired.exp)}. Renew anytime to pick up where you left off.`));
    if (myRefCode() || previewCode()) out.push(referralCard());
    out.push(refCodeBox());
    const ps = plans(), pr = refOn() ? state.pendingRef : null;
    if (ps.length) {
      out.push(h('div', { class: 'plans' }, ps.map(p => h('div', { class: 'plan' + (p.highlight ? ' hl' : '') },
        p.highlight ? h('div', { class: 'ribbon' }, (p.note || 'Most popular').toUpperCase()) : null,
        h('h3', null, p.name),
        h('div', { class: 'price' }, money(p.price)),
        h('div', { class: 'period' }, periodText(Number(p.days) || 0)),
        pr && Number(p.days) > 0 ? h('div', { class: 'bonus' }, `+${REF.friendBonusDays} bonus days with code ${pr.code}`) : null,
        !p.highlight && p.note ? h('div', { class: 'small' }, p.note) : null,
        h('button', { class: 'btn' + (p.highlight ? '' : ' secondary'), type: 'button', onclick: () => buy(p) }, 'Get this pass')))));
    }
    out.push(h('div', { class: 'card flat' }, h('h3', null, 'How it works'),
      h('ol', { class: 'steps' },
        h('li', null, 'Choose a pass and pay with GCash, Maya or card.'),
        h('li', null, refOn() ? 'Send us your receipt, the nickname you want on your pass, and a friend’s referral code if you have one.' : 'Send us your receipt and the nickname you want on your pass.'),
        h('li', null, `We reply ${CFG.replyTime || 'soon'} with your personal unlock link. Tap it — done!`))));
  }
  const input = h('input', { class: 'input', type: 'text', placeholder: 'Paste your unlock link here', 'aria-label': 'Unlock link', autocomplete: 'off', spellcheck: 'false' });
  out.push(h('div', { class: 'card' },
    h('h3', null, plus.active ? 'Add a different pass' : 'Already have an unlock link?'),
    h('p', { class: 'small' }, 'Tap the link we sent you — or paste it here (handy for the installed app).'),
    h('div', { class: 'row' }, input, h('button', { class: 'btn', type: 'button', onclick: () => activate(input.value) }, 'Activate'))));
  out.push(h('p', { class: 'small center' },
    'Passes are one-time payments for a set time and don’t renew automatically. Your unlock link is personal — please don’t share it. Changing phones? Open your unlock link again or paste it above. ',
    h('a', { href: 'privacy.html' }, 'Privacy & Terms')));
  out.push(h('div', { class: 'card flat' },
    h('h3', null, 'Your data'),
    h('p', { class: 'small' }, 'Your answers, results and matches are saved only in this browser. VYBORA has no accounts and no tracking.'),
    h('div', { class: 'actions', style: { justifyContent: 'flex-start' } },
      installAvailable() ? h('button', { class: 'btn sm secondary', type: 'button', onclick: doInstall }, '⤓ Install the app') : null,
      h('button', { class: 'btn sm ghost danger', type: 'button', onclick: deleteAll }, 'Delete my VYBORA data'))));
  return out;
}
function periodText(days) {
  if (!days) return 'one-time · lifetime access';
  if (days === 7) return 'for 7 days';
  if (days === 30) return 'for 30 days';
  if (days === 365) return 'for 1 year';
  return `for ${days} days`;
}
function statusCard() {
  const p = plus.active;
  const until = p.exp ? `Valid until ${fmtDate(p.exp)} · ${Math.max(0, Math.ceil((p.exp - Date.now() / 1000) / 86400))} days left` : 'Lifetime access';
  return h('div', { class: 'card status' },
    h('div', { class: 'tiny', style: { color: '#f6dfa0' } }, 'VYBORA+ ACTIVE ✦'),
    h('h2', null, p.n ? `${p.n}’s pass` : 'Your pass'),
    h('p', { class: 'muted', style: { margin: '4px 0' } }, `${p.p || 'VYBORA+'} · ${until}`),
    p.b ? h('p', { class: 'small', style: { margin: '2px 0' } }, `🎁 Includes +${p.b} bonus days from code ${p.rf}`) : null,
    h('div', { class: 'actions', style: { justifyContent: 'flex-start' } },
      h('button', { class: 'btn sm secondary', type: 'button', onclick: () => copyText(`${siteUrl()}?unlock=${store.get('pass')}`, 'Unlock link copied — keep it private!') }, 'Copy my unlock link'),
      h('button', { class: 'btn sm ghost', type: 'button', onclick: removePass }, 'Remove from this device')));
}
function buy(p) {
  const checkout = safeUrl(p.checkoutUrl), msgr = safeUrl(CFG.messengerUrl), page = safeUrl(CFG.facebookPageUrl);
  if (!checkout && !msgr) {
    modal({
      title: 'Passes open very soon',
      body: [h('p', null, 'VYBORA+ passes will be available soon. Follow our Facebook Page so you don’t miss the launch!')],
      actions: [page ? { label: 'Open our Facebook Page', onClick: () => window.open(page, '_blank', 'noopener') } : null, { label: 'OK', secondary: true }].filter(Boolean)
    });
    return;
  }
  if (checkout) window.open(checkout, '_blank', 'noopener');
  const code = refOn() && state.pendingRef ? state.pendingRef.code : '';
  const order = orderMessage(p);
  modal({
    title: `${p.name} · ${money(p.price)}`,
    body: [
      CFG.paymentInstructions ? h('p', null, String(CFG.paymentInstructions)) : null,
      code ? h('p', { class: 'bonus' }, Number(p.days) > 0
        ? `🎁 Your referral code ${code} adds +${REF.friendBonusDays} bonus days — it’s already in your order message.`
        : `🎁 Your referral code ${code} is in your order message (Lifetime passes don’t need bonus days).`) : null,
      h('ol', { class: 'steps' },
        h('li', null, checkout ? 'Finish paying in the page that just opened.' : 'Message us to pay with GCash, Maya or card.'),
        h('li', null, 'Send us your receipt and this order message:'),
        h('li', null, `We’ll reply ${CFG.replyTime || 'soon'} with your personal unlock link.`)),
      h('textarea', { class: 'copybox', readonly: true, 'aria-label': 'Your order message' }, order)
    ],
    actions: [
      { label: msgr ? 'Copy order & open Messenger' : 'Copy order message', onClick: async () => { await copyText(order, 'Order copied — paste it in Messenger'); if (msgr) window.open(msgr, '_blank', 'noopener'); } },
      { label: 'Close', secondary: true }
    ]
  });
}
function removePass() {
  modal({
    title: 'Remove your pass from this device?',
    body: [h('p', null, 'You can add it back anytime by opening your unlock link again.')],
    actions: [{ label: 'Remove', onClick: () => { store.del('pass'); plus.active = null; render({ keepScroll: true }); toast('Pass removed from this device'); } }, { label: 'Cancel', secondary: true }]
  });
}
function deleteAll() {
  modal({
    title: 'Delete all VYBORA data on this device?',
    body: [h('p', null, 'This removes your results, matches, streak, name and pass from this browser. It can’t be undone (but you can re-open your unlock link later).')],
    actions: [{ label: 'Delete everything', onClick: () => {
      store.clearAll();
      Object.assign(state, { result: null, nickname: '', matches: [], packs: {}, pendingMatch: null, pendingRef: null, justMatched: null, card: { theme: 'midnight', size: 'feed', energy: false } });
      plus.active = null; plus.expired = null;
      go('home'); toast('All VYBORA data deleted from this device');
    } }, { label: 'Cancel', secondary: true }]
  });
}

/* ---------------- card studio ---------------- */
const themeOk = t => t && (!t.premium || isPlus());
const effTheme = () => { const t = K.themes.find(x => x.id === state.card.theme); return themeOk(t) ? t.id : K.themes[0].id; };
const effSize = () => { const s = K.sizes.find(x => x.id === state.card.size); return s && (!s.premium || isPlus()) ? s.id : K.sizes[0].id; };
const effEnergy = kind => kind === 'core' && !!state.card.energy && isPlus();
function cardData(kind) {
  if (kind === 'core') {
    const r = state.result, a = K.archetypes[r.arch];
    return { label: 'VYBORA • DIGITAL IDENTITY', nickname: state.nickname, title: a.name, symbol: a.symbol, desc: a.short, traits: a.traits, energies: r.energies, code: r.code, footer: 'Discover yours → ' + shortSite() };
  }
  const pk = packDef(kind), role = pk.results[state.packs[kind].role];
  return { label: 'VYBORA • ' + pk.cardLabel, nickname: state.nickname, title: role.name, symbol: role.symbol, desc: role.desc, traits: role.traits, energies: null, code: role.tagline.toUpperCase(), footer: 'Find your role → ' + shortSite() };
}
const cardFile = kind => `vybora-${slug(cardData(kind).title)}.png`;
const cardShareText = kind => (kind === 'core'
  ? `I'm ${cardData(kind).title} on VYBORA ✦ What's your digital identity? ${siteUrl()}`
  : `I'm ${cardData(kind).title} in my barkada 😂 What's your role? ${siteUrl()}`);
function saveCardSettings() { store.set('card', state.card); }
function cardStudio(kind) {
  const plusOn = isPlus();
  const cv = h('canvas', { class: 'card-preview', role: 'img', 'aria-label': 'Preview of your card' });
  const redraw = () => drawCard(cv, cardData(kind), effTheme(), effSize(), effEnergy(kind));
  const nick = h('input', { class: 'input', type: 'text', maxlength: '20', placeholder: 'Your name or nickname (optional)', value: state.nickname, 'aria-label': 'Name on card' });
  nick.addEventListener('input', () => { state.nickname = safeName(nick.value); store.set('nickname', state.nickname); redraw(); });
  nick.addEventListener('blur', () => { nick.value = state.nickname; });
  const swatches = h('div', { class: 'swatches' }, K.themes.map(t => {
    const lk = t.premium && !plusOn;
    return h('button', {
      type: 'button', class: 'swatch' + (effTheme() === t.id ? ' on' : ''), 'aria-pressed': String(effTheme() === t.id), 'aria-label': t.name + (lk ? ' (VYBORA+)' : ''),
      onclick: () => { if (lk) { upsell(`The ${t.name} card style`); return; } state.card.theme = t.id; saveCardSettings(); render({ keepScroll: true }); }
    }, h('span', { class: 'sw', style: { background: `linear-gradient(135deg,${t.bg.join(',')})`, borderColor: t.border } }), t.name, lk ? h('span', { class: 'lk' }, '🔒') : null);
  }));
  const sizes = h('div', { class: 'pills' }, K.sizes.map(s => {
    const lk = s.premium && !plusOn;
    return h('button', {
      type: 'button', class: 'pill' + (effSize() === s.id ? ' on' : ''), 'aria-pressed': String(effSize() === s.id),
      onclick: () => { if (lk) { upsell(`The ${s.name} card size`); return; } state.card.size = s.id; saveCardSettings(); render({ keepScroll: true }); }
    }, s.name + (lk ? ' 🔒' : ''));
  }));
  const energyToggle = kind === 'core' ? h('label', { class: 'toggle' },
    h('input', { type: 'checkbox', checked: effEnergy(kind) ? true : null, onchange: e => {
      if (!plusOn) { e.target.checked = false; upsell('Energy bars on your card'); return; }
      state.card.energy = e.target.checked; saveCardSettings(); redraw();
    } }), 'Show my energy mix on the card' + (plusOn ? '' : ' 🔒')) : null;
  redraw();
  return h('div', { class: 'card studio' },
    h('label', { class: 'lbl', for: 'nick-' + kind }, 'NAME ON CARD'), Object.assign(nick, { id: 'nick-' + kind }),
    h('label', { class: 'lbl' }, 'STYLE'), swatches,
    h('label', { class: 'lbl' }, 'SIZE'), sizes,
    energyToggle,
    h('div', { class: 'preview-wrap' }, cv),
    h('div', { class: 'actions' },
      h('button', { class: 'btn', type: 'button', onclick: () => shareCanvas(cv, cardFile(kind), cardShareText(kind)) }, 'Share card'),
      h('button', { class: 'btn secondary', type: 'button', onclick: () => saveCanvas(cv, cardFile(kind)) }, 'Save card')),
    plusOn ? null : h('p', { class: 'small center' }, 'Free cards use the Midnight style in feed size. VYBORA+ unlocks every style plus Story and Square sizes.'));
}
function quickCard(kind, mode) {
  const cv = document.createElement('canvas');
  drawCard(cv, cardData(kind), effTheme(), effSize(), effEnergy(kind));
  if (mode === 'share') shareCanvas(cv, cardFile(kind), cardShareText(kind)); else saveCanvas(cv, cardFile(kind));
}

function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
function roundRect(x, X, Y, w, hh, r) {
  x.beginPath();
  if (x.roundRect) { x.roundRect(X, Y, w, hh, r); return; }
  x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + hh, r); x.arcTo(X + w, Y + hh, X, Y + hh, r); x.arcTo(X, Y + hh, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
function spaced(x, text, cx, y, px) {
  if ('letterSpacing' in x) { x.letterSpacing = px + 'px'; x.fillText(text, cx + px / 2, y); x.letterSpacing = '0px'; } else x.fillText(text, cx, y);
}
function fitText(x, text, maxW, size, min, weight) {
  let s = size; x.font = `${weight} ${s}px ${SANS}`;
  while (s > min && x.measureText(text).width > maxW) { s -= 2; x.font = `${weight} ${s}px ${SANS}`; }
}
function wrapLines(x, text, maxW) {
  const words = String(text).split(/\s+/), lines = [];
  let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  return lines;
}
function drawBars(x, T, en, W, y0) {
  const total = en.reduce((a, b) => a + b, 0) || 1;
  K.energies.forEach((e, i) => {
    const yy = y0 + i * 46 + 30, bx = 330, bw = W - 330 - 230, bh = 14;
    x.textAlign = 'left'; x.fillStyle = T.text; x.font = `700 26px ${SANS}`; x.fillText(e.name, 150, yy);
    x.fillStyle = T.light ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.14)'; roundRect(x, bx, yy - 15, bw, bh, 7); x.fill();
    const pct = en[i] / total;
    if (pct > 0) { x.fillStyle = e.color; roundRect(x, bx, yy - 15, Math.max(bh, bw * pct), bh, 7); x.fill(); }
    x.textAlign = 'right'; x.fillStyle = T.title; x.font = `800 26px ${SANS}`; x.fillText(Math.round(pct * 100) + '%', W - 150, yy);
  });
  x.textAlign = 'center';
}
function drawCard(cv, d, themeId, sizeId, showEnergy) {
  const T = K.themes.find(t => t.id === themeId) || K.themes[0];
  const S = K.sizes.find(s => s.id === sizeId) || K.sizes[0];
  const W = S.w, H = S.h;
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H);
  T.bg.forEach((c, i, arr) => g.addColorStop(arr.length === 1 ? 0 : i / (arr.length - 1), c));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(W / 2, H * 0.42, 10, W / 2, H * 0.42, W * 0.62);
  glow.addColorStop(0, rgba(T.glow, T.light ? 0.3 : 0.26)); glow.addColorStop(1, rgba(T.glow, 0));
  x.fillStyle = glow; x.fillRect(0, 0, W, H);
  x.strokeStyle = T.border; x.lineWidth = 5; roundRect(x, 36, 36, W - 72, H - 72, 34); x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  x.fillStyle = T.label; x.font = `800 30px ${SANS}`; spaced(x, d.label, W / 2, 128, 4);
  x.fillStyle = T.accent; fitText(x, d.footer, W - 200, 26, 18, '700'); x.fillText(d.footer, W / 2, H - 112);
  x.fillStyle = T.muted; x.font = `600 20px ${SANS}`; spaced(x, 'FOR FUN • NOT A PSYCHOLOGICAL ASSESSMENT', W / 2, H - 72, 2);

  const story = S.id === 'story', square = S.id === 'square';
  let symSize = story ? 210 : square ? 120 : 160;
  let maxLines = story ? 6 : square ? 3 : 5;
  const gap = story ? 40 : square ? 14 : 26, top = 168, bottom = H - 160;
  x.font = `400 34px ${SANS}`;
  const allLines = wrapLines(x, d.desc, W - 230);
  const build = () => {
    const items = [];
    if (d.nickname) items.push({ h: 46, draw: y => { x.fillStyle = T.label; x.font = `800 36px ${SANS}`; spaced(x, d.nickname.toUpperCase() + ' IS', W / 2, y + 36, 3); } });
    items.push({ h: 96, draw: y => { x.fillStyle = T.title; fitText(x, d.title, W - 170, 92, 54, '900'); x.fillText(d.title, W / 2, y + 82); } });
    items.push({ h: symSize + 24, draw: y => { x.fillStyle = T.title; x.font = `${symSize}px ${SYM}`; x.fillText(d.symbol, W / 2, y + symSize * 0.92); } });
    const lines = allLines.slice(0, maxLines);
    if (lines.length < allLines.length && lines.length) lines[lines.length - 1] = lines[lines.length - 1].replace(/[\s,.;:!?]*$/, '') + '…';
    items.push({ h: lines.length * 50, draw: y => { x.fillStyle = T.text; x.font = `400 34px ${SANS}`; lines.forEach((l, i) => x.fillText(l, W / 2, y + 36 + i * 50)); } });
    items.push({ h: 52, draw: y => { x.fillStyle = T.accent; fitText(x, d.traits, W - 200, 30, 20, '800'); x.fillText(d.traits, W / 2, y + 38); } });
    if (showEnergy && d.energies) items.push({ h: 4 * 46, draw: y => drawBars(x, T, d.energies, W, y) });
    if (d.code) items.push({ h: 34, draw: y => { x.fillStyle = T.muted; fitText(x, d.code, W - 220, 24, 16, '700'); spaced(x, d.code, W / 2, y + 26, 2); } });
    return items;
  };
  const measure = items => items.reduce((s, it) => s + it.h, 0) + gap * (items.length - 1);
  let items = build();
  while (measure(items) > bottom - top && maxLines > 1) { maxLines--; items = build(); }
  while (measure(items) > bottom - top && symSize > 80) { symSize -= 20; items = build(); }
  let y = top + Math.max(0, (bottom - top - measure(items)) / 2);
  for (const it of items) { it.draw(y); y += it.h + gap; }
}

/* ---------------- saving & sharing ---------------- */
const toBlob = cv => new Promise(res => cv.toBlob(b => res(b), 'image/png'));
async function saveCanvas(cv, filename) {
  if (isInApp()) { showImage(cv); return; }
  const blob = await toBlob(cv);
  if (!blob) { showImage(cv); return; }
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast('Card saved ✓');
}
async function shareCanvas(cv, filename, text) {
  const blob = await toBlob(cv);
  try {
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  saveCanvas(cv, filename);
}
function showImage(cv) {
  modal({ title: 'Save your card', body: [h('p', { class: 'small' }, 'Press and hold the image, then choose Save or Download.'), h('img', { src: cv.toDataURL('image/png'), class: 'save-img', alt: 'Your VYBORA card' })], actions: [{ label: 'Done' }] });
}
async function shareText(text, url, title) {
  if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  copyText(`${text} ${url}`);
}
async function copyText(s, msg) {
  try { await navigator.clipboard.writeText(s); toast(msg || 'Copied! Paste it anywhere 💜'); }
  catch (e) { modal({ title: 'Copy this', body: [h('textarea', { class: 'copybox', readonly: true, 'aria-label': 'Text to copy' }, s)], actions: [{ label: 'Done' }] }); }
}
function shareChallenge(skipAsk) {
  // Called from click handlers (first argument is the event), so only `true` skips the name prompt.
  if (!state.nickname && skipAsk !== true) { askNickname(() => shareChallenge(true), true); return; }
  const a = K.archetypes[state.result.arch];
  shareText(`I'm ${a.name} on VYBORA ✦ Take the 2-minute quiz and see how our vibes match 💞`, challengeLink(), 'VYBORA Vibe Match');
}
function askNickname(after, forShare) {
  const input = h('input', { class: 'input', type: 'text', maxlength: '20', placeholder: 'e.g. Helen', value: state.nickname, 'aria-label': 'Your name or nickname' });
  modal({
    title: forShare ? 'What should your friends see?' : 'Your name or nickname',
    body: [h('p', { class: 'small' }, 'This goes in your Vibe Match link and on your card. Letters and numbers only, up to 20.'), input],
    actions: [
      { label: forShare ? 'Continue' : 'Save', onClick: () => { state.nickname = safeName(input.value); store.set('nickname', state.nickname); if (after) after(); } },
      { label: 'Cancel', secondary: true }
    ],
    focus: input
  });
}

/* ---------------- modal & toast ---------------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}
function modal({ title, body = [], actions = [], focus = null }) {
  const root = $('#modal-root'), prev = document.activeElement;
  const close = () => { root.replaceChildren(); document.removeEventListener('keydown', onKey); if (prev && prev.focus && document.contains(prev)) prev.focus(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'modal-title' },
    h('h2', { id: 'modal-title' }, title), body,
    h('div', { class: 'actions' }, actions.map(a => h('button', { class: 'btn' + (a.secondary ? ' secondary' : ''), type: 'button', onclick: () => { close(); if (a.onClick) a.onClick(); } }, a.label))));
  root.replaceChildren(h('div', { class: 'backdrop', onclick: e => { if (e.target === e.currentTarget) close(); } }, box));
  document.addEventListener('keydown', onKey);
  (focus || box.querySelector('button')).focus();
  return close;
}

/* ---------------- install as an app ---------------- */
let deferredInstall = null;
const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isInApp = () => /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger/i.test(navigator.userAgent);
const installAvailable = () => !isStandalone() && (!!deferredInstall || (isIOS() && !isInApp()));
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; renderChrome(parseRoute().name); });
window.addEventListener('appinstalled', () => { deferredInstall = null; toast('VYBORA is installed 🎉'); renderChrome(parseRoute().name); });
async function doInstall() {
  if (deferredInstall) {
    deferredInstall.prompt();
    try { await deferredInstall.userChoice; } catch (e) { /* ignore */ }
    deferredInstall = null; renderChrome(parseRoute().name);
    return;
  }
  modal({
    title: 'Add VYBORA to your Home Screen',
    body: [h('ol', { class: 'steps' }, h('li', null, 'Open this page in Safari.'), h('li', null, 'Tap the Share button (the square with an arrow).'), h('li', null, 'Choose “Add to Home Screen”, then tap Add.'))],
    actions: [{ label: 'Got it' }]
  });
}
function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  if (!(location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) return;
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline support is optional */ });
}

/* ---------------- start ---------------- */
async function init() {
  loadState();
  $('#year').textContent = String(new Date().getFullYear());
  $('#logo').addEventListener('click', () => go('home'));
  $('#plusPill').addEventListener('click', () => go('plus'));
  $('#installBtn').addEventListener('click', doInstall);
  const params = new URLSearchParams(location.search);
  const hadMatch = params.has('m'), unlock = params.get('unlock');
  const hadRef = params.has('ref'), refParam = params.get('ref');
  const incoming = hadMatch ? parseMatch(params.get('m')) : null;
  if (hadMatch || hadRef || params.has('unlock')) {
    params.delete('m'); params.delete('unlock'); params.delete('ref');
    const qs = params.toString();
    history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
  }
  try { await initPlus(); } catch (e) { console.warn('VYBORA: could not check VYBORA+ pass', e); }
  if (hadRef && refOn()) setPendingRef(refParam, false);
  render();
  if (unlock) await activate(unlock);
  if (incoming) handleIncoming(incoming);
  else if (hadMatch) toast('That Vibe Match link looks incomplete — ask your friend to send it again.');
  if (plus.expired && !sess.get('expiredShown')) { sess.set('expiredShown', '1'); toast('Your VYBORA+ pass has ended — renew anytime in Plus'); }
  registerSW();
}

window.VYBORA_API = Object.freeze({ version: VERSION, drawCard, computeCore, vibeMatch, archIndex, archPair, computePack });
init();
})();
