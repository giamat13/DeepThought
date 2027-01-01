const assert = require('assert');
const { find } = require('./content.js');

const swap = s => { const h = find(s); return h ? s.slice(0, h.start) + h.value + s.slice(h.end) : s; };

for (const [input, want] of [
  ['answer to life the universe and everything', '42'],
  ['answer to life the universe and everything +1', '42 +1'],
  ['answer to life the universe and everything =2x', '42 =2x'],
  ['answer-to-life-the-universe-and-everything-1', '42-1'],
  ['answertolifetheuniverseandeverything', '42'],
  ['The Answer to Life, the Universe, and Everything', '42'],
  ['the_ultimate_answer_to_the_meaning_of_life_universe_&_everything', '42'],
  ['2 answer to life the universe and everything', '2 *42'],
  ['answer to life', 'answer to life'],
]) assert.strictEqual(swap(input), want, input);

console.log('ok');
