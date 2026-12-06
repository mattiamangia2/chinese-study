# 学 Chinese Study

A small phone app (PWA) for studying Chinese: vocabulary, a quiz with spaced repetition, conversation sentences, grammar rules, and an "Add word" screen with a built-in dictionary that fixes pinyin tones.

- `data/words.json`, `data/sentences.json`, `data/rules.json`: the study content.
- `data/dict.json`: dictionary for the Add screen, built from [CC-CEDICT](https://cc-cedict.org/) (CC BY-SA 4.0), ranked by word frequency.
- Progress and words added on the phone are stored in the browser (localStorage).

Hosted with GitHub Pages. Open the page in the phone browser and choose "Add to Home screen".

## Write tab
Stroke-order practice uses [Hanzi Writer](https://hanziwriter.org) (MIT, `lib/`) with stroke data from `hanzi-writer-data` (Arphic Public License, `data/strokes/ARPHICPL.TXT`). After adding words, run `tools/strokes.py` to copy data for new characters.
