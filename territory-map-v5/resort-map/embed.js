const sameOrigin = location.origin;
const mode = document.documentElement.dataset.embed;
const embedded = (mode === '1' || mode === 'page') && window.parent !== window;
let lastHeight = 0;
let lastOpen;
let lastPlace;
let pending = false;

function send(type, data) {
  if (embedded) window.parent.postMessage({type, ...data}, sameOrigin);
}

function report(force = false) {
  if (!embedded) return;
  const dialog = document.querySelector('#detail');
  const place = dialog.open ? dialog.dataset.place : undefined;
  const overlay = document.querySelector('#atlas').classList.contains('full-view');
  if (force || overlay !== lastOpen || place !== lastPlace) {
    lastOpen = overlay;
    lastPlace = place;
    send('riverside:map-detail', {open: overlay, place});
  }
  if (overlay || document.fullscreenElement) return;
  const height = Math.ceil(document.querySelector('main').getBoundingClientRect().height);
  if (height > 0 && (force || height !== lastHeight)) {
    lastHeight = height;
    send('riverside:map-height', {height});
  }
}

function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    report();
  });
}

export function bindEmbed() {
  if (!embedded) return;
  const main = document.querySelector('main');
  new ResizeObserver(schedule).observe(main);
  const observer = new MutationObserver(schedule);
  observer.observe(document.querySelector('#detail'), {attributes: true, attributeFilter: ['open', 'data-place']});
  observer.observe(document.querySelector('#atlas'), {attributes: true, attributeFilter: ['class']});
  document.addEventListener('fullscreenchange', schedule);
  window.addEventListener('pageshow', () => report(true));
  window.addEventListener('message', event => {
    if (event.origin !== sameOrigin || event.source !== window.parent) return;
    if (event.data?.type === 'riverside:map-measure') report(true);
  });
  document.fonts.ready.then(schedule);
  report(true);
}
