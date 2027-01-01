const S = '[\\s\\-_–—,.]*'; // anything people put (or don't) between the words
const PHRASE = new RegExp(
  ['(?:the', ')?(?:ultimate', ')?answer', '(?:to|of|2)', '(?:the', ')?(?:meaning', 'of', ')?life',
    '(?:the', ')?universe', '(?:and|&|n)', 'every', 'thing'].join(S), 'i');

// "2answer..." means 2*42, not 242
const answerFor = before => (/[\d)]\s*$/.test(before) ? '*42' : '42');

function find(text) {
  const m = PHRASE.exec(text);
  return m && { start: m.index, end: m.index + m[0].length, value: answerFor(text.slice(0, m.index)) };
}

if (typeof module !== 'undefined') module.exports = { find };

if (typeof document !== 'undefined') {
  let typed = []; // {key, snap} for fields whose text we can't read (Desmos, Symbolab, button calculators)
  let busy = false;

  const editable = el => el && !el.readOnly &&
    (el.isContentEditable || el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && el.type !== 'password'));
  const mathField = el => el?.closest?.('.mq-editable-field, .mq-math-mode');
  const snapshot = el => mathField(el)?.querySelector('.mq-root-block')?.textContent;
  const target = e => e.composedPath()[0];

  function press(el, key, code) {
    const init = { key, keyCode: code, which: code, bubbles: true, cancelable: true, composed: true };
    el.dispatchEvent(new KeyboardEvent('keydown', init));
    if (key.length === 1) {
      const c = key.charCodeAt(0);
      el.dispatchEvent(new KeyboardEvent('keypress', { ...init, keyCode: c, which: c, charCode: c }));
      if (editable(el) && document.activeElement !== document.body) document.execCommand('insertText', false, key);
    }
    el.dispatchEvent(new KeyboardEvent('keyup', init));
  }

  const tick = () => new Promise(r => setTimeout(r, 10));

  async function type(el, text) {
    for (const ch of text) {
      press(el, ch, ch === '*' ? 106 : ch.toUpperCase().charCodeAt(0));
      await tick();
    }
  }

  // Readable fields: inputs, textareas, contenteditable.
  function replaceVisible(el) {
    if (!editable(el) || mathField(el)) return;
    let node = el, text = el.value, caret;
    if (el.isContentEditable) {
      node = getSelection().anchorNode;
      text = node?.nodeType === 3 ? node.data : '';
    }
    const hit = text && find(text);
    if (!hit) return;
    typed = [];
    if (el.isContentEditable) {
      getSelection().setBaseAndExtent(node, hit.start, node, hit.end);
    } else {
      caret = el.selectionStart;
      if (caret === null) return; // email/number inputs have no selection API
      el.setSelectionRange(hit.start, hit.end);
    }
    document.execCommand('insertText', false, hit.value);
    if (caret > hit.end) {
      const pos = caret - (hit.end - hit.start) + hit.value.length;
      el.setSelectionRange(pos, pos);
    }
  }

  addEventListener('input', e => {
    const el = target(e);
    if (!busy) setTimeout(() => replaceVisible(el));
  }, true);

  addEventListener('keydown', e => {
    if (!e.isTrusted || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') return void typed.pop();
    if (e.key === 'Shift' || e.key === 'CapsLock') return;
    if (e.key.length !== 1) return void (typed = []);
    const el = target(e);
    if (el.type === 'password') return void (typed = []);
    typed.push({ key: e.key, snap: snapshot(el) });
    if (typed.length > 120) typed.shift();
    // Wait so the key lands and replaceVisible() gets the first chance.
    setTimeout(() => replaceHidden(el), 30);
  }, true);

  async function replaceHidden(el) {
    const text = typed.map(t => t.key).join('');
    const hit = find(text);
    if (!hit || hit.end !== text.length || busy) return;
    const { snap } = typed[hit.start];
    const count = hit.end - hit.start;
    typed = [];
    busy = true;
    // Number inputs and button calculators never received the letters: nothing to erase.
    if (editable(el) && el.type !== 'number') {
      for (let i = 0; i < count && (snap === undefined || snapshot(el) !== snap); i++) {
        press(el, 'Backspace', 8);
        if (!mathField(el)) document.execCommand('delete');
        await tick();
      }
    }
    await type(el, snap === undefined ? hit.value : answerFor(snap));
    busy = false;
  }

  // Math editors parse pasted text as LaTeX, so swap the phrase before they see it.
  addEventListener('paste', e => {
    const el = target(e);
    let text = e.clipboardData?.getData('text') ?? '';
    if (!mathField(el) || !find(text)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    for (let hit; (hit = find(text));) text = text.slice(0, hit.start) + hit.value + text.slice(hit.end);
    busy = true;
    type(el, text).then(() => (busy = false));
  }, true);

  addEventListener('mousedown', () => (typed = []), true);
}
