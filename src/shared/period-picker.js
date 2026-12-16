import { setPeriod, wholeYear, yearPeriod, ALL_TIME } from '../lib/period.js';

function option(value, text) {
  const node = document.createElement('option');
  node.value = value;
  node.textContent = text;
  return node;
}

function labelled(text, control) {
  const label = document.createElement('label');
  const name = document.createElement('span');
  name.textContent = text;
  label.append(name, control);
  return label;
}

function dateInput() {
  const input = document.createElement('input');
  input.type = 'date';
  input.min = '2000-01-01';
  input.max = '2099-12-31';
  return input;
}

// Builds the controls once; update() only adjusts values so focus is kept.
export function mountPeriodPicker(container) {
  const select = document.createElement('select');
  const from = dateInput();
  const to = dateInput();
  let optionsKey = '';

  container.classList.add('period');
  container.append(labelled('Period', select), labelled('From', from), labelled('To', to));

  select.addEventListener('change', () => {
    if (select.value === 'custom') return;
    setPeriod(select.value === 'all' ? ALL_TIME : yearPeriod(select.value));
  });
  const onDate = (edited, other) => () => {
    if (!edited.validity.valid) return;
    if (from.value && to.value && from.value > to.value) other.value = edited.value;
    setPeriod({ from: from.value || null, to: to.value || null });
  };
  from.addEventListener('change', onDate(from, to));
  to.addEventListener('change', onDate(to, from));

  return function update({ period, years }) {
    const year = wholeYear(period);
    const all = !period.from && !period.to;
    const listed = year && !years.includes(year) ? [...years, year].sort().reverse() : years;
    const custom = !year && !all;
    const key = [...listed, custom].join();
    if (key !== optionsKey) {
      optionsKey = key;
      select.replaceChildren(
        option('all', 'All time'),
        ...listed.map((y) => option(y, y)),
        ...(custom ? [option('custom', 'Custom range')] : [])
      );
    }
    select.value = all ? 'all' : (year ?? 'custom');
    if (from.value !== (period.from ?? '')) from.value = period.from ?? '';
    if (to.value !== (period.to ?? '')) to.value = period.to ?? '';
  };
}
