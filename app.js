'use strict';
/* ---------- helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('cs_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { localStorage.setItem('cs_' + k, JSON.stringify(v)); }
};
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 1800); }
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const icon = n => `<svg class="i"><use href="#i-${n}"/></svg>`;

/* ---------- pictures ---------- */
let PICS = { words: {}, topics: {} };   // word -> file in img/pics (made by tools/pictures.js)
const picSrc = f => `img/pics/${f}.webp`;
const hasPic = w => !!PICS.words[w.s];
function pic(w, cls = '') {
  return hasPic(w) ? `<span class="pic ${cls}"><img src="${picSrc(PICS.words[w.s])}" alt="" loading="lazy"></span>`
    : `<span class="pic none ${cls}"><small>${w.mine ? 'your word' : 'grammar word'}</small></span>`;
}
// words you can really picture, used to illustrate sentences and rules
const CONCRETE = new Set(['food', 'drinks', 'objects', 'family', 'place', 'animals', 'sport', 'weather', 'travel', 'body', 'activity', 'holidays', 'China', 'work', 'colours', 'clothes', 'home', 'city', 'nature', 'tech']);
const concrete = w => hasPic(w) && (CONCRETE.has(w.topic) || '咖啡 狗 牛肉 爸爸 妈妈'.split(' ').includes(w.s));
const picStrip = ws => ws.length ? `<div class="pics">${ws.map(w => pic(w, 'mini')).join('')}</div>` : '';
function wordsIn(text, max) {
  const out = [];
  for (const w of WORDS.filter(concrete).sort((a, b) => b.s.length - a.s.length)) {
    if (text.includes(w.s)) { out.push([text.indexOf(w.s), w]); text = text.replaceAll(w.s, ' '.repeat(w.s.length)); }
  }
  return out.sort((a, b) => a[0] - b[0]).slice(0, max).map(x => x[1]);
}

/* ---------- brush characters ----------
   Draws characters from the stroke data, so they look handwritten and match the Write tab.
   Until the data arrives (or if there is none) the normal font shows. */
const isHan = c => /[㐀-鿿]/.test(c);
const strokeData = {};
const getStrokes = c => strokeData[c] = strokeData[c] || fetch('data/strokes/' + c + '.json').then(r => { if (!r.ok) throw new Error('no strokes'); return r.json(); }).catch(e => { delete strokeData[c]; throw e; });
const kai = text => [...text].map(c => isHan(c) ? `<span class="kai" data-kai="${c}">${c}</span>` : esc(c)).join('');
function drawKai(root) {
  root.querySelectorAll('[data-kai]').forEach(el => {
    const c = el.dataset.kai; el.removeAttribute('data-kai');
    getStrokes(c).then(d => { el.innerHTML = `<svg viewBox="0 0 1024 1024" role="img" aria-label="${c}"><g transform="translate(0 900) scale(1 -1)">${d.strokes.map(p => `<path d="${p}"/>`).join('')}</g></svg>`; }).catch(() => {});
  });
}

/* ---------- pinyin ---------- */
const TONES = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', v: 'ǖǘǚǜ' };
function markSyllable(syl, tone) {
  syl = syl.replace(/u:|ü/g, 'v');
  if (!tone || tone === 5 || tone === 0) return syl.replace(/v/g, 'ü');
  let idx = -1;
  const low = syl.toLowerCase();
  if (low.includes('a')) idx = low.indexOf('a');
  else if (low.includes('e')) idx = low.indexOf('e');
  else if (low.includes('ou')) idx = low.indexOf('o');
  else { for (let i = low.length - 1; i >= 0; i--) if ('iouv'.includes(low[i])) { idx = i; break; } }
  if (idx < 0) return syl.replace(/v/g, 'ü');
  const ch = low[idx], m = TONES[ch][tone - 1];
  const out = syl.slice(0, idx) + (syl[idx] === ch ? m : m.toUpperCase()) + syl.slice(idx + 1);
  return out.replace(/v/g, 'ü');
}
// "zuo2 tian1" or "zuo2tian1" -> "zuótiān"
function numToMarks(s) {
  return s.replace(/([a-zA-Züv:]+)([0-5])/g, (_, syl, t) => markSyllable(syl, +t)).replace(/u:|v/g, 'ü');
}
function cedictPinyin(p) { // "jian4 zhu4 shi1" -> "jiànzhùshī"
  const parts = p.split(' ').map(x => numToMarks(x));
  let out = '';
  parts.forEach((x, i) => { if (i && /^[aeoāáǎàēéěèōóǒò]/i.test(x)) out += "'"; out += x; });
  return out;
}
// remove tones, spaces, punctuation; ü->v
function bare(s) {
  // ü/v/u: all count as u, so "nver", "nuer" and "nǚ'ér" match
  return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/u:|v/g, 'u')
    .replace(/[0-9\s'’\-·.,!?？！。，]/g, '');
}
// keep tones, drop spaces/punctuation, numbers -> marks
function toned(s) {
  return numToMarks(String(s).toLowerCase()).normalize('NFC').replace(/[\s'’\-·.,!?？！。，]/g, '');
}
const hasTone = s => /[0-5]/.test(s) || /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/i.test(s);
// target alternatives: "kànjiàn / kàndào", "háizi(men)"
function pinyinAlts(p) {
  const alts = [];
  p.split('/').forEach(x => {
    x = x.trim(); if (!x) return;
    alts.push(x.replace(/[()]/g, ''));
    alts.push(x.replace(/\([^)]*\)/g, ''));
  });
  return alts;
}
function checkPinyin(input, target) {
  const alts = pinyinAlts(target);
  if (alts.some(a => bare(a) === bare(input))) {
    if (!hasTone(input)) return { ok: true };
    // tones given: compare with tones; neutral tone in target is lenient
    const inT = toned(input);
    const good = alts.some(a => {
      const t = toned(a);
      if (t === inT) return true;
      // allow user tone where target is neutral (no mark)
      if (t.length !== inT.length) return false;
      for (let i = 0; i < t.length; i++) {
        if (t[i] === inT[i]) continue;
        if (bare(t[i]) === bare(inT[i]) && bare(t[i]) === t[i]) continue;
        return false;
      }
      return true;
    });
    return good ? { ok: true } : { ok: true, toneWarn: true };
  }
  return { ok: false };
}
/* ---------- English check ---------- */
const STOP = /^(to|a|an|the|be)\s+/;
function enNorm(s) { return s.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim().replace(STOP, '').replace(STOP, ''); }
function lev(a, b) { const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
function checkEnglish(input, target) {
  const u = enNorm(input); if (!u) return false;
  const alts = target.split(/[;,/]| or /).map(enNorm).filter(Boolean);
  // also the text inside parentheses-free full string
  alts.push(enNorm(target));
  return alts.some(a => a === u || (u.length >= 5 && lev(a, u) <= 1) || (u.length >= 4 && a.split(' ').length <= 3 && a.split(' ').includes(u) && u.length >= a.length / 2));
}

/* ---------- state ---------- */
let WORDS = [], SENTS = [], RULES = [], DICT = null;
const S = {
  script: store.get('script', 'both'),   // both = simplified big, traditional small
  mode: store.get('mode', 'py'),
  lectures: store.get('lectures', []),     // empty = all
  progress: store.get('progress', {}),     // key -> {b: box, d: due}
  mine: store.get('mine', []),
  stats: store.get('stats', { right: 0, wrong: 0, streak: 0, best: 0 }),
  level: store.get('level', 'mine'),       // 'mine' = words from the lectures, 1-3 = not studied yet, up to HSK 3
  topic: 'all',                            // chosen topic inside an HSK level
  studied: new Set(store.get('studied', [])), // HSK words Mattia moved to their own words
};
const zh = o => S.script === 'trad' ? o.t : o.s;
const zhOther = o => S.script === 'trad' ? o.s : o.t;
// small second script line, only in 'both' mode and when it differs
const zhSub = o => S.script === 'both' && o.t && o.t !== o.s ? `<div class="sub zh">${esc(o.t)}</div>` : '';
const wkey = w => w.s + '|' + bare(w.p);
const saveProgress = () => store.set('progress', S.progress);

/* Words with lec 101 / 102 / 103 are HSK 1 / 2 / 3 words that no lecture has covered (tools/build_hsk.py).
   They stay out of the normal practice until "Add to my words", or until they are added by hand or by a lecture. */
const AHEAD = 100;
const isAhead = w => w.lec > AHEAD && !S.studied.has(wkey(w));
const lectureWords = () => WORDS.filter(w => w.lec < AHEAD);
function allWords() {
  const have = new Set(lectureWords().map(w => w.s));
  const added = new Map(S.mine.filter(w => !have.has(w.s)).map(w => [w.s, w]));
  // a word added by hand wins over the same HSK word, but keeps its example
  const base = WORDS.filter(w => !(w.lec > AHEAD && added.has(w.s)));
  const mine = [...added.values()].map(m => { const h = WORDS.find(w => w.lec > AHEAD && w.s === m.s); return h ? { ...m, ex: m.ex || h.ex, type: m.type || h.type, topic: m.topic || h.topic, hsk: h.hsk } : m; });
  return base.concat(mine);
}
const myWords = () => allWords().filter(w => !isAhead(w));
// words of the level chosen at the top of the page
const levelWords = () => S.level === 'mine' ? myWords() : allWords().filter(w => isAhead(w) && w.lec === AHEAD + S.level);
function lectureList() { return [...new Set(myWords().map(w => w.lec))].sort((a, b) => a - b); }
const lecLabel = l => l === 1 ? 'Basics' : l === 0 ? 'No lecture' : l > AHEAD ? `From HSK ${l - AHEAD}` : 'Lecture ' + l;

/* ---------- level: my words, or new ones up to HSK 3 ---------- */
const levelSeg = () => [['mine', 'My words'], [1, 'HSK 1'], [2, 'HSK 2'], [3, 'HSK 3']].map(([v, l]) => `<button data-level="${v}" class="${S.level === v ? 'on' : ''}" aria-pressed="${S.level === v}">${l}</button>`).join('');
const drawLevels = () => document.querySelectorAll('.levels').forEach(el => { el.innerHTML = levelSeg(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-level]'); if (!b) return;
  S.level = b.dataset.level === 'mine' ? 'mine' : +b.dataset.level; store.set('level', S.level);
  S.topic = 'all'; cur = null; openWord = null; revealed.clear();
  showTab(document.querySelector('nav button.active').dataset.tab);
});
const topicChips = ws => [['all', 'All'], ...[...new Set(ws.map(w => w.topic))].map(t => [t, topicName(t)])].map(([v, l]) => `<button data-t="${esc(v)}" class="${S.topic === v ? 'on' : ''}">${esc(l)}</button>`).join('');
const inTopic = w => S.topic === 'all' || w.topic === S.topic;
// the same row of chips for Quiz, Words and Sentences; go() draws the page again
function drawTopicChips(el, go) {
  el.innerHTML = topicChips(levelWords());
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; S.topic = b.dataset.t; go(); };
}
function setStudied(w, yes) {
  if (yes) S.studied.add(wkey(w)); else S.studied.delete(wkey(w));
  store.set('studied', [...S.studied]);
  toast(yes ? 'Added to your words' : `Back to HSK ${w.lec - AHEAD}`);
}
const studiedButton = w => w.lec > AHEAD ? `<button class="btn ghost small" data-studied="${esc(wkey(w))}">${isAhead(w) ? `${icon('add')} Add to my words` : `${icon('undo')} Back to HSK ${w.lec - AHEAD}`}</button>` : '';

/* ---------- speech ---------- */
// Bluetooth headphones sleep when nothing plays and lose the first half second when they wake up.
// So we play a hum too low and quiet to hear, give them time to wake, speak, and keep the hum on for a while.
const Sound = {
  WAKE: 800, HOLD: 60000,   // ms: head start before the voice, and how long to stay awake after it
  ctx: null, readyAt: 0, holdTimer: 0,
  // returns how many ms to wait before speaking (0 when already awake)
  wake() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return 0;
    try {
      // still awake, or already waking up from a tap a moment ago: nothing to start
      if (!this.ctx || (this.ctx.state !== 'running' && Date.now() >= this.readyAt)) {
        this.sleep();
        this.ctx = new AC();
        const hum = this.ctx.createOscillator(), vol = this.ctx.createGain();
        hum.frequency.value = 30; vol.gain.value = 0.002;   // not pure silence: browsers switch silent audio off
        hum.connect(vol).connect(this.ctx.destination); hum.start();
        this.ctx.resume().catch(() => {});
        this.readyAt = Date.now() + this.WAKE;
      }
    } catch { return 0; }
    this.hold();
    return Math.max(0, this.readyAt - Date.now());
  },
  hold() { clearTimeout(this.holdTimer); this.holdTimer = setTimeout(() => this.sleep(), this.HOLD); },
  sleep() { clearTimeout(this.holdTimer); if (this.ctx) this.ctx.close().catch(() => {}); this.ctx = null; }
};
let speakTimer = 0, utterance = null;
function speak(text) {
  if (!('speechSynthesis' in window)) { toast('Speech not supported in this browser'); return; }
  clearTimeout(speakTimer);
  speechSynthesis.cancel();
  const wait = Sound.wake();
  if (wait) speakTimer = setTimeout(() => say(text), wait); else say(text);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(speakTimer); Sound.sleep(); } });
function say(text) {
  const u = new SpeechSynthesisUtterance(text);
  const lang = S.script === 'trad' ? 'zh-TW' : 'zh-CN';
  const voices = speechSynthesis.getVoices();
  u.voice = voices.find(v => v.lang.replace('_', '-') === lang) || voices.find(v => /^zh/i.test(v.lang)) || null;
  u.lang = u.voice ? u.voice.lang : lang; u.rate = 0.8;
  u.onend = () => { if (utterance === u) Sound.hold(); };
  utterance = u;   // keep a reference, or the browser may drop it before onend
  speechSynthesis.speak(u);
}
const spk = text => `<button class="speak" data-say="${esc(text)}" aria-label="Listen">${icon('speak')}</button>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) { e.stopPropagation(); speak(b.dataset.say); } });

/* ---------- tabs ---------- */
document.querySelectorAll('nav button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
function showTab(name) {
  drawLevels();
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.id === 'tab-' + name));
  if (name === 'words') renderWords();
  if (name === 'sentences') renderSentences();
  if (name === 'rules') renderRules();
  if (name === 'add') { renderMine(); loadDict(); }
  if (name === 'quiz') renderQuizChrome();
  if (name === 'write') renderWriteChrome();
  window.scrollTo(0, 0);
}

/* ---------- QUIZ ---------- */
const MODES = [['py', '汉字 → pinyin'], ['en', '汉字 → English'], ['pick', 'English → 汉字'], ['pe', 'pinyin → English'], ['ep', 'English → pinyin'], ['mix', 'Mixed']];
// typed-answer modes: what is shown, and what is asked
const TYPED = {
  py: { q: 'Write the pinyin (tones optional)', ph: 'e.g. zuotian' },
  en: { q: 'What does it mean in English?', ph: 'e.g. yesterday' },
  pe: { q: 'What does it mean in English?', ph: 'e.g. yesterday' },
  ep: { q: 'Write it in pinyin (tones optional)', ph: 'e.g. zuotian' },
};
const BOX_WAIT = [0, 10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 21 * 864e5];
let cur = null, lastKey = null;

function renderQuizChrome() {
  $('#quizModes').innerHTML = MODES.map(([k, l]) => `<button data-m="${k}" class="${S.mode === k ? 'on' : ''}">${l}</button>`).join('');
  $('#quizModes').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.mode = b.dataset.m; store.set('mode', S.mode); renderQuizChrome(); nextQuestion(); };
  drawLevels();
  if (S.level !== 'mine') {
    drawTopicChips($('#quizLectures'), () => { renderQuizChrome(); nextQuestion(); });
    renderStats();
    if (!cur) nextQuestion();
    return;
  }
  const lecs = lectureList();
  $('#quizLectures').innerHTML = `<button data-l="all" class="${S.lectures.length ? '' : 'on'}">All</button>` +
    lecs.map(l => `<button data-l="${l}" class="${S.lectures.includes(l) ? 'on' : ''}">${lecLabel(l)}</button>`).join('');
  $('#quizLectures').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l === 'all') S.lectures = [];
    else { const l = +b.dataset.l; S.lectures = S.lectures.includes(l) ? S.lectures.filter(x => x !== l) : [...S.lectures, l]; }
    store.set('lectures', S.lectures); renderQuizChrome(); nextQuestion();
  };
  renderStats();
  if (!cur) nextQuestion();
}
function quizPool() {
  const all = levelWords();
  if (S.level !== 'mine') return all.filter(inTopic);
  return S.lectures.length ? all.filter(w => S.lectures.includes(w.lec)) : all;
}
function pickWord() {
  const pool = quizPool(); if (!pool.length) return null;
  const now = Date.now();
  const cand = pool.filter(w => wkey(w) !== lastKey || pool.length === 1);
  const due = cand.filter(w => { const p = S.progress[wkey(w)]; return !p || p.d <= now; });
  const list = due.length ? due : cand;
  // weight: lower box = more likely; unseen words slightly less than failed ones
  const weights = list.map(w => { const p = S.progress[wkey(w)]; if (!p) return 3; return Math.max(1, 6 - p.b) * (p.b === 0 ? 2 : 1); });
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { r -= weights[i]; if (r <= 0) return list[i]; }
  return list[list.length - 1];
}
function nextQuestion() {
  const w = pickWord();
  const card = $('#quizCard');
  if (!w) { card.innerHTML = '<div class="empty">No words in this selection.</div>'; return; }
  lastKey = wkey(w);
  let mode = S.mode === 'mix' ? ['py', 'en', 'pick', 'pe', 'ep'][Math.random() * 5 | 0] : S.mode;
  cur = { w, mode, done: false };
  if (mode === 'pick') {
    const near = levelWords().filter(x => x.s !== w.s), pool = near.length >= 3 ? near : allWords().filter(x => x.s !== w.s);
    const opts = shuffle([w, ...shuffle(pool.slice()).slice(0, 3)]);
    card.innerHTML = `<div class="q">Which one means…</div>${pic(w)}<div class="prompt en">${esc(w.e)}</div>
      <div class="choices">${opts.map(o => `<button class="zh" data-s="${esc(o.s)}">${kai(zh(o))}</button>`).join('')}</div><div id="after"></div>`;
    drawKai(card);
    card.querySelector('.choices').onclick = e => {
      const b = e.target.closest('button'); if (!b || cur.done) return;
      const ok = b.dataset.s === w.s;
      card.querySelectorAll('.choices button').forEach(x => { if (x.dataset.s === w.s) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      finish(ok);
    };
  } else {
    const T = TYPED[mode];
    // the character hints would give the answer away when no character is shown
    const showHint = w.hint && (mode === 'py' || mode === 'en');
    const prompt = mode === 'pe' ? `<div class="prompt pinyin">${esc(w.p)} ${spk(zh(w))}</div>`
      : mode === 'ep' ? `${pic(w)}<div class="prompt en">${esc(w.e)}</div>`
      : `${mode === 'py' ? pic(w) : ''}<div class="prompt zh">${kai(zh(w))}</div>${zhSub(w)}`; // the picture would give the English away
    card.innerHTML = `<div class="q">${T.q}</div>${prompt}
      <input class="answer-input" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${T.ph}">
      <div class="row"><button class="btn" id="checkBtn">Check</button>${showHint ? `<button class="btn ghost" id="hintBtn">${icon('hint')} Hint</button>` : ''}<button class="btn ghost" id="dunno">Show me</button></div><div id="hintBox"></div><div id="after"></div>`;
    drawKai(card);
    const hb = $('#hintBtn'); if (hb) hb.onclick = () => { $('#hintBox').innerHTML = `<div class="hint-box">${icon('hint')}<span>${esc(w.hint)}</span></div>`; hb.remove(); inp.focus(); };
    const inp = $('#ans');
    setTimeout(() => inp.focus(), 50);
    const go = () => {
      if (cur.done) return nextQuestion();
      const v = inp.value.trim(); if (!v) return;
      if (mode === 'py') { const r = checkPinyin(v, w.p); finish(r.ok, r.toneWarn); }
      else if (mode === 'ep') {
        // other words with the same English also count (e.g. two words for "to be")
        const same = allWords().filter(x => x === w || enNorm(x.e) === enNorm(w.e));
        const rs = same.map(x => checkPinyin(v, x.p)), r = rs.find(x => x.ok && !x.toneWarn) || rs.find(x => x.ok) || rs[0];
        finish(r.ok, r.toneWarn, true);
      } else {
        // pinyin alone can be ambiguous: accept the meaning of any word with the same pinyin
        const same = mode === 'pe' ? allWords().filter(x => x === w || x.p === w.p) : [w];
        finish(same.some(x => checkEnglish(v, x.e)), false, true);
      }
    };
    $('#checkBtn').onclick = go;
    inp.onkeydown = e => { if (e.key === 'Enter') go(); };
    $('#dunno').onclick = () => { if (!cur.done) finish(false); };
  }
}
function finish(ok, toneWarn, canOverride) {
  const w = cur.w; cur.done = true;
  grade(w, ok);
  const after = $('#after');
  const verdict = ok ? (toneWarn ? `<div class="verdict warn">Right word, check the tones</div>` : `<div class="verdict ok">Correct ✓</div>`) : `<div class="verdict bad">Not quite</div>`;
  after.innerHTML = verdict + wordReveal(w) +
    `<div class="row">${!ok && canOverride ? '<button class="btn ghost small" id="override">I was right</button>' : ''}${isAhead(w) ? studiedButton(w) : ''}<button class="btn" id="nextBtn">Next ${icon('next')}</button></div>`;
  drawKai(after);
  $('#nextBtn').onclick = nextQuestion;
  const sb = after.querySelector('[data-studied]'); if (sb) sb.onclick = () => { setStudied(w, true); sb.remove(); renderStats(); };
  const ov = $('#override'); if (ov) ov.onclick = () => { S.stats.wrong--; grade(w, true, true); ov.remove(); after.querySelector('.verdict').className = 'verdict ok'; after.querySelector('.verdict').textContent = 'Counted as correct ✓'; };
  const cb = $('#checkBtn'); if (cb) cb.remove();
  const dn = $('#dunno'); if (dn) dn.remove();
  const hb2 = $('#hintBtn'); if (hb2) hb2.remove(); const hbox = $('#hintBox'); if (hbox) hbox.innerHTML = '';
  $('#nextBtn').focus({ preventScroll: true });
  if (cur.mode !== 'py') speak(zh(w));
}
function grade(w, ok, isOverride) {
  const k = wkey(w), p = S.progress[k] || { b: 0, d: 0 };
  if (ok) { p.b = Math.min(5, (isOverride ? 0 : p.b) + 1); S.stats.right++; S.stats.streak++; S.stats.best = Math.max(S.stats.best, S.stats.streak); }
  else { p.b = 0; S.stats.wrong++; S.stats.streak = 0; }
  p.d = Date.now() + BOX_WAIT[p.b];
  S.progress[k] = p; saveProgress(); store.set('stats', S.stats); renderStats();
}
function renderStats() {
  const all = levelWords(), learned = all.filter(w => (S.progress[wkey(w)] || {}).b >= 3).length;
  $('#quizStats').innerHTML = `<div class="bar"><i style="width:${all.length ? learned / all.length * 100 : 0}%"></i></div>Streak ${S.stats.streak} · best ${S.stats.best} · ${learned}/${all.length} words well known`;
}
function wordReveal(w) {
  const shown = cur && ['pick', 'ep', 'py'].includes(cur.mode);
  return `<div class="reveal">${shown ? '' : pic(w)}<div class="big zh">${kai(zh(w))} ${spk(zh(w))}</div>
    ${zhOther(w) !== zh(w) ? `<div class="q zh">${S.script === 'trad' ? 'Simplified' : 'Traditional'}: ${esc(zhOther(w))}</div>` : ''}
    <div class="py">${esc(w.p)}</div><div class="en">${esc(w.e)}</div>${w.hint ? `<div class="hint-box">${icon('hint')}<span>${esc(w.hint)}</span></div>` : ''}${exBlock(w.ex)}</div>`;
}
function exBlock(ex) {
  if (!ex || !(ex.s || ex.t)) return '';
  return `<div class="ex"><div class="zh">${esc(zh(ex) || ex.s)} ${spk(zh(ex) || ex.s)}</div>${zhSub(ex)}<div class="py">${esc(ex.p)}</div><div class="en">${esc(ex.e)}</div></div>`;
}

/* ---------- WORDS ---------- */
let wordLec = 'all', openWord = null;
function renderWords() {
  const mineOnly = S.level === 'mine', lecs = lectureList();
  if (!mineOnly) drawTopicChips($('#wordLectures'), renderWords);
  else $('#wordLectures').innerHTML = `<button data-l="all" class="${wordLec === 'all' ? 'on' : ''}">All</button>` +
    lecs.map(l => `<button data-l="${l}" class="${wordLec === l ? 'on' : ''}">${lecLabel(l)}</button>`).join('');
  if (mineOnly) $('#wordLectures').onclick = e => { const b = e.target.closest('button'); if (!b) return; wordLec = b.dataset.l === 'all' ? 'all' : +b.dataset.l; renderWords(); };
  const q = $('#wordSearch').value.trim();
  // a search looks everywhere, so a word is found whatever the level
  let list = q ? allWords() : levelWords();
  if (!q && !mineOnly) list = list.filter(inTopic);
  if (!q && mineOnly && wordLec !== 'all') list = list.filter(w => w.lec === wordLec);
  if (q) {
    const b = bare(q), qe = q.toLowerCase();
    list = list.filter(w => w.s.includes(q) || w.t.includes(q) || (b && bare(w.p).includes(b)) || w.e.toLowerCase().includes(qe)).sort((x, y) => isAhead(x) - isAhead(y));
  }
  $('#wordCount').textContent = q || mineOnly ? `${list.length} words` : `${list.length} new words, not in your lectures yet`;
  $('#wordList').innerHTML = list.map(w => {
    const p = S.progress[wkey(w)], b = p ? p.b : 0;
    const k = wkey(w);
    return `<div class="word" data-k="${esc(k)}">${pic(w, 'small')}<div class="big zh">${esc(zh(w))}${zhSub(w)}</div><div class="meta"><div class="py">${esc(w.p)}</div><div class="en">${esc(w.e)}</div></div>
      ${q && isAhead(w) ? `<span class="tag">HSK ${w.hsk}</span>` : ''}<div class="dots" title="How well you know it">${'<b>●</b>'.repeat(b)}${'●'.repeat(5 - b)}</div></div>
      ${openWord === k ? `<div class="detail">${zhOther(w) !== zh(w) ? `<span class="zh">${esc(zhOther(w))}</span> · ` : ''}${w.type ? `<span class="tag">${esc(w.type)}</span>` : ''}${w.topic ? `<span class="tag">${esc(topicName(w.topic))}</span>` : ''}${isAhead(w) ? '<span class="tag">Not studied yet</span>' : w.lec > AHEAD ? '' : `<span class="tag">${lecLabel(w.lec)}</span>`}${w.hsk ? `<span class="tag">HSK ${w.hsk}</span>` : ''} ${spk(zh(w))}
        ${w.hint ? `<div class="hint-box">${icon('hint')}<span>${esc(w.hint)}</span></div>` : ''}${exBlock(w.ex)}${w.fix ? `<div class="fix">✎ ${esc(w.fix)}</div>` : ''}<div class="row" style="justify-content:flex-start"><button class="btn ghost small" data-practise="${esc(k)}">${icon('write')} Practise writing</button>${studiedButton(w)}${familyButtons(w)}</div></div>` : ''}`;
  }).join('') || '<div class="empty">Nothing found. Try the Add tab.</div>';
}
$('#wordSearch').oninput = () => renderWords();
$('#wordList').onclick = e => { if (e.target.closest('[data-family]')) return; const st = e.target.closest('[data-studied]'); if (st) { const w = allWords().find(x => wkey(x) === st.dataset.studied); if (w) { setStudied(w, isAhead(w)); renderWords(); } return; } const pb = e.target.closest('[data-practise]'); if (pb) { const w = allWords().find(x => wkey(x) === pb.dataset.practise); if (w) practiseWriting(w); return; } const r = e.target.closest('.word'); if (!r) return; openWord = openWord === r.dataset.k ? null : r.dataset.k; renderWords(); };

/* ---------- SENTENCES ---------- */
let sit = 'all';
const revealed = new Set();
function renderSentences() {
  // HSK levels: the example sentence of every new word, by topic
  const mineOnly = S.level === 'mine', sits = [...new Set(SENTS.map(s => s.sit))];
  if (!mineOnly) drawTopicChips($('#sentSituations'), renderSentences);
  else $('#sentSituations').innerHTML = `<button data-s="all" class="${sit === 'all' ? 'on' : ''}">All</button>` + sits.map(s => `<button data-s="${esc(s)}" class="${sit === s ? 'on' : ''}">${esc(s)}</button>`).join('');
  if (mineOnly) $('#sentSituations').onclick = e => { const b = e.target.closest('button'); if (!b) return; sit = b.dataset.s; renderSentences(); };
  const practice = $('#practiceMode').checked, showPy = $('#showPinyin').checked;
  const list = mineOnly ? SENTS.filter(s => sit === 'all' || s.sit === sit)
    : levelWords().filter(w => w.ex && inTopic(w)).map(w => ({ ...w.ex, id: 'w' + w.id, word: w, words: [w.id] }));
  $('#sentList').innerHTML = list.map(s => {
    const hide = practice && !revealed.has(String(s.id));
    const nw = s.new && s.new.length ? `<div class="newwords">${s.new.map(n => `<button data-new='${esc(JSON.stringify(n))}' class="zh">${esc(zh(n))} <small>new</small></button>`).join('')}</div>` : '';
    const pics = picStrip(s.words.map(i => WORDS[i]).filter(w => w && concrete(w)).slice(0, 3));
    return `<div class="card sent" data-id="${s.id}">${pics}
      ${practice ? `<div class="practice-en">${esc(s.e)}</div>` : ''}
      <div class="${hide ? 'hidden' : ''}">
        <div class="zh">${esc(zh(s))} ${spk(zh(s))}</div>${zhSub(s)}
        ${showPy || practice ? `<div class="py">${esc(s.p)}</div>` : ''}
        ${practice ? '' : `<div class="en">${esc(s.e)}</div>`}
        ${nw}${s.word ? `<div class="fix"><span class="zh">${esc(zh(s.word))}</span> ${esc(s.word.p)} · ${esc(s.word.e)}</div>` : ''}
      </div>
      ${hide ? '<button class="btn ghost small reveal-btn">Say it out loud, then tap to check</button>' : ''}
    </div>`;
  }).join('');
}
$('#practiceMode').onchange = () => { revealed.clear(); renderSentences(); };
$('#showPinyin').onchange = renderSentences;
$('#sentList').onclick = e => {
  if (e.target.closest('.reveal-btn')) { revealed.add(e.target.closest('.sent').dataset.id); renderSentences(); return; }
  const nb = e.target.closest('[data-new]');
  if (nb) { const n = JSON.parse(nb.dataset.new); openAddDialog({ s: n.s, t: n.t, p: n.p ? cedictPinyin(n.p) : '', e: n.e }); }
};

/* ---------- RULES ---------- */
function renderRules() {
  const groups = {};
  RULES.filter(r => S.level === 'mine' ? !r.hsk : r.hsk === S.level).forEach(r => (groups[r.rule] = groups[r.rule] || []).push(r));
  $('#ruleList').innerHTML = Object.entries(groups).map(([rule, rs]) => `<div class="card"><h2 style="margin-top:0">${esc(rule)}</h2>${rs[0].how ? `<p class="how">${esc(rs[0].how)}</p>` : ''}
    ${rs.map(r => `<div class="ex">${picStrip(wordsIn(r.s, 2))}<div class="zh">${esc(zh(r))} ${spk(zh(r))}</div>${zhSub(r)}<div class="py">${esc(r.p)}</div><div class="en">${esc(r.e)}</div>${r.note ? `<div class="fix">${esc(r.note)}</div>` : ''}</div>`).join('')}</div>`).join('');
}

/* ---------- ADD ---------- */
async function loadDict() {
  if (DICT) return;
  $('#addResults').innerHTML = '<div class="empty">Loading dictionary…</div>';
  try {
    const r = await fetch('data/dict.json'); const raw = await r.json();
    DICT = raw.map(x => ({ s: x[0], t: x[1], pn: x[2], p: cedictPinyin(x[2]), b: bare(x[2]), e: x[3], f: x[4] }));
    $('#addResults').innerHTML = '';
    if ($('#addSearch').value) searchDict();
  } catch { $('#addResults').innerHTML = '<div class="empty">Could not load the dictionary. Are you online?</div>'; }
}
function searchDict() {
  const q = $('#addSearch').value.trim(), out = $('#addResults');
  if (!q) { out.innerHTML = ''; return; }
  if (!DICT) return;
  const b = bare(q), isZh = /[\u3400-\u9fff]/.test(q), tones = hasTone(q) ? toned(q) : null;
  let res;
  if (isZh) res = DICT.filter(d => d.s.includes(q) || d.t.includes(q));
  else if (/^[a-zü:\s'0-5āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+$/i.test(q)) {
    res = DICT.filter(d => d.b === b);
    if (tones) res.sort((x, y) => (toned(y.p) === tones) - (toned(x.p) === tones));
    if (res.length < 8) res = res.concat(DICT.filter(d => d.b !== b && d.b.startsWith(b)).slice(0, 15));
    // English fallback (e.g. "apple")
    if (b.length >= 3) { const re = new RegExp('(^|[^a-z])' + q.toLowerCase().replace(/[^a-z ]/g, '') + '([^a-z]|$)'); res = res.concat(DICT.filter(d => re.test(d.e.toLowerCase())).slice(0, 15)); }
  } else { const qe = q.toLowerCase(); res = DICT.filter(d => d.e.toLowerCase().includes(qe)); }
  const seen = new Set(); res = res.filter(d => !seen.has(d.s + d.pn) && seen.add(d.s + d.pn)).slice(0, 30);
  const have = new Set(myWords().map(w => w.s));
  out.innerHTML = res.length ? res.map((d, i) => `<div class="word" data-i="${i}"><div class="big zh">${esc(zh(d))}</div><div class="meta"><div class="py">${esc(d.p)}</div><div class="en">${esc(d.e)}</div></div>
      ${have.has(d.s) ? '<span class="tag">have it</span>' : '<button class="btn small">Add</button>'}</div>`).join('') : '<div class="empty">No match. Check the spelling, or add it by hand below.</div>';
  out.innerHTML += `<div class="row"><button class="btn ghost small" id="manualAdd">Add by hand</button></div>`;
  out._res = res;
}
let addTimer;
$('#addSearch').oninput = () => { clearTimeout(addTimer); addTimer = setTimeout(searchDict, 200); };
$('#addResults').onclick = e => {
  if (e.target.id === 'manualAdd') return openAddDialog({ s: '', t: '', p: '', e: '' });
  const r = e.target.closest('.word'); if (!r || !e.target.closest('button')) { if (r) speak(zh($('#addResults')._res[+r.dataset.i])); return; }
  const d = $('#addResults')._res[+r.dataset.i];
  openAddDialog({ s: d.s, t: d.t, p: d.p, e: d.e.split(';').slice(0, 2).join(';').replace(/CL:.*/, '').trim() });
};
function openAddDialog(w) {
  const lastLec = store.get('lastLec', Math.max(...lectureWords().map(x => x.lec)));
  $('#dlgBody').innerHTML = `<h2 style="margin-top:0">Add a word</h2>
    <label>Characters (simplified)</label><input id="f_s" class="zh" value="${esc(w.s)}">
    <label>Characters (traditional)</label><input id="f_t" class="zh" value="${esc(w.t || w.s)}">
    <label>Pinyin (numbers like zuo2tian1 are turned into tones)</label><input id="f_p" value="${esc(w.p)}" autocapitalize="off">
    <label>Meaning in English</label><input id="f_e" value="${esc(w.e)}">
    <label>Lecture</label><input id="f_l" type="number" inputmode="numeric" value="${lastLec}">
    <label>Topic (optional)</label><input id="f_topic" value="">
    <label>Memory hint (optional, e.g. 'a man at his desk, busy coding')</label><input id="f_hint" value="">
    <label>Example sentence (optional, any format)</label><textarea id="f_ex" rows="2"></textarea>
    <div class="row"><button class="btn ghost" id="f_cancel">Cancel</button><button class="btn" id="f_save">Save</button></div>`;
  const dlg = $('#dlg'); dlg.showModal();
  $('#f_p').onblur = () => { $('#f_p').value = numToMarks($('#f_p').value); };
  $('#f_cancel').onclick = () => dlg.close();
  $('#f_save').onclick = () => {
    const nw = { s: $('#f_s').value.trim(), t: $('#f_t').value.trim() || $('#f_s').value.trim(), p: numToMarks($('#f_p').value.trim()), e: $('#f_e').value.trim(),
      lec: +$('#f_l').value || 0, topic: $('#f_topic').value.trim(), type: '', ex: null, note: $('#f_ex').value.trim(), hint: $('#f_hint').value.trim() || undefined, mine: true, added: new Date().toISOString().slice(0, 10) };
    if (!nw.s && !nw.p) { toast('Add at least characters or pinyin'); return; }
    if (!nw.s) nw.s = nw.t = '?';
    S.mine = S.mine.filter(x => x.s !== nw.s || nw.s === '?'); S.mine.push(nw); store.set('mine', S.mine); store.set('lastLec', nw.lec);
    dlg.close(); toast('Added ' + (nw.s !== '?' ? nw.s : nw.p)); renderMine(); searchDict();
  };
}
function renderMine() {
  const have = new Set(lectureWords().map(w => w.s));
  // words Claude has already merged into the app disappear from this list
  const before = S.mine.length; S.mine = S.mine.filter(w => !have.has(w.s)); if (S.mine.length !== before) store.set('mine', S.mine);
  $('#myCount').textContent = S.mine.length ? `(${S.mine.length})` : '';
  $('#myWords').innerHTML = S.mine.length ? S.mine.map((w, i) => `<div class="word"><div class="big zh">${esc(zh(w))}</div><div class="meta"><div class="py">${esc(w.p)}</div><div class="en">${esc(w.e)} · ${lecLabel(w.lec)}</div></div><button class="btn ghost small" data-del="${i}">✕</button></div>`).join('')
    : '<div class="empty">Nothing yet.</div>';
  $('#exportMine').style.display = S.mine.length ? '' : 'none';
}
$('#myWords').onclick = e => { const b = e.target.closest('[data-del]'); if (!b) return; S.mine.splice(+b.dataset.del, 1); store.set('mine', S.mine); renderMine(); };
$('#exportMine').onclick = async () => {
  const text = 'New words for my Chinese app:\n' + S.mine.map(w => `${w.s} | ${w.p} | ${w.e} | lecture ${w.lec}${w.topic ? ' | ' + w.topic : ''}${w.hint ? ' | hint: ' + w.hint : ''}${w.note ? ' | example: ' + w.note : ''}`).join('\n');
  if (navigator.share) { try { await navigator.share({ text }); return; } catch {} }
  try { await navigator.clipboard.writeText(text); toast('Copied. Paste it in your chat with Claude'); }
  catch { $('#dlgBody').innerHTML = `<h2 style="margin-top:0">Copy this to Claude</h2><textarea rows="10">${esc(text)}</textarea><div class="row"><button class="btn" onclick="document.getElementById('dlg').close()">Done</button></div>`; $('#dlg').showModal(); }
};

/* ---------- SETTINGS ---------- */
$('#settingsBtn').onclick = () => {
  $('#dlgBody').innerHTML = `<h2 style="margin-top:0">Settings</h2>
    <label>Characters</label>
    <select id="s_script"><option value="both">Both (simplified big, traditional small)</option><option value="simp">Simplified only (学, 这)</option><option value="trad">Traditional only (學, 這)</option></select>
    <label>Look</label>
    <select id="s_theme"><option value="paper">White paper</option><option value="auto">Follow the phone (dark at night)</option></select>
    <label>Your progress</label>
    <div class="row" style="justify-content:flex-start"><button class="btn ghost small" id="s_backup">Back up</button><button class="btn ghost small" id="s_restore">Restore</button><button class="btn ghost small" id="s_reset">Reset quiz progress</button></div>
    <p class="hint">Progress is saved on this phone only. Back up before clearing browser data.</p>
    <div class="row"><button class="btn" id="s_close">Done</button></div>`;
  $('#s_script').value = S.script;
  $('#s_script').onchange = e => { S.script = e.target.value; store.set('script', S.script); refreshAll(); };
  $('#s_theme').value = store.get('theme', 'paper');
  $('#s_theme').onchange = e => { store.set('theme', e.target.value); applyTheme(); };
  $('#s_close').onclick = () => $('#dlg').close();
  $('#s_reset').onclick = () => { if (confirm('Reset all quiz progress?')) { S.progress = {}; S.stats = { right: 0, wrong: 0, streak: 0, best: 0 }; saveProgress(); store.set('stats', S.stats); refreshAll(); toast('Progress reset'); } };
  $('#s_backup').onclick = async () => {
    const text = JSON.stringify({ progress: S.progress, mine: S.mine, stats: S.stats, studied: [...S.studied] });
    try { await navigator.clipboard.writeText(text); toast('Backup copied. Paste it somewhere safe'); } catch { prompt('Copy this backup:', text); }
  };
  $('#s_restore').onclick = () => {
    const t = prompt('Paste your backup here'); if (!t) return;
    try { const o = JSON.parse(t); S.progress = o.progress || {}; S.mine = o.mine || []; S.stats = o.stats || S.stats; S.studied = new Set(o.studied || []); store.set('studied', [...S.studied]); saveProgress(); store.set('mine', S.mine); store.set('stats', S.stats); refreshAll(); toast('Restored'); }
    catch { toast('That backup could not be read'); }
  };
  $('#dlg').showModal();
};
function applyTheme() { document.documentElement.dataset.theme = store.get('theme', 'paper'); }
function refreshAll() {
  const active = document.querySelector('nav button.active').dataset.tab;
  WS.trad = null; WS.lesson = null;   // the writing page starts again with the new settings
  cur = null; renderQuizChrome(); showTab(active);
  if (FS.view === 'fam') renderFamilies();
}

/* ---------- boot ---------- */
(async function boot() {
  const get = n => fetch('data/' + n + '.json').then(r => r.json());
  applyTheme();
  [WORDS, SENTS, RULES, PICS] = await Promise.all([get('words'), get('sentences'), get('rules'), get('pictures').catch(() => PICS)]);
  renderQuizChrome();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
})();
