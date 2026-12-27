'use strict';
/* ---------- WORD FAMILIES (inside the Words tab) ----------
   One character and the words built with it: all families -> one family -> how each word is built.
   Content: data/families.json, made by tools/families.js. */
let FAMILIES = null;
const FS = { view: 'list', fam: null, i: null };   // fam = open family, i = open word in it
const famOf = c => (FAMILIES || []).find(f => f.c === c);
const syl = (w, i) => numToMarks(w.p.split(' ')[i]);
const fullPinyin = w => cedictPinyin(w.p);
const famPic = (file, cls = '') => file ? `<span class="pic ${cls}"><img src="${picSrc(file)}" alt="" loading="lazy"></span>` : '';
const wordPic = w => PICS.words[w.s] || (PICS.fam || {})[w.s];
// words already studied (words from later levels may be in the list too, see isAhead in app.js)
const studied = w => allWords().some(x => x.s === w.s && !(typeof isAhead === 'function' && isAhead(x)));

// the word with pinyin over each character and the family character in colour
function rubyWord(f, w, draw) {
  return `<span class="fword">${[...zh(w)].map((c, i) => `<span class="${w.s[i] === f.c ? 'on' : ''}"><small>${esc(syl(w, i))}</small><span class="zh">${draw ? kai(c) : esc(c)}</span></span>`).join('')}</span>`;
}
const famBar = (title, sub, back) => `<div class="lbar fbar"><div class="lrow"><button class="icon-btn" data-go="${back}" aria-label="Back">${icon('back')}</button>
  <div class="ltitle"><b>${title}</b><small>${sub}</small></div></div></div>`;

async function showWordView(view) {
  FS.view = view;
  document.querySelectorAll('#wordView button').forEach(b => { const on = b.dataset.v === view; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('#wordBrowse').hidden = view !== 'list';
  $('#famBox').hidden = view !== 'fam';
  if (view === 'fam') await renderFamilies();
}
async function loadFamilies() {
  if (!FAMILIES) FAMILIES = await fetch('data/families.json').then(r => { if (!r.ok) throw new Error(); return r.json(); });
}
async function renderFamilies() {
  const box = $('#famBox');
  try { await loadFamilies(); } catch { box.innerHTML = '<div class="empty">Could not load the families. Are you online?</div>'; return; }
  box.innerHTML = !FS.fam ? famHome() : FS.i == null ? famPage(FS.fam) : famWord(FS.fam, FS.i);
  drawKai(box);
}
function openFamily(f, i = null) { FS.fam = f; FS.i = i; renderFamilies(); window.scrollTo(0, 0); }

function famHome() {
  return `<p class="hint">One character, many words. Learn the character once and you can often guess the rest.</p>
    <div class="topics fams">${FAMILIES.map(f => `<button class="topic" data-fam="${f.c}"><span class="fchar">${kai(zh({ s: f.c, t: f.t }))}</span><span class="py">${esc(numToMarks(f.p))}</span><small>${esc(f.e)}</small></button>`).join('')}</div>`;
}
function famPage(f) {
  const listed = new Set(f.words.map(w => w.s)), n = f.words.filter(studied).length;
  const more = allWords().filter(w => w.s.includes(f.c) && w.s !== f.c && !listed.has(w.s))
    .sort((a, b) => studied(b) - studied(a));
  return famBar('Word family', `${n} of ${f.words.length} words already in your list`, 'home') + `
    <div class="card fhero"><div><div class="py">${esc(numToMarks(f.p))}</div><div class="fchar">${kai(zh({ s: f.c, t: f.t }))}</div>${zhSub({ s: f.c, t: f.t })}<div>${esc(f.e)}</div></div>
      ${famPic((PICS.heads || {})[f.c])}${spk(zh({ s: f.c, t: f.t }))}</div>
    <div class="topics fwords">${f.words.map((w, i) => `<button class="topic" data-i="${i}">${famPic(wordPic(w), 'cellpic')}${rubyWord(f, w)}<small>${esc(w.e)}</small></button>`).join('')}</div>
    <div class="row"><button class="btn" data-i="0">See how the words are built ${icon('next')}</button></div>
    ${more.length ? `<h2>More words with ${esc(zh({ s: f.c, t: f.t }))}</h2>${more.map(w => `<div class="word">${pic(w, 'small')}<div class="big zh">${esc(zh(w))}</div><div class="meta"><div class="py">${esc(w.p)}</div><div class="en">${esc(w.e)}</div></div>${spk(zh(w))}</div>`).join('')}` : ''}`;
}
function famWord(f, i) {
  const w = f.words[i], known = studied(w), have = known || allWords().some(x => x.s === w.s);
  let at = 0;
  const parts = w.parts.map(p => {
    const from = at; at += p.n;
    const main = !p.e, text = [...zh(w)].slice(from, at).join('');
    const py = Array.from({ length: p.n }, (_, k) => syl(w, from + k)).join(' ');
    return `<div class="fpart ${main ? 'on' : ''}"><div class="py">${esc(py)}</div><div class="zh n${p.n}">${kai(text)}</div><div>${esc(main ? f.e : p.e)}</div></div>`;
  });
  const last = i === f.words.length - 1;
  return famBar('How the word is built', `${i + 1} of ${f.words.length} with ${esc(zh({ s: f.c, t: f.t }))}`, 'fam') + `
    <div class="fparts">${parts.join('<span class="fplus">+</span>')}</div>
    <div class="fdown" aria-hidden="true">${icon('next')}</div>
    <div class="card fresult">${famPic(wordPic(w), 'big')}${rubyWord(f, w, true)}${zhSub(w)}
      <div class="fen">${esc(w.e)} ${spk(zh(w))}</div><p>${esc(w.why)}</p>
      ${have ? (known ? '<span class="tag ok">In your list</span>' : '') : `<button class="btn ghost small" data-addfam="${i}">${icon('add')} Add to my words</button>`}</div>
    <div class="row fnav"><button class="btn ghost" data-i="${i - 1}" ${i ? '' : 'disabled'} aria-label="Previous word">${icon('back')}</button>
      <button class="btn" data-${last ? 'go="fam"' : `i="${i + 1}"`}>${last ? `Back to ${esc(zh({ s: f.c, t: f.t }))}` : `Next word ${icon('next')}`}</button></div>`;
}
// button in the details of a word: the families its characters belong to
function familyButtons(w) {
  return [...new Set(w.s)].filter(famOf).map(c => `<button class="btn ghost small" data-family="${c}">${icon('rules')} <span class="zh">${esc(zh(famOf(c)) || c)}</span> family</button>`).join('');
}

$('#wordView').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v === 'fam') FS.fam = null; showWordView(b.dataset.v); };
$('#famBox').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const { fam, i, go, addfam } = b.dataset;
  if (fam) openFamily(famOf(fam));
  else if (go) openFamily(go === 'fam' ? FS.fam : null);
  else if (i != null) openFamily(FS.fam, +i);
  else if (addfam) {
    const w = FS.fam.words[+addfam];
    openAddDialog({ s: w.s, t: w.t, p: fullPinyin(w), e: w.e });
    $('#dlg').addEventListener('close', renderFamilies, { once: true });
  }
};
$('#wordList').addEventListener('click', e => {
  const b = e.target.closest('[data-family]'); if (!b) return;
  showWordView('fam'); openFamily(famOf(b.dataset.family));
});
// swipe left / right between the words of a family
let swipe = null;
$('#famBox').addEventListener('touchstart', e => { const t = e.touches[0]; swipe = e.touches.length === 1 ? [t.clientX, t.clientY] : null; }, { passive: true });
$('#famBox').addEventListener('touchend', e => {
  if (!swipe || FS.i == null) return;
  const t = e.changedTouches[0], dx = t.clientX - swipe[0], dy = t.clientY - swipe[1]; swipe = null;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const next = FS.i + (dx < 0 ? 1 : -1);
  if (FS.fam.words[next]) openFamily(FS.fam, next);
}, { passive: true });
loadFamilies().catch(() => {});   // so the family buttons show in the word list
