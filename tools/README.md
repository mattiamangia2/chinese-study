Scripts used to build `data/*.json`.
- `vocabulary.csv`, `rules.csv`: master word and grammar lists (copies; the live masters are in the Claude project files).
- `sentences.py`: the conversation sentences.
- `builddata.py`: builds words/sentences/rules JSON (needs `opencc-python-reimplemented`).
- `dict.py`: builds `data/dict.json` from CC-CEDICT + wordfreq.
- `families.js`: the word families, builds `data/families.json`. Run it before `pictures.js` and `strokes.py`.
- `pictures.js`: draws the word pictures (`img/pics/`, `data/pictures.json`).
- `strokes.py`: copies stroke data for new characters.
