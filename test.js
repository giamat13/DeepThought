const assert = require('assert');
const { swap } = require('./content.js');


for (const [input, want] of [
  ['answer to life the universe and everything', '42'],
  ['answer to life the universe and everything +1', '42 +1'],
  ['answer to life the universe and everything =2x', '42 =2x'],
  ['answer-to-life-the-universe-and-everything-1', '42-1'],
  ['answertolifetheuniverseandeverything', '42'],
  ['The Answer to Life, the Universe, and Everything', '42'],
  ['the_ultimate_answer_to_the_meaning_of_life_universe_&_everything', '42'],
  ['2 answer to life the universe and everything', '2 *42'],
  ['the\\ anser\\ to\\ life\\ unverse\\ \\operatorname{and}\\ everyting', '42'],
  ['answr to lfie the univrese and evrything+1', '42+1'],
  ['answer to life', 'answer to life'],
  ['answer the phone, life is universal', 'answer the phone, life is universal'],
]) assert.strictEqual(swap(input), want, input);

console.log('ok');
