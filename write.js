'use strict';
/* ---------- WRITE: lesson pages, stroke by stroke, with Hanzi Writer ----------
   A lesson is a page of up to 6 words. Each word is a card: picture, pinyin, English and one box per character.
   Round 1 (trace): write over the grey character. Round 2 (memory): same words, empty boxes. Only round 2 is graded.
   Characters that were already written well start directly from memory. */
const LESSON_SIZE = 6;
const WS = {
  prog: store.get('wprog', {}),   // char -> {b: level 0-5, d: due}
  lesson: null,                   // {title, pick, words, round, cards, graded}
  trad: null,                     // which script to write; null = follow Settings
};
const W_WAIT = [0, 10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 21 * 864e5];
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const wTrad = () => WS.trad ?? S.script === 'trad';
const wText = w => wTrad() ? (w.t || w.s) : w.s;
const wChars = w => [...wText(w)].filter(isHan);
const charLevel = c => (WS.prog[c] || {}).b || 0;
const isDue = c => !WS.prog[c] || WS.prog[c].d <= Date.now();
const wordLevel = w => Math.min(...wChars(w).map(charLevel));
const writable = () => allWords().filter(w => wChars(w).length && !w.s.includes('?'));
const TOPIC_NAMES = { basics: 'Basics', verbs: 'Verbs', timeframe: 'Time', quantity: 'Quantity', rules: 'Grammar', activity: 'Activities', learn: 'Learning', colours: 'Colours', city: 'Around town', home: 'At home', tech: 'Phone and tech', describe: 'Describing', body: 'Body and health', people: 'People', manners: 'Being polite' };
const topicName = t => TOPIC_NAMES[t] || t[0].toUpperCase() + t.slice(1);

/* ---------- home: choose a lesson ---------- */
function renderWriteChrome() {
  if (WS.lesson) return;            // keep the page you are writing on
  $('#writeLesson').innerHTML = '';
  const ahead = S.level !== 'mine', here = () => { const lv = new Set(levelWords().map(wkey)); return writable().filter(w => lv.has(wkey(w))); };
  const pageName = ahead ? `HSK ${S.level} page` : "Today's page";
  const all = here(), chars = [...new Set(all.flatMap(wChars))], good = chars.filter(c => charLevel(c) >= 3).length;
  const today = chooseWords(all, true);
  const topics = [...new Set(all.map(w => w.topic).filter(Boolean))];
  const tile = t => {
    const ws = all.filter(w => w.topic === t), done = ws.filter(w => wordLevel(w) >= 1).length;
    const cover = PICS.topics[t] ? `<img src="${picSrc(PICS.topics[t])}" alt="">` : '';
    return `<button class="topic" data-topic="${esc(t)}">${cover}<b>${esc(topicName(t))}</b><small>${done}/${ws.length} words</small><div class="bar"><i style="width:${done / ws.length * 100}%"></i></div></button>`;
  };
  $('#writeHome').innerHTML = `
    <div class="seg full levels">${levelSeg()}</div>
    <div class="card today"><h2>${pageName}</h2><p class="hint">${ahead ? 'Words you have not studied in class yet.' : 'Words to review, plus a few new ones.'}</p>
      <div class="pics">${today.map(w => pic(w, 'mini')).join('')}</div>
      <button class="btn" id="startToday">${icon('write')} Start writing</button>
      <div class="bar"><i style="width:${good / chars.length * 100}%"></i></div><div class="stats">${good}/${chars.length} characters you can write well</div></div>
    <h2>Topics</h2><div class="topics">${topics.map(tile).join('')}</div>
    ${ahead ? '' : `<h2>Lectures</h2><div class="chips wrap">${lectureList().map(l => `<button data-lec="${l}">${lecLabel(l)}</button>`).join('')}</div>`}`;
  $('#startToday').onclick = () => startLesson(pageName, () => chooseWords(here(), true));
  $('#writeHome').onclick = e => {
    const b = e.target.closest('[data-topic],[data-lec]'); if (!b) return;
    const { topic, lec } = b.dataset;
    if (topic) startLesson(topicName(topic), () => chooseWords(here().filter(w => w.topic === topic)));
    else startLesson(lecLabel(+lec), () => chooseWords(here().filter(w => w.lec === +lec)));
  };
  cacheAssets();
}
function chooseWords(pool, mixed) {
  const due = w => wChars(w).some(isDue), seen = w => wChars(w).some(c => WS.prog[c]);
  // weakest first; sort is stable, so new words come in the order of the lectures
  const review = pool.filter(w => seen(w) && due(w)).sort((a, b) => wordLevel(a) - wordLevel(b));
  let fresh = pool.filter(w => !seen(w));
  if (mixed) fresh = fresh.filter(hasPic);
  const list = [...review.slice(0, mixed ? 4 : LESSON_SIZE), ...fresh];
  // nothing due and nothing new: take the ones that come due soonest
  const soon = w => Math.min(...wChars(w).map(c => (WS.prog[c] || { d: 0 }).d));
  const rest = pool.filter(w => !list.includes(w)).sort((a, b) => soon(a) - soon(b));
  return [...list, ...rest].slice(0, LESSON_SIZE);
}
// practise a specific word from the Words tab
function practiseWriting(w) { startLesson('Practise', () => [w]); showTab('write'); }

/* ---------- lesson page ---------- */
function startLesson(title, pick) {
  const words = pick(); if (!words.length) { toast('No words here yet'); return; }
  WS.lesson = { title, pick, words, graded: {}, results: new Map() };
  startRound(words.every(w => wordLevel(w) >= 1) ? 'memory' : 'trace');
}
function closeLesson() { WS.lesson = null; renderWriteChrome(); window.scrollTo(0, 0); }
function startRound(round) {
  const L = WS.lesson; L.round = round;
  $('#writeHome').innerHTML = '';
  const seg = (name, opts) => `<div class="seg" data-seg="${name}">${opts.map(([v, l, on]) => `<button data-v="${v}" class="${on ? 'on' : ''}" aria-pressed="${!!on}">${l}</button>`).join('')}</div>`;
  $('#writeLesson').innerHTML = `
    <div class="lbar"><div class="lrow"><button class="icon-btn" id="lBack" aria-label="Back">${icon('back')}</button>
        <div class="ltitle"><b>${esc(L.title)}</b><small id="lCount"></small></div>
        <button class="btn small" id="lDone">${icon('check')} Complete</button></div>
      <div class="lrow">${seg('round', [['trace', 'Trace', round === 'trace'], ['memory', 'From memory', round === 'memory']])}
        ${seg('script', [['s', '简', !wTrad()], ['t', '繁', wTrad()]])}</div></div>
    ${L.words.map(cardHtml).join('')}
    <div class="lend" id="lEnd"></div>`;
  drawKai($('#writeLesson'));
  L.cards = L.words.map((w, i) => makeCard(w, $('#wc' + i), round));
  $('#lBack').onclick = closeLesson;
  $('#lDone').onclick = endRound;
  $('#writeLesson').querySelectorAll('[data-seg]').forEach(s => s.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.classList.contains('on')) return;
    if (s.dataset.seg === 'script') { WS.trad = b.dataset.v === 't'; startRound(L.round); } else startRound(b.dataset.v);
  });
  updateCount();
  window.scrollTo(0, 0);
}
function cardHtml(w, i) {
  const memory = WS.lesson.round === 'memory', main = wText(w), other = wTrad() ? w.s : w.t;
  const head = memory ? [...main].map(c => isHan(c) ? '<span class="blank"></span>' : esc(c)).join('') : kai(main);
  const tool = (act, ic, label, cls = '') => `<button data-act="${act}" class="${cls}">${icon(ic)}<small>${label}</small></button>`;
  return `<article class="card wcard" id="wc${i}">
    <div class="whead zh">${head}</div>
    ${!memory && S.script === 'both' && other && other !== main ? `<div class="wother zh">${esc(other)}</div>` : ''}
    <div class="py">${esc(w.p)}</div><div class="en">${esc(w.e)}</div>
    <div class="tools">${tool('strokes', 'strokes', 'Strokes')}${tool('undo', 'undo', 'Undo')}${tool('clear', 'clear', 'Clear', 'red')}${tool('speak', 'speak', 'Listen')}${w.hint ? tool('hint', 'hint', 'Hint') : ''}</div>
    <div class="whint"></div>
    <div class="cells"></div>
    <div class="wmsg" role="status"></div>
    <button class="round" data-act="done" aria-label="Done, next word">${icon('check')}</button>
  </article>`;
}
function cellLayout(n) {
  // phone: two big boxes per row, so there is room for a finger. Wide screen: picture and boxes in one row.
  const W = Math.min(window.innerWidth, 720) - 46, gap = 8;
  if (window.innerWidth >= 600) return { cols: Math.min(n + 1, 4), size: Math.min(170, (W - 3 * gap) / Math.min(n + 1, 4)), wide: false };
  return { cols: 2, size: (W - gap) / 2, wide: n % 2 === 0 };
}
function makeCard(w, el, round) {
  const chars = wChars(w), { cols, size, wide } = cellLayout(chars.length), px = Math.floor(size);
  const card = { w, el, boxes: [], history: [], done: false };
  const cells = el.querySelector('.cells');
  cells.style.gridTemplateColumns = `repeat(${cols}, ${px}px)`;
  cells.innerHTML = pic(w, wide ? 'cell wide' : 'cell') + chars.map(() => `<div class="wbox" style="width:${px}px;height:${px}px">${gridSvg()}</div>`).join('');
  card.boxes = [...cells.querySelectorAll('.wbox')].map((boxEl, i) => makeBox(card, boxEl, chars[i], px, round));
  el.onclick = e => { const b = e.target.closest('[data-act]'); if (b) cardAction(card, b.dataset.act); };
  return card;
}
const loadChar = (c, ok, fail) => getStrokes(c).then(ok, fail);
function makeBox(card, el, c, px, round) {
  const box = { el, c, px, n: 0, total: 0, mistakes: 0, helped: false, done: false };
  box.writer = HanziWriter.create(el, c, {
    width: px, height: px, padding: px * .07, showCharacter: false, showOutline: round === 'trace',
    strokeColor: css('--ink'), drawingColor: css('--ink'), outlineColor: css('--guide'), highlightColor: css('--blue'),
    drawingWidth: 38, strokeFadeDuration: 150, charDataLoader: loadChar,
    onLoadCharDataSuccess: d => { box.total = d.strokes.length; },
    onLoadCharDataError: () => { box.done = box.skip = true; el.insertAdjacentHTML('beforeend', '<small class="nodata">No strokes for this one yet</small>'); refreshCard(card); },
  });
  box.start = () => box.writer.quiz({
    quizStartStrokeNum: box.n, leniency: 1.2, showHintAfterMisses: round === 'trace' ? 1 : 3, highlightOnComplete: false,
    onMistake: s => { box.mistakes++; if (round === 'memory' && s.mistakesOnStroke >= 3) box.helped = true; },
    onCorrectStroke: () => { box.n++; card.history.push(box); },
    onComplete: () => { box.done = true; if (round === 'memory') gradeBox(box); refreshCard(card); },
  });
  box.start();
  return box;
}
function restartBox(box, n) { box.writer.cancelQuiz(); box.n = n; box.done = false; box.start(); }
function cardAction(card, act) {
  const memory = WS.lesson.round === 'memory';
  if (act === 'speak') speak(wText(card.w).replace('…', ''));
  if (act === 'hint') card.el.querySelector('.whint').innerHTML = `<div class="hint-box">${icon('hint')}<span>${esc(card.w.hint)}</span></div>`;
  if (act === 'strokes') { if (memory) card.boxes.forEach(b => { if (!b.done) b.helped = true; }); showStrokes(card); }
  if (act === 'undo') {
    const box = card.history.pop(); if (!box) return;
    card.done = false; restartBox(box, box.n - 1); refreshCard(card);
  }
  if (act === 'clear') { card.history = []; card.done = false; card.boxes.forEach(b => { if (!b.skip) restartBox(b, 0); }); refreshCard(card); }
  if (act === 'done') {
    if (!card.boxes.every(b => b.done)) { toast(memory ? 'Stuck? Tap Strokes to see how it is written' : 'Write over the grey strokes first'); return; }
    card.done = true; refreshCard(card); speak(wText(card.w).replace('…', ''));
    const all = WS.lesson.cards, at = all.indexOf(card), next = all.slice(at).find(c => !c.done) || all.find(c => !c.done);
    scrollToEl(next ? next.el : $('#lEnd'));
  }
}
function scrollToEl(el) {
  const top = el.getBoundingClientRect().top + scrollY - document.querySelector('header').offsetHeight - ($('.lbar') ? $('.lbar').offsetHeight : 0) - 6;
  window.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
// draws each character in blue on a layer above the box, then takes the layer away; what you wrote stays
async function showStrokes(card) {
  if (card.showing) return; card.showing = true;
  for (const b of card.boxes) {
    if (b.skip) continue;
    const layer = document.createElement('div'); layer.className = 'demo'; b.el.append(layer);
    const demo = HanziWriter.create(layer, b.c, { width: b.px, height: b.px, padding: b.px * .07, showCharacter: false, showOutline: true, outlineColor: css('--guide'),
      strokeColor: css('--blue'), strokeAnimationSpeed: 1.3, delayBetweenStrokes: 160, charDataLoader: loadChar });
    await demo.animateCharacter(); await new Promise(r => setTimeout(r, 450));
    layer.remove();
    if (!b.el.isConnected) break;   // the page was closed meanwhile
  }
  card.showing = false;
}
function refreshCard(card) {
  if (!WS.lesson || !WS.lesson.cards) return;
  const ready = card.boxes.every(b => b.done), msg = card.el.querySelector('.wmsg');
  card.el.classList.toggle('ready', ready); card.el.classList.toggle('finished', card.done);
  msg.textContent = '';
  if (ready && WS.lesson.round === 'memory') {
    const slips = card.boxes.reduce((n, b) => n + b.mistakes, 0), good = card.boxes.every(boxGood);
    WS.lesson.results.set(card.w, { good, slips });
    msg.className = 'wmsg ' + (good ? 'ok' : 'warn');
    msg.textContent = good ? (slips ? `Correct, ${slips} small slip${slips > 1 ? 's' : ''}` : 'Perfect') : 'You will see this one again soon';
  }
  updateCount();
}
function updateCount() {
  const L = WS.lesson, n = L.cards.filter(c => c.done).length, all = n === L.cards.length;
  $('#lCount').textContent = `${n} of ${L.cards.length} words`;
  $('#lEnd').innerHTML = !all ? '' : `<div class="card"><b>${L.round === 'trace' ? 'All traced. Now the same words without the grey guide.' : 'Page finished.'}</b><div class="row"><button class="btn" id="lNext">${L.round === 'trace' ? 'Write from memory' : 'See how it went'} ${icon('next')}</button></div></div>`;
  if (all) $('#lNext').onclick = endRound;
}
const boxGood = b => b.skip || (!b.helped && b.mistakes <= Math.max(1, Math.round(b.total * .2)));
function gradeBox(b) {
  // once per page: a character that appears in two words cannot climb two levels, but a miss always counts
  const good = boxGood(b), G = WS.lesson.graded;
  if (G[b.c] === false || (G[b.c] && good)) return;
  G[b.c] = good;
  const lvl = good ? Math.min(5, charLevel(b.c) + 1) : 0;
  WS.prog[b.c] = { b: lvl, d: Date.now() + W_WAIT[lvl] }; store.set('wprog', WS.prog);
}
function endRound() {
  const L = WS.lesson;
  if (L.round === 'trace') return startRound('memory');
  if (!L.results.size) return closeLesson();
  const row = w => {
    const r = L.results.get(w);
    return `<div class="word">${pic(w, 'small')}<div class="big zh">${esc(wText(w))}</div><div class="meta"><div class="py">${esc(w.p)}</div><div class="en">${esc(w.e)}</div></div>
      <span class="tag ${!r ? '' : r.good ? 'ok' : 'warn'}">${!r ? 'skipped' : r.good ? 'got it' : 'again soon'}</span></div>`;
  };
  $('#writeLesson').innerHTML = `<div class="card summary"><h2>${[...L.results.values()].filter(r => r.good).length} of ${L.words.length} from memory</h2>${L.words.map(row).join('')}
    <div class="row"><button class="btn ghost" id="lHome">All topics</button><button class="btn" id="lMore">${L.words.length === 1 ? 'Again' : 'Next page'} ${icon('next')}</button></div></div>`;
  $('#lHome').onclick = closeLesson;
  $('#lMore').onclick = () => startLesson(L.title, L.pick);
  window.scrollTo(0, 0);
}
function gridSvg() {
  return `<svg class="wgrid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 50H100M50 0V100"/></svg>`;
}

// fetch stroke data and pictures once, so everything works offline (an HSK level only once it has been opened here)
async function cacheAssets() {
  if (cacheAssets.busy) return; cacheAssets.busy = true;
  const words = [...new Set([...myWords(), ...levelWords()])];
  const chars = [...new Set(words.flatMap(w => [...w.s + w.t].filter(isHan)))].map(c => 'data/strokes/' + c + '.json');
  const urls = [...chars, ...new Set([...words.map(w => PICS.words[w.s]).filter(Boolean), ...Object.values(PICS.topics)].map(picSrc))];
  const done = new Set(store.get('assetsCached1', []));
  const todo = urls.filter(u => !done.has(u));
  for (let i = 0; i < todo.length; i += 8) {
    await Promise.all(todo.slice(i, i + 8).map(u => fetch(u).then(r => { if (r.ok) done.add(u); }).catch(() => {})));
  }
  store.set('assetsCached1', [...done]); cacheAssets.busy = false;
}
