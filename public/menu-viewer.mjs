import { getDocument, GlobalWorkerOptions } from './pdfjs/pdf.min.mjs';

const request = new URLSearchParams(location.search);
const menu = request.get('menu');
const requestedPage = Number(request.get('page'));
const toolbar = document.querySelector('.toolbar');
const status = document.querySelector('#status');
const stage = document.querySelector('#stage');
const image = document.querySelector('#page-image');
const text = document.querySelector('#page-text');
const pageSelect = document.querySelector('#page');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const zoomOut = document.querySelector('#zoom-out');
const zoomIn = document.querySelector('#zoom-in');
const fit = document.querySelector('#fit');
const retry = document.querySelector('#retry');
const zoomLevels = [1, 1.35, 1.8, 2.4, 3.2];
const pdfAssets = new URL('./pdfjs/', import.meta.url);
GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.mjs', pdfAssets).href;

let loading;
let pdf;
let pageNumber = 1;
let zoom = 0;
let revision = 0;
let renderTask;
let lastWidth;

function updateControls() {
  pageSelect.value = String(pageNumber);
  previous.disabled = pageNumber === 1;
  next.disabled = pageNumber === pdf.numPages;
  zoomOut.disabled = fit.disabled = zoom === 0;
  zoomIn.disabled = zoom === zoomLevels.length - 1;
}

async function paint() {
  if (!pdf) return;
  const activeRender = ++revision;
  renderTask?.cancel();
  updateControls();
  lastWidth = stage.clientWidth;
  try {
    const page = await pdf.getPage(pageNumber);
    if (activeRender !== revision) return;
    const fitWidth = Math.max(1, lastWidth - 13);
    const original = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: fitWidth * zoomLevels[zoom] / original.width });
    const density = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(12_000_000 / (viewport.width * viewport.height)));
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = Math.max(1, Math.round(viewport.width * density));
    canvas.height = Math.max(1, Math.round(viewport.height * density));
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    renderTask = page.render({ canvas, viewport, transform: [density, 0, 0, density, 0, 0] });
    await renderTask.promise;
    if (activeRender !== revision) return;
    image.replaceChildren(canvas);
    status.textContent = '';
    retry.hidden = true;

    const content = await page.getTextContent().catch(() => null);
    if (activeRender === revision) {
      text.textContent = content?.items.map(item => item.str || '').join(' ').trim() || 'Ask EatAnmol Assistant about this menu in chat.';
    }
  } catch (error) {
    if (activeRender !== revision || error.name === 'RenderingCancelledException') return;
    status.textContent = 'This page could not load. Try again or ask about the menu in chat.';
    retry.hidden = false;
  }
}

function goTo(number) {
  pageNumber = number;
  stage.scrollTop = 0;
  text.textContent = '';
  image.replaceChildren();
  status.textContent = `Loading page ${number}…`;
  paint();
}

function changeZoom(level) {
  zoom = level;
  if (zoom === 0) stage.scrollLeft = 0;
  paint();
}

async function openMenu() {
  if (!menu || !/^[a-z-]{1,30}$/.test(menu)) {
    status.textContent = 'Choose a menu to view it here.';
    return;
  }
  try {
    loading = getDocument({
      url: new URL(`menu-pdf/${menu}.pdf`, import.meta.url).href,
      cMapUrl: new URL('cmaps/', pdfAssets).href,
      standardFontDataUrl: new URL('standard_fonts/', pdfAssets).href,
      wasmUrl: new URL('wasm/', pdfAssets).href,
      iccUrl: new URL('iccs/', pdfAssets).href
    });
    pdf = await loading.promise;
    if (Number.isSafeInteger(requestedPage) && requestedPage > 0) pageNumber = Math.min(requestedPage, pdf.numPages);
    for (let i = 1; i <= pdf.numPages; i++) {
      pageSelect.add(new Option(`${i} of ${pdf.numPages}`, String(i)));
    }
    toolbar.hidden = false;
    await paint();
  } catch {
    status.textContent = 'The menu could not load. Try again or ask about it in chat.';
    retry.hidden = false;
  }
}

previous.addEventListener('click', () => goTo(pageNumber - 1));
next.addEventListener('click', () => goTo(pageNumber + 1));
pageSelect.addEventListener('change', () => goTo(Number(pageSelect.value)));
fit.addEventListener('click', () => changeZoom(0));
zoomOut.addEventListener('click', () => changeZoom(zoom - 1));
zoomIn.addEventListener('click', () => changeZoom(zoom + 1));
retry.addEventListener('click', () => pdf ? paint() : location.reload());
new ResizeObserver(() => {
  if (stage.clientWidth > 0 && stage.clientWidth !== lastWidth) paint();
}).observe(stage);
window.addEventListener('pagehide', event => {
  if (!event.persisted) loading?.destroy().catch(() => {});
});
openMenu();
