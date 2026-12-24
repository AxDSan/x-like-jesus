// ==UserScript==
// @name         X holiday like: baby Jesus
// @namespace    aj.local
// @version      2.1
// @downloadURL  https://raw.githubusercontent.com/AxDSan/x-like-jesus/main/x-like-jesus.user.js
// @updateURL    https://raw.githubusercontent.com/AxDSan/x-like-jesus/main/x-like-jesus.user.js
// @description  Customize the emoji in X's holiday like animation
// @match        https://x.com/*
// @match        https://twitter.com/*
// @run-at       document-start
// @inject-into  page
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// ==/UserScript==
(() => {
  const TARGET = /\/hashflags\/HolidaysCustomLikeAnimation2026\/[^?#]*\.json/;
  const BASE = __BASE__;
  const PRESETS = __PRESETS__;
  const DEFAULTS = { choice: Object.keys(PRESETS)[0], size: 100, shake: true, custom: null };
  const STORE = 'aj-like-emoji';

  let settings = { ...DEFAULTS };
  try {
    settings = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORE)) };
  } catch {
    // unreadable settings: keep the defaults
  }

  const imageFor = (choice) => (choice === 'custom' ? settings.custom : PRESETS[choice]?.src);

  // the animation with the chosen image in place of the reindeer
  function buildAnimation(src) {
    const anim = structuredClone(BASE);
    const slot = anim.assets[0].layers[0];
    const [x, y] = slot.ks.p.k;
    const side = 137.76 * (settings.size / 100);
    const ease = { i: { x: [0.6], y: [1] }, o: { x: [0.4], y: [0] } };
    const angles = [0, -12, 12, -11, 11, -10, 10, -8, 8, -6, 6, -3, 0];
    anim.assets[0].layers = [{
      ddd: 0, ind: 1, ty: 2, refId: 'emoji', cl: 'aj-emoji', sr: 1, ip: 0, op: 60, st: 0, bm: 0,
      ks: {
        o: { a: 0, k: 100 },
        r: settings.shake ? { a: 1, k: angles.map((v, i) => ({ t: 12 + 3 * i, s: [v], ...ease })) } : { a: 0, k: 0 },
        p: { a: 0, k: [x, y, 0] },
        a: { a: 0, k: [96, 96, 0] },
        s: { a: 0, k: [side / 1.92, side / 1.92, 100] },
      },
    }];

    // grow the sparks and rings by the same factor as the image (82 was the reindeer's size)
    // and have them follow it, ending on the final heart at [66, 66]
    const path = structuredClone(anim.layers.find((l) => l.ind === 16).ks.p);
    path.k.at(-1).s = [66, 66];
    // back to X's size at the end, or leftover dots poke out from behind the heart
    const big = [side / 0.82, side / 0.82, 100];
    const grow = { a: 1, k: [{ t: 49, s: big, ...ease }, { t: 52, s: [100, 100, 100] }] };
    for (const layer of anim.layers) {
      if (layer.ty !== 4 || layer.ind === 7) continue; // 7 is the heart X's button takes over from
      Object.assign(layer.ks, {
        p: path,
        a: { a: 0, k: [66, 66, 0] },
        s: grow,
      });
    }
    anim.assets.push({ id: 'emoji', w: 192, h: 192, u: '', e: 1, p: src });
    return anim;
  }

  // null means "leave X's original alone"
  let url = null;
  function apply() {
    if (url) URL.revokeObjectURL(url);
    const src = imageFor(settings.choice);
    url = src ? URL.createObjectURL(new Blob([JSON.stringify(buildAnimation(src))], { type: 'application/json' })) : null;
  }
  apply();
  const replaces = (u) => url !== null && TARGET.test(String(u));

  // lottie-web loads `path` animations through XHR
  const xhr = unsafeWindow.XMLHttpRequest.prototype;
  const open = xhr.open;
  xhr.open = function (method, u, ...rest) {
    return open.call(this, method, replaces(u) ? url : u, ...rest);
  };

  // in case X prefetches the JSON and passes it as animationData
  const realFetch = unsafeWindow.fetch;
  unsafeWindow.fetch = function (input, init) {
    return replaces(input?.url ?? input)
      ? realFetch.call(unsafeWindow, url)
      : realFetch.call(unsafeWindow, input, init);
  };

  // large images overflow the animation canvas, which lottie clips to
  const style = document.createElement('style');
  style.textContent = 'svg:has(.aj-emoji),svg:has(.aj-emoji) svg{overflow:visible!important}svg:has(.aj-emoji) g[clip-path]{clip-path:none}';
  (document.head || document.documentElement).append(style);

  /* ---------- customizer ---------- */

  // trim transparent padding and centre on a 192px square
  function normalize(source, width, height) {
    const scale = Math.min(1, 512 / Math.max(width, height));
    const work = document.createElement('canvas');
    work.width = Math.max(1, Math.round(width * scale));
    work.height = Math.max(1, Math.round(height * scale));
    const ctx = work.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(source, 0, 0, work.width, work.height);
    const { data } = ctx.getImageData(0, 0, work.width, work.height);
    let left = work.width, top = work.height, right = -1, bottom = -1;
    for (let y = 0; y < work.height; y++) {
      for (let x = 0; x < work.width; x++) {
        if (data[(y * work.width + x) * 4 + 3] <= 12) continue;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = y;
      }
    }
    if (right < 0) throw new Error('That image is completely transparent.');
    const w = right - left + 1;
    const h = bottom - top + 1;
    const fit = 192 / Math.max(w, h);
    const out = document.createElement('canvas');
    out.width = out.height = 192;
    out.getContext('2d').drawImage(work, left, top, w, h, (192 - w * fit) / 2, (192 - h * fit) / 2, w * fit, h * fit);
    return out.toDataURL('image/webp', 0.9);
  }

  function fromText(text) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.font = '360px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 256, 500);
    return normalize(canvas, 512, 512);
  }

  const el = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  const PANEL_CSS = `
    dialog{width:320px;padding:20px;border:1px solid #2f3336;border-radius:16px;background:#000;color:#e7e9ea;font:14px system-ui,sans-serif}
    dialog::backdrop{background:#5b708366}
    h2{margin:0 0 12px;font-size:18px}
    .stage{display:grid;place-items:center;height:200px;border:1px solid #2f3336;border-radius:12px;overflow:hidden}
    .stage img.shake{animation:wiggle .7s ease-in-out infinite}
    @keyframes wiggle{25%{rotate:-10deg}75%{rotate:10deg}}
    @media (prefers-reduced-motion:reduce){.stage img.shake{animation:none}}
    label{display:flex;gap:8px;align-items:center;margin-top:12px}
    select,input[type=text],input[type=range]{flex:1;min-width:0}
    select,input[type=text],button{background:#16181c;color:inherit;border:1px solid #536471;border-radius:8px;padding:6px 10px;font:inherit}
    button{cursor:pointer;border-radius:99px}
    .actions{display:flex;justify-content:space-between;margin-top:16px}
    .error{color:#f4212e;margin:8px 0 0;min-height:1em}`;

  let host = null;
  function openPanel() {
    if (host) return;
    host = el('div');
    const root = host.attachShadow({ mode: 'open' });
    const img = el('img', { alt: 'Preview' });
    const note = el('span', { textContent: "X's original reindeer" });
    const choice = el('select', {}, ...[
      ...Object.entries(PRESETS).map(([value, p]) => new Option(p.name, value)),
      new Option('My own', 'custom'),
      new Option('Original reindeer', 'original'),
    ]);
    const file = el('input', { type: 'file', accept: 'image/*' });
    const emoji = el('input', { type: 'text', placeholder: 'or type an emoji 🎄', maxLength: 16 });
    const size = el('input', { type: 'range', min: 50, max: 130, step: 5 });
    const percent = el('output');
    const shake = el('input', { type: 'checkbox' });
    const error = el('p', { className: 'error', role: 'alert' });
    const reset = el('button', { type: 'button', textContent: 'Reset' });
    const done = el('button', { type: 'button', textContent: 'Done' });

    function render() {
      choice.value = settings.choice;
      choice.querySelector('[value=custom]').disabled = !settings.custom;
      size.value = settings.size;
      percent.textContent = `${settings.size}%`;
      shake.checked = settings.shake;
      const src = imageFor(settings.choice);
      img.hidden = !src;
      note.hidden = Boolean(src);
      if (src) img.src = src;
      img.style.width = `${137.76 * (settings.size / 100)}px`;
      img.className = settings.shake ? 'shake' : '';
    }

    function update(patch) {
      Object.assign(settings, patch);
      error.textContent = '';
      try {
        localStorage.setItem(STORE, JSON.stringify(settings));
      } catch {
        error.textContent = 'Browser storage is full: this will not survive a reload.';
      }
      apply();
      render();
    }

    choice.onchange = () => update({ choice: choice.value });
    size.oninput = () => update({ size: Number(size.value) });
    shake.onchange = () => update({ shake: shake.checked });
    file.onchange = async () => {
      const [picked] = file.files;
      if (!picked) return;
      try {
        const bitmap = await createImageBitmap(picked);
        update({ custom: normalize(bitmap, bitmap.width, bitmap.height), choice: 'custom' });
        bitmap.close();
      } catch (e) {
        error.textContent = `Could not use that image. ${e.message}`;
      }
    };
    emoji.onchange = () => {
      const text = emoji.value.trim();
      if (!text) return;
      try {
        update({ custom: fromText(text), choice: 'custom' });
      } catch (e) {
        error.textContent = e.message;
      }
    };
    reset.onclick = () => update({ ...DEFAULTS });

    const dialog = el('dialog', {},
      el('h2', { textContent: 'Like emoji' }),
      el('div', { className: 'stage' }, img, note),
      el('label', {}, 'Emoji', choice),
      el('label', {}, 'Upload', file),
      el('label', {}, 'Text', emoji),
      el('label', {}, 'Size', size, percent),
      el('label', {}, shake, 'Shake'),
      error,
      el('div', { className: 'actions' }, reset, done),
    );
    done.onclick = () => dialog.close();
    dialog.onclose = () => {
      host.remove();
      host = null;
    };
    // keep X's single-key shortcuts from firing while the panel has focus
    for (const type of ['keydown', 'keypress', 'keyup']) host.addEventListener(type, (e) => e.stopPropagation());

    root.append(el('style', { textContent: PANEL_CSS }), dialog);
    document.documentElement.append(host);
    render();
    dialog.showModal();
  }

  GM_registerMenuCommand('Customize like emoji (Alt+Shift+E)', openPanel);
  addEventListener('keydown', (e) => {
    if (e.altKey && e.shiftKey && e.code === 'KeyE') openPanel();
  });
})();
