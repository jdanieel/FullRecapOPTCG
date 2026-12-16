import { getResults, onResultsChange } from '../lib/drops.js';
import { ALL_TIME, periodLabel, periodSlug } from '../lib/period.js';
import { mountPeriodPicker } from '../shared/period-picker.js';
import { TYPE_LABEL } from '../lib/stats.js';
import { renderCard, describeCard, cropBackground } from './render-card.js';

const DOWNLOAD_URL_LIFETIME_MS = 10000;

const canvas = document.getElementById('card-canvas');
const nameInput = document.getElementById('card-name');
const downloadButton = document.getElementById('download-png');
const copyButton = document.getElementById('copy-image');
const statusLine = document.getElementById('export-status');

const fileInput = document.getElementById('background-file');
const choose = document.getElementById('choose-background');
const reset = document.getElementById('reset-background');
let background = null;
const typeSelect = document.getElementById('card-type');
let recap = null;
// My stats opens the card with ?type=... to keep the type selected there.
let type = new URLSearchParams(location.search).get('type') ?? 'all';
let shown = [];
let nameEdited = false;
let latestRender = Promise.resolve();

const updatePicker = mountPeriodPicker(document.getElementById('period'));

function period() {
  return recap?.period ?? ALL_TIME;
}

function fileName() {
  return `recap-${periodSlug(period())}${type === 'all' ? '' : '-' + type}.png`;
}

function cardLabel() {
  const label = periodLabel(period());
  return type === 'all' ? label : `${label} · ${TYPE_LABEL[type]}`;
}

// Lists only types with events in the period; falls back to all if the chosen one has none.
function applyType() {
  const events = recap?.events ?? [];
  const types = Object.keys(TYPE_LABEL).filter((key) => events.some((event) => event.type === key));
  if (!types.includes(type)) type = 'all';
  typeSelect.replaceChildren(
    ...['all', ...types].map((key) => new Option(key === 'all' ? 'All events' : TYPE_LABEL[key], key))
  );
  typeSelect.value = type;
  shown = type === 'all' ? events : events.filter((event) => event.type === type);
}

function render() {
  const input = { playerName: nameInput.value, label: cardLabel(), events: shown, background };
  canvas.setAttribute('aria-label', describeCard(input));
  latestRender = renderCard(canvas, input);
}

function applyRecap(next) {
  recap = next ?? null;
  updatePicker({ period: period(), years: recap?.years ?? [] });
  applyType();
  if (!nameEdited) nameInput.value = recap?.playerName ?? '';
  render();
}

function showStatus(kind, text) {
  const icon = document
    .getElementById(kind === 'done' ? 'icon-done' : 'icon-problem')
    .content.cloneNode(true);
  const message = document.createElement('span');
  message.textContent = text;
  statusLine.dataset.kind = kind;
  statusLine.replaceChildren(icon, message);
}

function clearStatus() {
  delete statusLine.dataset.kind;
  statusLine.replaceChildren();
}

async function cardBlob() {
  await latestRender;
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The card could not be encoded as a PNG.'))),
      'image/png'
    );
  });
}

async function downloadCard() {
  clearStatus();
  try {
    const url = URL.createObjectURL(await cardBlob());
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName();
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_URL_LIFETIME_MS);
    showStatus('done', `Saved ${fileName()}`);
  } catch (error) {
    console.warn(error);
    showStatus('problem', 'Couldn’t make the PNG. Try again.');
  }
}

async function copyCard() {
  clearStatus();
  try {
    const blob = await cardBlob();
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showStatus('done', 'Copied to clipboard');
  } catch (error) {
    console.warn(error);
    showStatus('problem', 'Couldn’t copy the image. Use Download PNG instead.');
  }
}

function setBackground(next) {
  background?.close();
  background = next;
  reset.disabled = !next;
  choose.textContent = next ? 'Change background' : 'Choose background';
  clearStatus();
  render();
}

choose.addEventListener('click', () => fileInput.click());
reset.addEventListener('click', () => setBackground(null));
fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  fileInput.value = '';
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    showStatus('problem', 'Choose a JPG, PNG or WebP image.');
    return;
  }
  choose.disabled = reset.disabled = copyButton.disabled = downloadButton.disabled = true;
  statusLine.textContent = 'Loading background…';
  let source;
  try {
    source = await createImageBitmap(file);
    setBackground(cropBackground(source));
  } catch {
    showStatus('problem', 'Could not open that image. Try a smaller JPG, PNG or WebP.');
  } finally {
    source?.close();
    choose.disabled = copyButton.disabled = downloadButton.disabled = false;
    reset.disabled = !background;
  }
});

typeSelect.addEventListener('change', () => {
  type = typeSelect.value;
  applyType();
  clearStatus();
  render();
});
nameInput.addEventListener('input', () => {
  nameEdited = true;
  clearStatus();
  render();
});
downloadButton.addEventListener('click', downloadCard);
copyButton.addEventListener('click', copyCard);
onResultsChange(applyRecap);
applyRecap(await getResults());
