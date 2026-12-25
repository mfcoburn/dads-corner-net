/* Court prep checklist: deadline calculator and saved checkmarks.
   Dates are counted the way Florida Rule of General Practice and Judicial
   Administration 2.514 says to. Days are handled as UTC midnights. */
(function () {
  'use strict';

  const DAY_MS = 86400000;

  /* ---- Counting days ---- */
  // Holidays in section 110.117, Florida Statutes, on the day they are observed.
  function holidays(year) {
    const nth = function (month, weekday, n) {
      const first = new Date(Date.UTC(year, month, 1)).getUTCDay();
      return Date.UTC(year, month, 1 + (weekday - first + 7) % 7 + (n - 1) * 7);
    };
    const observed = function (y, month, day) {
      const t = Date.UTC(y, month, day);
      const weekday = new Date(t).getUTCDay();
      return weekday === 6 ? t - DAY_MS : weekday === 0 ? t + DAY_MS : t;
    };
    const lastOfMay = Date.UTC(year, 4, 31);
    const thanksgiving = nth(10, 4, 4);
    return [
      observed(year, 0, 1),
      observed(year + 1, 0, 1), // can fall on December 31 of this year
      nth(0, 1, 3),
      lastOfMay - (new Date(lastOfMay).getUTCDay() + 6) % 7 * DAY_MS,
      observed(year, 6, 4),
      nth(8, 1, 1),
      observed(year, 10, 11),
      thanksgiving,
      thanksgiving + DAY_MS,
      observed(year, 11, 25)
    ];
  }

  function isWorkday(t) {
    const d = new Date(t);
    return d.getUTCDay() % 6 !== 0 && !holidays(d.getUTCFullYear()).includes(t);
  }

  // Counts days forward from a date, or backward when days is negative.
  function countDays(start, days) {
    const step = days < 0 ? -DAY_MS : DAY_MS;
    const length = Math.abs(days);
    const toWorkday = function (t) {
      while (!isWorkday(t)) t += step;
      return t;
    };
    let t = toWorkday(start + step); // day 1
    if (length >= 7) return toWorkday(t + (length - 1) * step);
    for (let i = 1; i < length; i++) t = toWorkday(t + step);
    return t;
  }

  const app = document.getElementById('cp-app');
  const data = JSON.parse(document.getElementById('cp-data').textContent);
  const key = 'dads-corner-court-prep-' + app.dataset.state;
  const $ = function (id) { return document.getElementById(id); };
  const boxes = Array.from(app.querySelectorAll('.cp-list input'));
  const dates = Array.from(app.querySelectorAll('[data-event]'));

  /* ---- Saved data ---- */
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(key)) || {};
      boxes.forEach(function (box) { box.checked = (saved.done || []).includes(box.id); });
      dates.forEach(function (input) { input.value = (saved.dates || {})[input.dataset.event] || ''; });
    } catch (e) { /* storage blocked or unreadable: start blank */ }
  }

  function save() {
    const saved = { done: [], dates: {} };
    boxes.forEach(function (box) { if (box.checked) saved.done.push(box.id); });
    dates.forEach(function (input) { if (input.value) saved.dates[input.dataset.event] = input.value; });
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch (e) {
      $('cp-storage').textContent = 'this browser is not allowing data to be saved, so your dates and checkmarks will be lost when you close the page. Print it to keep a copy. Nothing is sent to Dad\'s Corner.';
    }
  }

  /* ---- Results ---- */
  function today() {
    const now = new Date();
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function when(days) {
    if (days === 0) return 'Today';
    if (days < 0) return 'Date has passed';
    return days === 1 ? 'Tomorrow' : 'In ' + days + ' days';
  }

  function add(parent, tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    parent.appendChild(el);
    return el;
  }

  function showResults() {
    const rows = [];
    data.events.forEach(function (event) {
      const input = $('cp-' + event.id);
      const start = input.value && input.validity.valid ? Date.parse(input.value + 'T00:00:00Z') : NaN;
      if (Number.isNaN(start)) return;
      event.results.forEach(function (result) {
        rows.push({ result: result, event: event, due: result.steps.reduce(countDays, start) });
      });
    });
    rows.sort(function (a, b) { return a.due - b.due; });

    const box = $('cp-results');
    box.textContent = '';
    if (!rows.length) return;
    const list = add(box, 'ol', '', 'cp-due');
    rows.forEach(function (row) {
      const left = Math.round((row.due - today()) / DAY_MS);
      const li = add(list, 'li', '', left < 0 ? 'cp-past' : left <= 7 ? 'cp-soon' : '');
      const date = add(li, 'p', '', 'cp-due-date');
      add(date, 'strong', new Date(row.due).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }));
      add(date, 'span', when(left));
      const text = add(li, 'div');
      const line = add(text, 'p', row.result.label + ' ');
      const rule = data.rules[row.result.rule];
      const link = add(line, 'a', rule.label, 'cp-rule');
      link.href = rule.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      add(link, 'span', ' (opens in a new tab)', 'visually-hidden');
      add(text, 'p', 'From: ' + row.event.label, 'cp-small');
      if (left < 0 && row.result.late) add(text, 'p', row.result.late, 'cp-late');
      if (row.result.note) add(text, 'p', row.result.note, 'cp-small');
    });
  }

  function showProgress() {
    const done = boxes.filter(function (box) { return box.checked; }).length;
    $('cp-progress').textContent = done + ' of ' + boxes.length + ' done';
  }

  boxes.forEach(function (box) {
    box.addEventListener('change', function () { save(); showProgress(); });
  });
  dates.forEach(function (input) {
    input.addEventListener('change', function () { save(); showResults(); });
  });
  $('cp-print').addEventListener('click', function () { window.print(); });
  $('cp-erase').addEventListener('click', function () {
    if (!window.confirm('Erase all your dates and checkmarks? This cannot be undone.')) return;
    try { localStorage.removeItem(key); } catch (e) { /* nothing was saved */ }
    boxes.forEach(function (box) { box.checked = false; });
    dates.forEach(function (input) { input.value = ''; });
    showResults();
    showProgress();
  });

  load();
  $('cp-deadlines').hidden = false;
  $('cp-bar').hidden = false;
  showResults();
  showProgress();
}());
