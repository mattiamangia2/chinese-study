'use strict';
/* ---------- WRITE: stroke-order practice with Hanzi Writer ----------
   For each character: 1) watch the stroke order, 2) trace over the grey outline,
   3) write it from memory. Characters you already wrote well go straight to step 3. */
const WS = {
  prog: store.get('wprog', {}),   // char -> {b: level 0-5, d: due}
  lectures: store.get('wlectures', []),
  word: null, idx: 0, step: null, writer: null, mistakes: 0, hinted: false,
};
const W_WAIT = [0, 10 * 60e3, 864e5, 3 * 864e5, 7 * 864e5, 21 * 864e5];
const isHan = c => /[㐀-鿿]/.test(c);
const wChars = w => [...zh(w)].filter(isHan);

function writePool() {
  const all = allWords().filter(w => wChars(w).length && !w.s.includes('?'));
  return WS.lectures.length ? all.filter(w => WS.lectures.includes(w.lec)) : all;
}
function charLevel(c) { return (WS.prog[c] || {}).b || 0; }
function pickWriteWord() {
  const pool = writePool(); if (!pool.length) return null;
  const now = Date.now();
  const due = pool.filter(w => wChars(w).some(c => !WS.prog[c] || WS.prog[c].d <= now) && w !== WS.word);
  const list = due.length ? due : pool;
  const weights = list.map(w => 6 - Math.min(...wChars(w).map(charLevel)));
  let r = Math.random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { r -= weights[i]; if (r <= 0) return list[i]; }
  return list[list.length - 1];
}

function renderWriteChrome() {
  const lecs = lectureList();
  $('#writeLectures').innerHTML = `<button data-l="all" class="${WS.lectures.length ? '' : 'on'}">All</button>` +
    lecs.map(l => `<button data-l="${l}" class="${WS.lectures.includes(l) ? 'on' : ''}">${lecLabel(l)}</button>`).join('');
  $('#writeLectures').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l === 'all') WS.lectures = [];
    else { const l = +b.dataset.l; WS.lectures = WS.lectures.includes(l) ? WS.lectures.filter(x => x !== l) : [...WS.lectures, l]; }
    store.set('wlectures', WS.lectures); renderWriteChrome(); nextWriteWord();
  };
  if (!WS.word) nextWriteWord();
  renderWriteStats();
  cacheStrokes();
}
function renderWriteStats() {
  const chars = new Set(allWords().flatMap(wChars));
  const good = [...chars].filter(c => charLevel(c) >= 3).length;
  $('#writeStats').textContent = `${good}/${chars.size} characters you can write well`;
}
function nextWriteWord(word) {
  WS.word = word || pickWriteWord(); WS.idx = 0;
  if (!WS.word) { $('#writeCard').innerHTML = '<div class="empty">No words in this selection.</div>'; return; }
  startChar();
}
function startChar() {
  const c = wChars(WS.word)[WS.idx];
  WS.step = charLevel(c) === 0 ? 'watch' : 'recall';
  renderWriteStep();
}
function wordPrompt() {
  // show the word with the current character as a box, so you know which one to write
  const chars = [...zh(WS.word)]; let k = -1;
  const shown = chars.map(ch => { if (!isHan(ch)) return esc(ch); k++; return k === WS.idx ? '<span class="blank">□</span>' : (k < WS.idx ? esc(ch) : '<span class="later">' + esc(ch) + '</span>'); }).join('');
  return `<div class="wprompt"><div class="zh wword">${WS.step === 'recall' ? shown : esc(zh(WS.word))}</div>
    <div class="py">${esc(WS.word.p)}</div><div class="en">${esc(WS.word.e)}</div></div>`;
}
const STEP_TEXT = {
  watch: ['1 · Watch', 'Watch the stroke order.'],
  trace: ['2 · Trace', 'Write over the grey character with your finger.'],
  recall: ['3 · From memory', 'Now write it without help.'],
};
function renderWriteStep() {
  const c = wChars(WS.word)[WS.idx], total = wChars(WS.word).length;
  const [title, sub] = STEP_TEXT[WS.step];
  $('#writeCard').innerHTML = `${wordPrompt()}
    <div class="wstep"><b>${title}</b>${total > 1 ? ` · character ${WS.idx + 1} of ${total}` : ''}<div class="q">${sub}</div></div>
    <div id="wbox" class="wbox">${gridSvg()}</div>
    <div id="wmsg" class="verdict"></div>
    <div class="row" id="wbtns"></div>`;
  WS.mistakes = 0; WS.hinted = false;
  const size = Math.min(300, window.innerWidth - 70);
  const box = $('#wbox'); box.style.width = box.style.height = size + 'px';
  WS.writer = HanziWriter.create('wbox', c, {
    width: size, height: size, padding: 12,
    showCharacter: false, showOutline: WS.step === 'trace',
    strokeColor: getComputedStyle(document.body).color, outlineColor: '#cfc8bc', drawingColor: getComputedStyle(document.body).color,
    radicalColor: '#c82828', drawingWidth: 22, strokeAnimationSpeed: 1, delayBetweenStrokes: 250,
    charDataLoader: (ch, onLoad, onError) => fetch('data/strokes/' + ch + '.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { WS.strokes = d.strokes.length; onLoad(d); }).catch(onError),
    onLoadCharDataError: () => { $('#wmsg').textContent = 'No stroke data for this character yet.'; wButtons([['Skip', nextChar]]); },
  });
  if (WS.step === 'watch') {
    WS.writer.animateCharacter();
    wButtons([['↻ Replay', () => WS.writer.animateCharacter(), 'ghost'], ['I\'m ready →', () => { WS.step = 'trace'; renderWriteStep(); }]]);
  } else {
    WS.writer.quiz({
      showHintAfterMisses: WS.step === 'trace' ? 1 : 3,
      leniency: 1.1,
      onMistake: s => { WS.mistakes++; if (s.mistakesOnStroke >= 3) WS.hinted = true; },
      onComplete: s => writeDone(s.totalMistakes),
    });
    wButtons([['💡 Show me how', () => { WS.hinted = true; showNextStroke(); }, 'ghost']]);
  }
}
function showNextStroke() {
  // Hanzi Writer shows a hint itself after misses; this replays the animation as extra help
  WS.writer.cancelQuiz(); WS.writer.showOutline();
  WS.writer.animateCharacter({ onComplete: () => { WS.writer.hideCharacter(); WS.writer.quiz({ showHintAfterMisses: 1, onMistake: () => WS.mistakes++, onComplete: s => writeDone(s.totalMistakes) }); } });
}
function wButtons(list) {
  $('#wbtns').innerHTML = list.map(([t, , cls], i) => `<button class="btn ${cls || ''}" data-i="${i}">${t}</button>`).join('');
  $('#wbtns').onclick = e => { const b = e.target.closest('button'); if (b) list[+b.dataset.i][1](); };
}
function writeDone(totalMistakes) {
  const c = wChars(WS.word)[WS.idx];
  const strokes = WS.strokes || 8;
  const msg = $('#wmsg');
  if (WS.step === 'trace') {
    msg.className = 'verdict ok'; msg.textContent = 'Nice! Now from memory.';
    wButtons([['Next →', () => { WS.step = 'recall'; renderWriteStep(); }]]);
    return;
  }
  // recall: good if few mistakes and no help
  const good = !WS.hinted && totalMistakes <= Math.max(1, Math.round(strokes * 0.2));
  const p = WS.prog[c] || { b: 0, d: 0 };
  p.b = good ? Math.min(5, p.b + 1) : 0; p.d = Date.now() + W_WAIT[p.b];
  WS.prog[c] = p; store.set('wprog', WS.prog); renderWriteStats();
  msg.className = 'verdict ' + (good ? 'ok' : totalMistakes ? 'warn' : 'ok');
  msg.textContent = good ? (totalMistakes ? `Correct ✓ (${totalMistakes} small slip${totalMistakes > 1 ? 's' : ''})` : 'Perfect ✓') : `Done, with ${totalMistakes} mistake${totalMistakes === 1 ? '' : 's'}. You'll see it again soon.`;
  speak(c);
  const last = WS.idx >= wChars(WS.word).length - 1;
  wButtons([['↻ Again', () => { WS.step = good ? 'recall' : 'trace'; renderWriteStep(); }, 'ghost'], [last ? 'Next word →' : 'Next character →', nextChar]]);
}
function nextChar() {
  if (WS.idx < wChars(WS.word).length - 1) { WS.idx++; startChar(); }
  else nextWriteWord();
}
function gridSvg() {
  // 米字格 practice grid
  return `<svg class="wgrid" viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="0.5" y="0.5" width="99" height="99" fill="none" stroke="#c8282855"/>
    <line x1="0" y1="50" x2="100" y2="50"/><line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="0" x2="100" y2="100"/><line x1="100" y1="0" x2="0" y2="100"/></svg>`;
}
// practise a specific word from the Words tab
function practiseWriting(w) { showTab('write'); nextWriteWord(w); }

// fetch stroke data for every character once, so writing works offline
async function cacheStrokes() {
  const chars = [...new Set(allWords().flatMap(w => [...w.s + w.t].filter(isHan)))];
  const done = new Set(store.get('strokesCached', []));
  const todo = chars.filter(c => !done.has(c));
  for (let i = 0; i < todo.length; i += 8) {
    await Promise.all(todo.slice(i, i + 8).map(c => fetch('data/strokes/' + c + '.json').then(r => { if (r.ok) done.add(c); }).catch(() => {})));
  }
  store.set('strokesCached', [...done]);
}
