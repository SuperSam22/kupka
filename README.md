# Купка

Гра в слова українською для 2–6 людей. Кожен грає зі свого телефона, дошка одна на всіх.

**Грати:** https://supersam22.github.io/kupka/

## Як грати

1. Один гравець створює кімнату.
2. Решта сканує QR-код або вводить код із 5 цифр.
3. Усі по черзі складають слова на дошці 15×15.

Кімната тримається на телефоні того, хто її створив, тому його екран має лишатися ввімкненим.

## Як це влаштовано

- `index.html`: уся гра в одному файлі, його й віддає GitHub Pages.
- `src/engine.js`: правила, підрахунок балів, ходи, голосування.
- `src/app.js`, `src/app.css`, `src/app.body.html`: екран, керування та звʼязок між телефонами (WebRTC через PeerJS).
- `src/dict.js`: готує словник, `src/build.js`: збирає `index.html`.

```
npm install
npm run build
npm test
```

## Використано

- [dictionary-uk](https://www.npmjs.com/package/dictionary-uk): словник, GPL-3.0
- [PeerJS](https://peerjs.com), [fflate](https://github.com/101arrowz/fflate), [qrcode-generator](https://www.npmjs.com/package/qrcode-generator): MIT
- [Unbounded](https://fontsource.org/fonts/unbounded): шрифт, OFL-1.1
