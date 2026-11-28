/* Haddeer · pen-tool cursor
   - follows the site accent (saved in localStorage as "haddeer-accent")
   - rays appear over anything clickable, nib dips on press
   - native cursor stays on text fields, touch screens get nothing
   Optional before loading: window.PEN_CURSOR_EXCLUDE = el => boolean  (areas that use their own cursor) */
(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const KEY = 'haddeer-accent', FALLBACK = '#168fe4';
  let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
  const root = document.documentElement;
  root.style.setProperty('--pen', saved || getComputedStyle(root).getPropertyValue('--mark').trim() || FALLBACK);

  const css = document.createElement('style');
  css.textContent = `
    html.pen-on,html.pen-on *{cursor:none!important}
    html.pen-on input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),html.pen-on textarea,html.pen-on [contenteditable=true]{cursor:text!important}
    .pen-cursor{position:fixed;left:0;top:0;width:44px;height:44px;z-index:2147483000;pointer-events:none;opacity:0;transform:translate3d(-100px,-100px,0);transition:opacity .15s;will-change:transform}
    .pen-cursor.is-on{opacity:1}
    .pen-cursor svg{display:block;width:100%;height:100%;overflow:visible}
    .pen-cursor .pen-light{fill:color-mix(in srgb,var(--pen) 58%,#fff)}
    .pen-cursor .pen-nib{fill:var(--pen);stroke:#fff;stroke-width:22px;stroke-linejoin:round;paint-order:stroke}
    .pen-cursor .pen-body{transform-box:view-box;transform-origin:185px 185px;transition:transform .14s cubic-bezier(.22,1,.36,1)}
    .pen-cursor.is-down .pen-body{transform:scale(.86)}
    .pen-cursor .pen-rays{stroke:color-mix(in srgb,var(--pen) 58%,#fff);stroke-width:26px;stroke-linecap:round;fill:none;transform-box:view-box;transform-origin:185px 185px;transform:scale(.4);opacity:0;transition:transform .35s cubic-bezier(.34,1.45,.45,1),opacity .2s}
    .pen-cursor.is-hover .pen-rays{transform:scale(1);opacity:1}
    @media(prefers-reduced-motion:reduce){.pen-cursor,.pen-cursor *{transition:none!important}}`;
  document.head.appendChild(css);

  const el = document.createElement('div');
  el.className = 'pen-cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="0 0 512 512" focusable="false">
    <g class="pen-rays"><path d="M190 8 207 72M322 8 305 72M72 72l50 50M440 72l-50 50M8 188l64 19M8 323l64-20M72 440l50-50"/></g>
    <g class="pen-body">
      <path class="pen-nib" d="M185 185 420 240c6 1 9 4 10 10l15 108-80 82-120-20c-5-1-8-4-9-9Z"/>
      <path d="M192 192 332 332" stroke="#fff" stroke-width="16" stroke-linecap="round"/>
      <path class="pen-light" d="M432 378c5-5 13-5 18 0l56 56c5 5 5 13 0 18l-56 56c-5 5-13 5-18 0l-56-56c-5-5-5-13 0-18Z"/>
    </g></svg>`;
  document.body.appendChild(el);
  root.classList.add('pen-on');

  const HOT = 44 * 185 / 512; // nib tip sits on the pointer
  const CLICKABLE = 'a,button,[role=button],summary,label,select,.project-card,.canvas-project,[data-cursor=hover]';
  const TEXT = 'input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]),textarea,[contenteditable=true]';
  const exclude = typeof window.PEN_CURSOR_EXCLUDE === 'function' ? window.PEN_CURSOR_EXCLUDE : () => false;

  const syncLayer = () => { const open = [...document.querySelectorAll('dialog[open]')].pop(); const host = open || document.body; if (el.parentNode !== host) host.appendChild(el); };
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    syncLayer();
    el.style.transform = `translate3d(${e.clientX - HOT}px,${e.clientY - HOT}px,0)`;
    const t = e.target instanceof Element ? e.target : null;
    const hide = !t || exclude(t) || t.closest(TEXT);
    el.classList.toggle('is-on', !hide);
    el.classList.toggle('is-hover', !!(t && t.closest(CLICKABLE)));
  }, { passive: true });
  window.addEventListener('pointerdown', () => el.classList.add('is-down'), { passive: true });
  window.addEventListener('pointerup', () => el.classList.remove('is-down'), { passive: true });
  document.documentElement.addEventListener('pointerleave', () => el.classList.remove('is-on'));
  window.addEventListener('blur', () => el.classList.remove('is-on'));

  window.penCursor = {
    setColor(c) { root.style.setProperty('--pen', c); try { localStorage.setItem(KEY, c); } catch (e) {} }
  };
})();
