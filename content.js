(() => {
const S = '[\\s\\-_–—,.~\\\\]*'; // anything people put (or don't) between the words, incl. LaTeX "\ "
// The word, or the word with one typo: a letter missing, wrong, extra or swapped with its neighbor.
const typo = w => '(?:' + [w, ...[...w].flatMap((c, i) => [
  w.slice(0, i) + '[a-z]?' + w.slice(i + 1),
  w.slice(0, i) + '[a-z]' + w.slice(i),
  ...(i + 1 < w.length ? [w.slice(0, i) + w[i + 1] + c + w.slice(i + 2)] : []),
])].join('|') + ')';
const PHRASE = new RegExp([
  '(?:the' + S + ')?(?:ultimate' + S + ')?' + typo('answer'),
  '(?:to|of|2)',
  '(?:the' + S + ')?(?:meaning' + S + 'of' + S + ')?' + typo('life'),
  '(?:the' + S + ')?' + typo('universe'),
  '(?:\\\\operatorname\\{and\\}|and|adn|nad|an|&|n)',
  typo('every') + S + typo('thing'),
].join(S), 'i');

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
const masks = new WeakMap(); // math field -> words, in order
const digit = s => s?.tagName === 'SPAN' && !s.firstElementChild && /^\d$/.test(s.textContent);

// shortcut: words go on the field's first standalone 42s, so a 42 typed by hand before one steals them; track nodes if it matters.
function paint(field) {
  const words = [...masks.get(field)];
  for (const four of field.querySelectorAll('span')) {
    if (!words.length) break;
    const two = four.nextElementSibling;
    if (!digit(four) || !digit(two) || four.textContent + two.textContent !== '42' ||
      digit(four.previousElementSibling) || digit(two.nextElementSibling)) continue;
    const text = words.shift();
    for (const [span, shownText] of [[four, text], [two, '']]) {
      if (span.getAttribute('data-deep-thought') === shownText) continue;
      span.style.setProperty('--deep-thought-size', getComputedStyle(span).fontSize);
      span.setAttribute('data-deep-thought', shownText);
    }
  }
}

function typeMasked(el, value, words) {
  type(el, value);
  const field = mathField(el);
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
  masks.get(field).push(words.replace(/\\operatorname\{(\w+)\}/g, ' $1').replace(/\\ ?/g, ' '));
  paint(field);
}

// Backspace right after painted words removes one letter of the words, not the hidden "2".
function backspaceWords(e) {
  const el = target(e);
  const field = mathField(el);
  const two = field?.querySelector('[class*="mq-cursor"]')?.previousElementSibling;
  if (two?.getAttribute('data-deep-thought') !== '') return;
  const four = two.previousElementSibling;
  const index = [...field.querySelectorAll('[data-deep-thought]:not([data-deep-thought=""])')].indexOf(four);
  const words = masks.get(field);
  const shorter = words[index]?.slice(0, -1);
  if (shorter === undefined) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (find(shorter)?.end === shorter.length) { // still close enough to be 42
    words[index] = shorter;
    return paint(field);
  }
  words.splice(index, 1);
  press(el, 'Backspace', 8);
  press(el, 'Backspace', 8);
  type(el, shorter);
}

addEventListener('keydown', e => {
  if (!e.isTrusted || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Backspace') backspaceWords(e);
  if (e.key === 'Backspace') return void typed.pop();
  if (e.key === 'Shift' || e.key === 'CapsLock') return;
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
