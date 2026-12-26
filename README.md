# Memory Match Oman

A calm card-matching game with pictures from Oman and the Gulf: camels, date palms, dhows, old forts, green turtles, kahwa, falcons, mountain roses and more. Flip two cards at a time and find every pair in as few moves as you can.

**Live demo:** https://itsmefaijas.github.io/memory-match-oman/

## Features

- Four levels: 6, 8, 12 or 18 pairs
- 3D card flips, move counter, timer and a 1–3 star rating
- Best score per level saved in your browser
- English or Arabic names under each picture
- Works offline, on phones and with a keyboard (each card is a button)

The pictures are your device's own emoji, so the game has no image files to download.

## Use the game logic

```js
const Game = require('./game.js');
let s = Game.deal('easy');
s = Game.flip(s, 0).state;
```

## Run locally

Open `index.html`. Tests: `node --test`.

## License

MIT © Faijas Thacharakkal
