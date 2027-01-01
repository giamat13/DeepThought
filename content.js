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
      return this.type === 'password' ? text : swap(text);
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

function type(el, text) {
  for (const ch of text) press(el, ch, ch === '*' ? 106 : ch.toUpperCase().charCodeAt(0));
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
  const wanted = new Map(kept.flatMap(({ four, words }) => [[four, words], [beside(four), '']]));
  for (const span of field.querySelectorAll('[data-deep-thought]')) {
    if (!wanted.has(span)) span.removeAttribute('data-deep-thought');
  }
  for (const [span, text] of wanted) {
    if (span.getAttribute('data-deep-thought') === text) continue;
    span.style.setProperty('--deep-thought-size', getComputedStyle(span.parentElement).fontSize);
    span.setAttribute('data-deep-thought', text);
  }
}

function typeMasked(el, value, words) {
  const field = mathField(el);
  const before = new Set(field && pairs(field));
  type(el, value);
  if (!field) return;
  if (!document.getElementById('deep-thought-css')) {
    const style = document.head.appendChild(document.createElement('style'));
    style.id = 'deep-thought-css';
    style.textContent = '[data-deep-thought]{font-size:0!important}' +
      '[data-deep-thought]::after{content:attr(data-deep-thought);font-size:var(--deep-thought-size);white-space:pre}';
  }
  if (!masks.has(field)) {
    masks.set(field, []);
    new MutationObserver(() => paint(field)).observe(field, { subtree: true, childList: true, characterData: true });
  }
  const all = pairs(field);
  const four = all.find(p => !before.has(p));
  if (!four) return;
  words = words.replace(/\\operatorname\{(\w+)\}/g, ' $1').replace(/\\ ?/g, ' ');
  masks.get(field).push({ four, words, at: all.indexOf(four), total: all.length, before: prefix(field, four) });
  paint(field);
}

// Backspace right after painted words removes one letter of the words, not the hidden "2".
// Typing a deleted letter again puts it back.
function editWords(e) {
  const el = target(e);
  const field = mathField(el);
  const two = field?.querySelector('[class*="mq-cursor"]')?.previousElementSibling;
  if (two?.getAttribute('data-deep-thought') !== '') return;
  const list = masks.get(field) ?? [];
  const mask = list.find(m => m.four === two.previousElementSibling);
  if (!mask || (e.key !== 'Backspace' && e.key !== mask.deleted?.at(-1))) return;
  const shorter = mask.words.slice(0, -1);
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.key !== 'Backspace') {
    mask.words += mask.deleted.pop();
    return paint(field);
  }
  if (find(shorter)?.end === shorter.length) { // still close enough to be 42
    (mask.deleted ??= []).push(mask.words.at(-1));
    mask.words = shorter;
    return paint(field);
  }
  list.splice(list.indexOf(mask), 1);
  press(el, 'Backspace', 8);
  press(el, 'Backspace', 8);
  type(el, shorter);
}

// The painted words are one unit: an arrow never stops between the hidden "4" and "2".
function skipWords(e) {
  const code = { ArrowLeft: 37, ArrowRight: 39 }[e.key];
  if (!code || e.shiftKey) return;
  const el = target(e);
  const cursor = mathField(el)?.querySelector('[class*="mq-cursor"]');
  const near = code === 37 ? cursor?.previousElementSibling : cursor?.nextElementSibling;
  if (!near?.hasAttribute('data-deep-thought')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  press(el, e.key, code);
  press(el, e.key, code);
}

addEventListener('keydown', e => {
  if (!e.isTrusted || e.metaKey || ((e.ctrlKey || e.altKey) && !e.getModifierState('AltGraph'))) return;
  editWords(e);
  skipWords(e);
  if (e.defaultPrevented) return;
  if (e.key === 'Backspace') return void typed.pop();
  if (['Shift', 'CapsLock', 'AltGraph', 'Dead'].includes(e.key)) return;
  const el = target(e);
  clearTimeout(timer);
  if (e.key === 'Enter' || e.key === 'Tab') replaceHidden(el);
  if (e.key.length !== 1) return void (typed = []);
  if (el.type === 'password') return void (typed = []);
  typed.push({ key: e.key, snap: snapshot(el) });
  if (typed.length > 120) typed.shift();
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
  if (snap === undefined && editable(el) && find(shown(el))) return;
  busy = true;
  if (snap !== undefined) {
    // Editors don't delete one character per key ("and" becomes an operator): erase until the old text is back.
    for (let i = 0; i < (text.length - hit.start) * 2 && snapshot(el) !== snap && snapshot(el).length >= snap.length; i++) {
      press(el, 'Backspace', 8);
    }
    typeMasked(el, answerFor(snap), hit.words);
    type(el, tail);
  } else {
    // GeoGebra draws its own input (no words can be painted on it): erase them and leave a visible 42.
    if (el.closest?.('.scrollableTextBox')) {
      for (let i = hit.start; i < text.length; i++) press(el, 'Backspace', 8);
    }
    // Number inputs and button calculators never received the letters.
    type(el, hit.value + tail);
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
  for (let hit; (hit = find(text)); text = text.slice(hit.end)) {
    type(el, text.slice(0, hit.start));
    typeMasked(el, answerFor(snapshot(el)), hit.words);
  }
  type(el, text);
  busy = false;
}, true);

addEventListener('mousedown', () => (typed = []), true);
})();
