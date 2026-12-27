# 学 Chinese Study

A small phone app for learning Chinese, built around my own lecture notes. It runs in the browser, installs on the home screen, and works offline.

**Open it:** https://mattiamangia2.github.io/chinese-study/ (on Android: browser menu → *Add to Home screen*)

It has six tabs:

| | |
|---|---|
| 🎯 **Quiz** | Flashcards with spaced repetition |
| ✍️ **Write** | Learn to write characters stroke by stroke |
| 📖 **Words** | Every word from the lectures, searchable |
| 💬 **Sentences** | Everyday sentences built from the words I know |
| 📐 **Rules** | Grammar patterns with examples |
| ➕ **Add** | Add new words from pinyin typed without tones |

---

## 🎯 Quiz

You get a random character and type its **pinyin** or its **English** meaning. You can also go the other way: read the English and pick the right character. To check your vocabulary without the characters, there are two more modes: **pinyin → English** (you see `xiàwǔ` and type "afternoon") and **English → pinyin** (you see "to speak" and type `shuo`). Tones are optional: `mang`, `mang2` and `máng` all count, and if the syllables are right but the tones are wrong, it tells you so. Words you miss come back sooner, and words you know well come back less often. You can pick which lectures to practise.

A picture helps you remember the word, unless it would give the answer away. Many characters have a **💡 memory hint** taken from my notes (忙 = "a man at his desk, busy coding!").

<p>
<img src="docs/screenshots/quiz.png" width="230" alt="Quiz: write the pinyin, with a memory hint">
<img src="docs/screenshots/quiz-pick.png" width="230" alt="Quiz: pick the character for an English word">
</p>

## ✍️ Write

Learn to write with your finger, one page of six words at a time. Pick **Today's page** (words to review plus a few new ones), a topic or a lecture. Every word is a card with a picture, the pinyin, the English and one box per character.

1. **Trace:** write over the light grey character. Each stroke is checked as you go.
2. **From memory:** the same words again with empty boxes. You only see the picture, the pinyin and the English, and your mistakes are counted.

On each card, **Strokes** draws the characters in the right order, **Undo** takes back the last stroke, **Clear** starts the word again and **Listen** says it out loud. The 简 / 繁 switch changes between simplified and traditional.

Characters you write well come back less often and start directly from memory. The ones you struggle with come back soon. In *Words*, every word also has a **Practise writing** button.

<p>
<img src="docs/screenshots/write-home.png" width="230" alt="Write: choose a page">
<img src="docs/screenshots/write-trace.png" width="230" alt="Write round 1: trace over the grey character">
<img src="docs/screenshots/write-recall.png" width="230" alt="Write round 2: write from memory">
</p>

## 📖 Words and 💬 Sentences

**Words** has everything from the lectures. Search it by pinyin (no tones needed), English or characters, or filter it by lecture. Tap a word to see an example, your memory hint, what was corrected from the original notes, and a 🔊 button to hear it.

**Sentences** has practical sentences for real conversations, grouped by situation, using the words from the lectures. In **Practice** mode you see only the English: say the sentence out loud, then tap to check. Words in a sentence that aren't in your list yet are marked *new*, and you can add them with one tap.

<p>
<img src="docs/screenshots/words.png" width="230" alt="Word list with details">
<img src="docs/screenshots/sentences.png" width="230" alt="Conversation sentences">
<img src="docs/screenshots/sentences-practice.png" width="230" alt="Sentence practice mode">
</p>

### Word families

At the top of *Words*, **Word families** groups words that share a character: 灯 (light) gives 台灯 desk lamp, 路灯 streetlight, 灯塔 lighthouse. Tap a word to see how it is built (台 stand + 灯 light), and swipe to the next one. There are 25 families with six words each. Any other word in the list with the same character shows up under *More words*, and new ones can be added to your list with one tap.

<p>
<img src="docs/screenshots/families.png" width="230" alt="All word families">
<img src="docs/screenshots/family.png" width="230" alt="The family of 灯, light">
<img src="docs/screenshots/family-word.png" width="230" alt="How the word desk lamp is built">
</p>

## 🎓 New words and grammar up to HSK 3

At the top of Quiz, Write, Words, Sentences and Rules you can switch between **My words** (the lectures) and **HSK 1**, **HSK 2** or **HSK 3**. Each HSK level shows only what the lectures haven't covered yet: 680 words with a picture and an example, sorted by topic, and 80 grammar rules with a short explanation. They follow the 2025 HSK syllabus, the one used in exams since December 2026.

New words stay out of the normal quiz and writing pages. Tap **Add to my words** on a word to bring it in.

<p>
<img src="docs/screenshots/hsk-words.png" width="230" alt="HSK 3 words with an example">
<img src="docs/screenshots/hsk-rules.png" width="230" alt="HSK 3 grammar rules">
<img src="docs/screenshots/hsk-write.png" width="230" alt="HSK 3 writing topics">
</p>

## 📐 Rules and ➕ Add

**Rules** collects the grammar patterns from class (是…的, 每…都, 几 and 多, 一点儿 vs 有点儿…), each with examples and short notes.

**Add**: type pinyin the way you hear it (`shijian`, `shi jian` or `shi2jian1`). It looks the word up in a built-in dictionary, gives you the correct characters and tones, and saves it on your phone. Tap **Send to Claude** to pass new words along so they can be checked and get example sentences.

<p>
<img src="docs/screenshots/rules.png" width="230" alt="Grammar rules">
<img src="docs/screenshots/add.png" width="230" alt="Add a word from pinyin without tones">
</p>

---

## Settings

Tap the gear to choose the look (white paper, or dark at night following the phone) and the characters: **both** (simplified big, traditional small underneath), simplified only, or traditional only. You can also back up or restore your progress there. Progress is saved on the phone itself.

## How it's made

Plain HTML, CSS and JavaScript, with no build step, hosted on GitHub Pages. A service worker keeps it working offline.

- `data/words.json`, `data/sentences.json`, `data/rules.json`: the study content, generated by `tools/builddata.py` from `tools/vocabulary.csv`, `tools/rules.csv`, `tools/sentences.py` and `tools/hints.py`. `tools/build_hsk.py` then adds the HSK content from `tools/hsk/`.
- `data/families.json`: the word families, written in `tools/families.js`.
- `data/dict.json`: the Add dictionary, built from [CC-CEDICT](https://cc-cedict.org/) (CC BY-SA 4.0) and ranked by word frequency (`tools/dict.py`).
- `data/strokes/`: stroke data from `hanzi-writer-data` (Arphic Public License, see `data/strokes/ARPHICPL.TXT`), drawn with [Hanzi Writer](https://hanziwriter.org) (MIT, `lib/`). After adding words, run `tools/strokes.py` to copy data for any new characters.
- `img/pics/`, `data/pictures.json`: a picture for every word that can have one, made by `tools/pictures.js` from [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) (Microsoft, MIT) plus a few drawings of our own. After adding words, add a line for each there and run it again.
- Interface icons: [Lucide](https://lucide.dev) (ISC).
- To ship changes to phones, bump `VERSION` in `sw.js`.
