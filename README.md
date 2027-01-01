# Deep Thought

A Chrome extension that turns **"answer to life the universe and everything"** into **42** as you type, so calculators can do math with it.

**Website and download:** https://deepthought.giamat13.com/

```
answer to life the universe and everything +1     →  42 +1      (= 43)
answer to life the universe and everything = 2x   →  42 = 2x    (x = 21)
answertolifetheuniverseandeverything              →  42
```

Spaces, hyphens, underscores, commas, capital letters, a leading "the" / "ultimate", one typo per word and copied LaTeX (`\\ `, `\\operatorname{and}`) don't matter.

It also understands Afrikaans, Albanian, Arabic, Belarusian, Bengali, Bulgarian, Catalan, Chinese, Croatian, Czech, Danish, Dutch, Esperanto, Estonian, Filipino, Finnish, French, German, Greek, Hebrew, Hindi, Hungarian, Icelandic, Indonesian, Italian, Japanese, Korean, Latvian, Lithuanian, Malay, Norwegian, Persian, Polish, Portuguese, Romanian, Russian, Serbian, Slovak, Slovenian, Spanish, Swahili, Swedish, Tamil, Thai, Turkish, Ukrainian, Urdu, Vietnamese and Yiddish, for example `התשובה לחיים, ליקום ולכל השאר` or `生命宇宙和一切的答案`. Typo tolerance is English only. Languages typed through an input method (Chinese, Japanese, Korean) work in text fields and when pasted, not when typed into math editors. Corrections from native speakers are welcome.

## Install

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the project folder.
4. Reload any tab that was already open.

## How it works

- Text fields: you keep seeing the words, and the page reads `42`.
- Math editors (such as Desmos and Symbolab): the editor holds `42`, and the words are drawn over it.
- GeoGebra: its input is drawn as graphics, so the words are replaced by a visible `42`.
- Button calculators with no text field: typing the phrase sends the keys `4` and `2`.

Checked with: Desmos (scientific, graphing, four-function), GeoGebra, Wolfram|Alpha, MathPapa, Instacalc and online-calculator.com. Not working yet: QuickMath loses the 42, and Calculator.net reads the letters as function keys.

## Good to know

- It runs on **every website**, so the phrase also becomes 42 in chats, emails and search boxes.
- Calculators that draw their own input or ignore synthetic keyboard events may not work. Please open an issue with the site's address.
- Privacy: nothing is stored or sent anywhere. Recent keys are kept in memory only to spot the phrase; password fields are skipped.

## Development

No build step and no dependencies. Run the test with:

```
node test.js
```

## License

[MIT](LICENSE)
