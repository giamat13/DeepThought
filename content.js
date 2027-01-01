(() => {
const S = '[\\s\\-_–—,.\\u0027\\u2019\\u200c;:!?؛،、，。・~\\\\]*'; // anything people put (or don't) between the words, incl. LaTeX "\ "
// The word, or the word with one typo: a letter missing, wrong, extra or swapped with its neighbor.
const typo = w => '(?:' + [w, ...[...w].flatMap((c, i) => [
  w.slice(0, i) + '[a-z]?' + w.slice(i + 1),
  w.slice(0, i) + '[a-z]' + w.slice(i),
  ...(i + 1 < w.length ? [w.slice(0, i) + w[i + 1] + c + w.slice(i + 2)] : []),
])].join('|') + ')';
// One entry per language, as the words in order; anything in S may separate them.
const LANGUAGES = [
  ['(?:the' + S + ')?(?:ultimate' + S + ')?' + typo('answer'), '(?:to|of|2)',
    '(?:the' + S + ')?(?:(?:ultimate|great)' + S + ')?(?:' + typo('question') + S + '(?:of|about|on)' + S + ')?(?:meaning' + S + 'of' + S + ')?' + typo('life'), '(?:the' + S + ')?' + typo('universe'),
    '(?:\\\\operatorname\\{and\\}|and|adn|nad|an|&|n)', typo('every') + S + typo('thing')],
  // Hebrew
  ['ה?תשובה', '(?:לשאלה' + S + '(?:הגדולה' + S + ')?(?:על|של)' + S + ')?(?:על' + S + '|של' + S + '|ל)?ה?חיים',
    'ו?[לה]{0,2}יקום', '(?:ו' + S + ')?(?:ו?ל?כו?ל' + S + '(?:ה?שאר|ה?יתר|ה?דבר(?:ים)?)|ו?ל?הכו?ל)'],
  // Arabic
  ['(?:ال)?(?:[إا]جابة|جواب)', '(?:(?:على|عن)' + S + '(?:سؤال' + S + ')?)?(?:الحياة|للحياة)', '(?:و' + S + ')?الكون',
    '(?:و' + S + ')?كل', 'شي[ءئ]'],
  // Spanish
  ['(?:la' + S + ')?respuesta', 'a', '(?:la' + S + ')?vida', '(?:el' + S + ')?universo', 'y', 'todo(?:' + S + 'lo' + S + 'dem[aá]s)?'],
  // French
  ['(?:la' + S + ')?r[ée]ponse', '[àa]', '(?:la' + S + ')?vie', '(?:[àa]' + S + ')?l?' + S + 'univers',
    'et', '(?:le' + S + 'reste|tout(?:' + S + 'le' + S + 'reste)?)'],
  // German
  ['(?:die' + S + ')?antwort', 'auf', '(?:das' + S + ')?leben', '(?:das' + S + ')?universum', 'und',
    '(?:alles|(?:den' + S + ')?(?:ganzen' + S + ')?rest)'],
  // Italian
  ['(?:la' + S + ')?risposta', '(?:alla|sulla)', 'vita', '(?:all|l)?' + S + 'universo', 'e', '(?:a' + S + ')?tutto(?:' + S + 'quanto)?'],
  // Portuguese
  ['(?:a' + S + ')?resposta', '(?:para|à|a|da)', '(?:a' + S + ')?vida', '(?:o' + S + ')?universo', 'e', 'tudo(?:' + S + 'mais)?'],
  // Russian
  ['ответ', 'на', '(?:главный' + S + 'вопрос' + S + ')?жизни', 'вселенной', 'и',
    'вс(?:его(?:' + S + '(?:такого|остального|прочего))?|[её])'],
];
// Plain sentences: words are split on spaces, "word?" is optional, and accents may be left out.
const SENTENCES = [
  'het? antwoord op het leven het universum en alles', // Dutch
  'die? antwoord op die lewe die heelal en alles', // Afrikaans
  'svaret på livet universum och allt(?:ing)?', // Swedish
  'svaret på livet universet og alt(?:ing)?', // Norwegian, Danish
  'svarið við lífinu alheiminum og öllu', // Icelandic
  'vastaus elämään maailmankaikkeuteen ja kaikkeen', // Finnish
  'vastus elule universumile ja kõigele', // Estonian
  'atbilde uz dzīvību Visumu un visu', // Latvian
  'atsakymas į gyvenimą visatą ir viską', // Lithuanian
  'odpowiedź na pytanie? o? życie wszechświat i (?:całą resztę|wszystko)', // Polish
  'odpověď na otázku? života vesmíru a (?:vůbec|všeho)', // Czech
  'odpoveď na otázku? života vesmíru a všetkého', // Slovak
  'odgovor na pitanje? života svemira i svega', // Croatian, Serbian
  'odgovor na vprašanje? o? življenju vesolju in sploh vsem', // Slovenian
  'a? válasz az életre a világmindenségre (?:meg|és) mindenre', // Hungarian
  'răspunsul la viață univers și tot(?:ul)?', // Romanian
  'përgjigja për jetën universin dhe gjithçka', // Albanian
  'la? resposta a la vida l? univers i tot', // Catalan
  'la? respondo al la vivo la universo kaj ĉio', // Esperanto
  'hayat evren ve her şey(?:in|le ilgili)? cevabı', // Turkish
  'jibu la maisha ulimwengu na kila kitu', // Swahili
  'jawaban (?:atas|untuk) kehidupan alam semesta dan segalanya', // Indonesian
  'jawapan (?:kepada|untuk) kehidupan alam semesta dan segalanya', // Malay
  'sagot sa buhay sa? sansinukob at lahat', // Filipino
  'câu trả lời cho sự? sống vũ trụ và (?:vạn vật|mọi thứ)', // Vietnamese
  'η? απάντηση (?:στη|για τη) ζωή το σύμπαν και τα πάντα', // Greek
  'відповідь на (?:головне|велике)? питання? життя всесвіту і (?:взагалі|всього)', // Ukrainian
  'отговорът? на въпроса? за? живота вселената и всичко', // Bulgarian
  'одговор на питање? живота свемира и свега', // Serbian
  'адказ на пытанне? жыцця сусвету і ўсяго', // Belarusian
  'דער? ענטפער צו לעבן דעם? אוניווערס און אלץ', // Yiddish
  'پاسخ (?:به )?زندگی جهان و همه چیز', // Persian
  'زندگی کائنات اور ہر چیز کا جواب', // Urdu
  'जीवन ब्रह्मांड और (?:सब कुछ|हर चीज़?) का (?:उत्तर|जवाब)', // Hindi
  'জীবন মহাবিশ্ব এবং সবকিছুর উত্তর', // Bengali
  'வாழ்க்கை பிரபஞ்சம் மற்றும் எல்லாவற்றிற்கும் பதில்', // Tamil
  'คำตอบ ของ? ชีวิต จักรวาล และ ทุก สิ่ง(?:ทุกอย่าง)?', // Thai
  '(?:生命|人生) (?:、)? 宇宙 (?:そして)? (?:そして)?万物 (?:について)?の (?:究極の)? 答え', // Japanese
  '(?:关于)? 生命 宇宙 (?:以及|和|与)? (?:任何事情|一切|万物) 的? (?:终极)? 答案', // Chinese
  '(?:關於)? 生命 宇宙 (?:以及|和|與)? (?:任何事情|一切|萬物) 的? (?:終極)? 答案', // Traditional Chinese
  '(?:삶|생명)과? 우주(?:와|,)? 그리고 모든 것에 대한 (?:해답|답)', // Korean
];
const accents = word => word.replace(/[\p{Script=Latin}\p{Script=Greek}]/gu, c => {
  const base = c.normalize('NFD')[0];
  return base === c ? c : '[' + c + base + ']';
});
const sentence = text => {
  // Split on spaces that aren't inside (...) groups.
  const words = text.match(/(?:\((?:[^()]|\([^()]*\))*\)|[^ ()])+/g);
  return words.map((w, i) => {
    const optional = w.endsWith('?') && !w.endsWith(')?');
    if (w.endsWith(')?')) return i + 1 < words.length ? w + S : w;
    const body = '(?:' + accents(optional ? w.slice(0, -1) : w) + ')';
    return optional ? '(?:' + body + S + ')?' : body + (i + 1 < words.length ? S : '');
  }).join('');
};
const PHRASE = new RegExp([...LANGUAGES.map(words => words.join(S)), ...SENTENCES.map(sentence)].join('|'), 'i');

// "2answer..." means 2*42, not 242
const answerFor = before => (/[\d)]\s*$/.test(before) ? '*42' : '42');

function find(text) {
  const m = PHRASE.exec(text);
  return m && { start: m.index, end: m.index + m[0].length, words: m[0], value: answerFor(text.slice(0, m.index)) };
}

function swap(text) {
  for (let hit; (hit = find(text));) text = text.slice(0, hit.start) + hit.value + text.slice(hit.end);
  return text;
}

if (typeof module !== 'undefined') module.exports = { swap };
if (typeof document === 'undefined') return;

// Text fields keep showing the words; the page's scripts read 42.
// This file runs in the page's own JavaScript world (manifest "world": "MAIN") for that reason.
const raw = new WeakMap();
for (const proto of [HTMLInputElement.prototype, HTMLTextAreaElement.prototype]) {
  const native = Object.getOwnPropertyDescriptor(proto, 'value');
  raw.set(proto, native.get);
  Object.defineProperty(proto, 'value', {
    ...native,
    get() {
      const text = native.get.call(this);
      // Sites that write back what they read (React) would get "everythin" as a typo while the "g" is still coming.
      return this.type === 'password' || /thin$/i.test(text) ? text : swap(text);
    },
  });
}
const shown = el => el.isContentEditable ? el.textContent : raw.get(Object.getPrototypeOf(el))?.call(el) ?? '';

let typed = []; // {key, snap} for math editors (Desmos, Symbolab) and button calculators
let busy = false;
let timer;

const editable = el => el && !el.readOnly &&
  (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && el.type !== 'password'));
// Desmos prefixes MathQuill's classes: dcg-mq-*
const mathField = el => el?.closest?.('[class*="mq-editable-field"], [class*="mq-math-mode"]');
const rootBlock = el => mathField(el)?.querySelector('[class*="mq-root-block"]');
const snapshot = el => rootBlock(el)?.textContent;
const target = e => e.composedPath()[0];

function press(el, key, code) {
  const init = { key, keyCode: code, which: code, bubbles: true, cancelable: true, composed: true };
  el.dispatchEvent(new KeyboardEvent('keydown', init));
  if (key.length === 1) {
    const c = key.charCodeAt(0);
    el.dispatchEvent(new KeyboardEvent('keypress', { ...init, keyCode: c, which: c, charCode: c }));
    if (editable(el)) document.execCommand('insertText', false, key);
  }
  el.dispatchEvent(new KeyboardEvent('keyup', init));
}

// Calculators that read keyCode expect the number pad's codes; a character code would mean another key ("." is Delete).
const CODES = { '*': 106, '+': 107, '-': 109, '.': 110, '/': 111 };
function type(el, text) {
  for (const ch of text) press(el, ch, CODES[ch] ?? ch.toUpperCase().charCodeAt(0));
}

// A math editor computes with what it holds, so it holds 42 and we only paint the words over those two digits.
// It rebuilds its spans whenever it likes (a space is enough), so the paint is reapplied on every change.
const masks = new WeakMap(); // math field -> [{four, words, at, total}]
const digit = s => s?.tagName === 'SPAN' && !s.firstElementChild && /^\d$/.test(s.textContent);
// The neighbor of a span, looking past the editor's cursor.
const beside = (s, side = 'nextElementSibling') =>
  s[side]?.matches('[class*="mq-cursor"]') ? s[side][side] : s[side];
// The "4" span of every 42 that stands on its own.
const pairs = field => [...field.querySelectorAll('span')].filter(four => {
  const two = beside(four);
  return digit(four) && digit(two) && four.textContent + two.textContent === '42' &&
    !digit(beside(four, 'previousElementSibling')) && !digit(beside(two));
});

// The text before a span, to find "the same 42" again.
function prefix(field, span) {
  const range = document.createRange();
  range.setStart(field.querySelector('[class*="mq-root-block"]'), 0); // outside it there is screen-reader text
  range.setEndBefore(span);
  return range.toString().replace(/\u200b/g, '');
}

// Words stick to the 42 they made. Editors rebuild all spans on every key, so that 42 is found again by the text
// before it (or by position, when the number of 42s didn't change). If it's gone the words are forgotten,
// so a 42 typed by hand stays 42.
function paint(field) {
  const all = pairs(field);
  const kept = masks.get(field).filter(mask => {
    if (!all.includes(mask.four)) {
      mask.four = all.find(p => prefix(field, p) === mask.before) ?? (all.length === mask.total ? all[mask.at] : null);
      if (!mask.four) return false;
    }
    mask.before = prefix(field, mask.four);
    mask.at = all.indexOf(mask.four);
    mask.total = all.length;
    return true;
  });
  masks.set(field, kept);
  field.toggleAttribute('data-deep-caret', kept.some(mask => mask.caret));
  const wanted = new Map(kept.flatMap(({ four, words, caret }) => {
    const at = words.length - caret;
    return [[four, caret ? words.slice(0, at) + '\u2758' + words.slice(at) : words], [beside(four), '']];
  }));
  for (const { four } of kept) { // words right after words: hide the "·" between them
    const dot = beside(four, 'previousElementSibling');
    if (dot?.textContent === '·' && kept.some(m => beside(beside(m.four)) === dot)) wanted.set(dot, '');
  }
  for (const span of field.querySelectorAll('[data-deep-thought]')) {
    if (!wanted.has(span)) span.removeAttribute('data-deep-thought');
  }
  for (const [span, text] of wanted) {
    if (span.getAttribute('data-deep-thought') === text) continue;
    span.style.setProperty('--deep-thought-size', getComputedStyle(span.parentElement).fontSize);
    span.setAttribute('data-deep-thought', text);
  }
}

// What's left of the cursor, which decides between 42 and *42.
function leftOf(el) {
  const field = mathField(el);
  const cursor = field?.querySelector('[class*="mq-cursor"]');
  return cursor ? prefix(field, cursor) : snapshot(el) ?? '';
}

// Types text into a math editor, every phrase in it as a painted 42.
function insert(el, text) {
  for (let hit; (hit = find(text)); text = text.slice(hit.end)) {
    type(el, text.slice(0, hit.start));
    typeMasked(el, answerFor(leftOf(el)), hit.words);
  }
  type(el, text);
}

function typeMasked(el, value, words) {
  const field = mathField(el);
  type(el, value);
  if (!field) return;
  if (!document.getElementById('deep-thought-css')) {
    const style = document.head.appendChild(document.createElement('style'));
    style.id = 'deep-thought-css';
    style.textContent = '[data-deep-thought]{font-size:0!important}' +
      '[data-deep-thought]::after{content:attr(data-deep-thought);font-size:var(--deep-thought-size);white-space:pre}' +
      '[data-deep-caret] [class*="mq-cursor"]{visibility:hidden!important}';
  }
  if (!masks.has(field)) {
    masks.set(field, []);
    new MutationObserver(() => paint(field)).observe(field, { subtree: true, childList: true, characterData: true });
  }
  const all = pairs(field);
  // Not "a span we haven't seen": editors rebuild them all. The new 42 is the one just left of the cursor.
  const four = all.find(p => beside(p).nextElementSibling?.matches('[class*="mq-cursor"]'));
  if (!four) return;
  words = words.replace(/\\operatorname\{(\w+)\}/g, ' $1').replace(/\\ ?/g, ' ');
  masks.get(field).push({ four, words, caret: 0, at: all.indexOf(four), total: all.length, before: prefix(field, four) });
  paint(field);
}

// The editor holds only 42, so inside the painted words the caret is painted too (mask.caret = letters from the end)
// while the real cursor waits right after the 42. At the very end Backspace removes a letter, not the hidden "2",
// and typing a deleted letter again puts it back.
function editWords(e) {
  const el = target(e);
  const field = mathField(el);
  const cursor = field?.querySelector('[class*="mq-cursor"]');
  if (!cursor) return;
  const list = masks.get(field) ?? [];
  const arrow = !e.shiftKey && { ArrowLeft: 37, ArrowRight: 39 }[e.key];
  const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  const twice = (key, code) => { press(el, key, code); press(el, key, code); };
  const two = cursor.previousElementSibling;
  const mask = list.find(m => m.caret) ??
    (two?.getAttribute('data-deep-thought') === '' ? list.find(m => m.four === two.previousElementSibling) : null);
  if (!mask) {
    const ahead = arrow === 39 && list.find(m => m.four === cursor.nextElementSibling);
    if (!ahead) return;
    eat(); // entering from the left: the real cursor goes behind the 42
    twice('ArrowRight', 39);
    ahead.caret = ahead.words.length - 1;
    return paint(field);
  }
  const caret = mask.caret ?? 0;
  const at = mask.words.length - caret;
  let words = mask.words;
  let next = caret;
  if (arrow === 37) next++;
  else if (arrow === 39 && caret) next--;
  else if (e.key === 'Backspace') words = words.slice(0, at - 1) + words.slice(at);
  else if (e.key === 'Delete' && caret) [words, next] = [words.slice(0, at) + words.slice(at + 1), caret - 1];
  else if (e.key.length === 1 && caret) words = words.slice(0, at) + e.key + words.slice(at);
  else if (e.key === mask.deleted?.at(-1)) words += mask.deleted.pop();
  else {
    if (caret && !['Shift', 'CapsLock', 'AltGraph', 'Dead'].includes(e.key)) {
      mask.caret = 0;
      paint(field);
    }
    return;
  }
  eat();
  if (next > caret && next === words.length) { // left of the first letter: out of the words
    mask.caret = 0;
    twice('ArrowLeft', 37);
    return paint(field);
  }
  const hit = find(words);
  if (hit?.start === 0 && hit.end === words.length) { // still close enough to be 42
    if (!caret && e.key === 'Backspace') (mask.deleted ??= []).push(mask.words.at(-1));
    mask.words = words;
    mask.caret = next;
    return paint(field);
  }
  list.splice(list.indexOf(mask), 1);
  paint(field);
  twice('Backspace', 8);
  type(el, words);
}

addEventListener('keydown', e => {
  if (!e.isTrusted || e.metaKey || ((e.ctrlKey || e.altKey) && !e.getModifierState('AltGraph'))) return;
  editWords(e);
  if (e.defaultPrevented) return;
  if (e.key === 'Backspace') return void typed.pop();
  if (['Shift', 'CapsLock', 'AltGraph', 'Dead'].includes(e.key)) return;
  const el = target(e);
  clearTimeout(timer);
  if (e.key === 'Enter' || e.key === 'Tab') replaceHidden(el);
  if (e.key.length !== 1) return void (typed = []);
  if (el.type === 'password') return void (typed = []);
  typed.push({ key: e.key, snap: snapshot(el) });
  if (typed.length > 400) typed.shift(); // room for a few phrases in one go
  // Wait for a pause, so "everythin" isn't taken as a typo while the "g" is still coming.
  timer = setTimeout(() => replaceHidden(el), 600);
}, true);

function replaceHidden(el) {
  const text = typed.map(t => t.key).join('');
  const hit = find(text);
  if (!hit || busy) return;
  const tail = text.slice(hit.end); // typed while we were waiting: erased with the phrase, so retype it
  const { snap } = typed[hit.start];
  typed = [];
  // The words are in a normal field: nothing to do, the value getter handles it.
  // Same if the site already rewrote the field with the 42 it read (but GeoGebra's field is not what you see).
  if (snap === undefined && editable(el) &&
    (find(shown(el)) || (!el.closest?.('.scrollableTextBox') && shown(el).endsWith(swap(hit.value + tail))))) return;
  busy = true;
  if (snap !== undefined) {
    // Editors don't delete one character per key ("and" becomes an operator): erase until the old text is back.
    for (let i = 0; i < (text.length - hit.start) * 2 && snapshot(el) !== snap && snapshot(el).length >= snap.length; i++) {
      press(el, 'Backspace', 8);
    }
    insert(el, text.slice(hit.start));
  } else {
    // GeoGebra draws its own input (no words can be painted on it): erase them and leave a visible 42.
    if (el.closest?.('.scrollableTextBox')) {
      for (let i = hit.start; i < text.length; i++) press(el, 'Backspace', 8);
    }
    // Number inputs and button calculators never received the letters, but a button calculator did take
    // the digits and operators typed while we were waiting: erase those, they are typed again after the 42.
    else if (!editable(el)) {
      for (const _ of tail.match(/[\d.+\-*\/%]/g) ?? []) press(el, 'Backspace', 8);
    }
    type(el, swap(hit.value + tail));
  }
  busy = false;
}

// Math editors parse pasted text as LaTeX, so handle the phrase before they see it.
addEventListener('paste', e => {
  const el = target(e);
  let text = e.clipboardData?.getData('text') ?? '';
  if (!mathField(el) || !find(text)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  busy = true;
  insert(el, text);
  busy = false;
}, true);

addEventListener('mousedown', () => {
  typed = [];
  for (const field of document.querySelectorAll('[data-deep-caret]')) {
    for (const mask of masks.get(field)) mask.caret = 0;
    paint(field);
  }
}, true);
})();
