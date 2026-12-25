/* Time-sharing calendar.
   Each year is stored as a string with one digit per day:
   0 = blank, 1 = first parent, 2 = second parent, 3 = shared, 4 = other caregiver. */
(function () {
  'use strict';

  const KEY = 'dads-corner-timesharing';
  const MIN_YEAR = 1900;
  const MAX_YEAR = 9999;
  const DAY_MS = 86400000;
  const NAMED = [1, 2, 4]; // marks that visitors can name
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];

  // Who has each night, repeating every two weeks: A = goes first, B = the other parent.
  const PATTERNS = {
    week: 'AAAAAAABBBBBBB',
    223: 'AABBAAABBAABBB',
    2255: 'AABBAAAAABBBBB',
    weekend: 'AABBBBBBBBBBBB' // counted from the first Friday
  };

  const $ = function (id) { return document.getElementById(id); };
  const app = $('tc-app');
  const monthsEl = $('tc-months');

  const daysInYear = function (y) { return (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / DAY_MS; };
  const validYear = function (y) { return Number.isInteger(y) && y >= MIN_YEAR && y <= MAX_YEAR; };

  /* ---- Saved data ---- */
  function blankState() {
    return { names: { 1: '', 2: '', 4: '' }, year: new Date().getFullYear(), years: {} };
  }

  function load() {
    const state = blankState();
    try {
      const saved = JSON.parse(localStorage.getItem(KEY)) || {};
      NAMED.forEach(function (n) {
        state.names[n] = String((saved.names || {})[n] || '').slice(0, 30);
      });
      if (validYear(saved.year)) state.year = saved.year;
      Object.keys(saved.years || {}).forEach(function (y) {
        const marks = saved.years[y];
        if (validYear(Number(y)) && /^[0-4]+$/.test(marks) && marks.length === daysInYear(Number(y))) {
          state.years[y] = marks;
        }
      });
    } catch (e) { /* storage blocked or unreadable: start blank */ }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      $('tc-storage').textContent = 'this browser is not allowing data to be saved, so your calendar will be lost when you close the page. Print it to keep a copy. Nothing is sent to Dad\'s Corner.';
    }
  }

  let state = load();
  let dayButtons = [];
  let undoStack = [];
  let startChosen = false; // until the visitor picks a start date, it follows the year

  const marks = function () { return state.years[state.year] || '0'.repeat(daysInYear(state.year)); };
  const nameOf = function (n) { return state.names[n].trim() || (n === 4 ? 'Other caregiver' : 'Parent ' + n); };
  const markName = function (m) { return m === '0' ? 'blank' : m === '3' ? 'shared' : nameOf(Number(m)); };
  const brush = function () { return document.querySelector('input[name="tc-brush"]:checked').value; };

  function setAll(selector, text) {
    app.querySelectorAll(selector).forEach(function (el) { el.textContent = text; });
  }

  /* ---- Calendar ---- */
  function dateLabel(index) {
    const d = new Date(Date.UTC(state.year, 0, 1 + index));
    return WEEKDAYS[d.getUTCDay()] + ', ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate();
  }

  function paintDay(index, mark) {
    const btn = dayButtons[index];
    btn.className = 'tc-day' + (mark === '0' ? '' : ' tc-' + mark);
    btn.setAttribute('aria-label', dateLabel(index) + ': ' + markName(mark));
  }

  function buildCalendar() {
    monthsEl.textContent = '';
    dayButtons = [];
    MONTHS.forEach(function (name, m) {
      const month = document.createElement('div');
      month.className = 'tc-month';
      month.setAttribute('role', 'group');
      month.setAttribute('aria-label', name + ' ' + state.year);

      const title = document.createElement('h3');
      title.textContent = name;
      month.appendChild(title);

      const grid = document.createElement('div');
      grid.className = 'tc-grid';
      WEEKDAYS.forEach(function (w) {
        const head = document.createElement('span');
        head.className = 'tc-weekday';
        head.setAttribute('aria-hidden', 'true');
        head.textContent = w[0];
        grid.appendChild(head);
      });

      const firstWeekday = new Date(Date.UTC(state.year, m, 1)).getUTCDay();
      const length = new Date(Date.UTC(state.year, m + 1, 0)).getUTCDate();
      for (let d = 1; d <= length; d++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = d;
        btn.dataset.index = dayButtons.length;
        btn.tabIndex = dayButtons.length ? -1 : 0;
        if (d === 1) btn.style.gridColumnStart = firstWeekday + 1;
        dayButtons.push(btn);
        grid.appendChild(btn);
      }
      month.appendChild(grid);
      monthsEl.appendChild(month);
    });
  }

  /* ---- Results ---- */
  // Percentages to one decimal place, adjusted so they always add up to 100.0.
  function shares(values) {
    const total = values.reduce(function (a, b) { return a + b; }, 0);
    if (!total) return values.map(function () { return '–'; });
    const exact = values.map(function (v) { return v / total * 1000; });
    const tenths = exact.map(Math.floor);
    let left = 1000 - tenths.reduce(function (a, b) { return a + b; }, 0);
    exact.map(function (v, i) { return [v - tenths[i], i]; })
      .sort(function (a, b) { return b[0] - a[0]; })
      .forEach(function (r) { if (left > 0) { tenths[r[1]]++; left--; } });
    return tenths.map(function (t) { return (t / 10).toFixed(1) + '%'; });
  }

  function showResults() {
    const n = [0, 0, 0, 0, 0];
    for (const m of marks()) n[m]++;
    const total = daysInYear(state.year);
    const marked = total - n[0];
    const percents = shares([n[1], n[2], n[3], n[4]]);

    [1, 2, 3, 4].forEach(function (k) {
      if (k !== 3) setAll('[data-name="' + k + '"]', nameOf(k));
      setAll('[data-percent="' + k + '"]', percents[k - 1]);
      setAll('[data-count="' + k + '"]', n[k]);
    });
    $('tc-total-count').textContent = marked;
    $('tc-total-percent').textContent = marked ? '100%' : '–';
    $('tc-unmarked').textContent = n[0];
    $('tc-title-year').textContent = state.year;
    $('tc-basis').textContent = marked
      ? 'Shares are based on the ' + marked + ' marked days out of ' + total + ' in ' + state.year + '.'
      : 'Mark some days to see how the time is shared. ' + state.year + ' has ' + total + ' days.';
    drawPie([
      { mark: '1', days: n[1], label: nameOf(1) },
      { mark: '2', days: n[2], label: nameOf(2) },
      { mark: '3', days: n[3], label: 'Shared' },
      { mark: '4', days: n[4], label: nameOf(4) },
      { mark: 'blank', days: n[0], label: 'Blank' }
    ], total);
    $('tc-undo').disabled = !undoStack.length;
  }

  /* ---- 3D pie: tilted ellipse with a visible front edge ---- */
  function drawPie(slices, total) {
    const CX = 115, CY = 60, RX = 110, RY = 56, DEPTH = 24;
    const SYMBOLS = { 1: '●', 2: '▲', 3: '◆', 4: '■' };
    const svg = $('tc-pie');
    svg.textContent = '';
    const walls = [];
    const tops = [];

    const add = function (tag, attrs, parent) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      if (parent) parent.appendChild(el);
      return el;
    };
    // Points along the rim between two angles (0 = right, clockwise on screen).
    const rim = function (from, to, drop) {
      const steps = Math.max(1, Math.ceil((to - from) / 0.05));
      const points = [];
      for (let i = 0; i <= steps; i++) {
        const a = from + (to - from) * i / steps;
        points.push((CX + RX * Math.cos(a)).toFixed(2) + ',' + (CY + RY * Math.sin(a) + drop).toFixed(2));
      }
      return points;
    };

    let start = -Math.PI / 2;
    slices.forEach(function (slice) {
      if (!slice.days) return;
      const end = start + slice.days / total * 2 * Math.PI;
      const whole = slice.days === total;
      const group = add('g', { 'class': 'tc-slice-' + slice.mark });
      add('title', {}, group).textContent = slice.label + ': ' + slice.days + (slice.days === 1 ? ' day' : ' days');

      // The front edge of the pie runs from angle 0 to 180 degrees.
      const from = Math.max(start, 0);
      const to = Math.min(end, Math.PI);
      if (to > from) {
        const wall = group.cloneNode(true);
        const points = rim(from, to, 0).concat(rim(from, to, DEPTH).reverse()).join(' ');
        add('polygon', { points: points }, wall);
        add('polygon', { points: points, 'class': 'tc-shade' }, wall);
        walls.push(wall);
      }

      const centre = whole ? [] : [CX + ',' + CY];
      add('polygon', { points: centre.concat(rim(start, end, 0)).join(' ') }, group);
      if (SYMBOLS[slice.mark] && slice.days / total > 0.05) {
        const mid = (start + end) / 2;
        const reach = whole ? 0 : 0.65;
        add('text', { x: CX + RX * reach * Math.cos(mid), y: CY + RY * reach * Math.sin(mid) + 5 }, group)
          .textContent = SYMBOLS[slice.mark];
      }
      tops.push(group);
      start = end;
    });
    walls.concat(tops).forEach(function (el) { svg.appendChild(el); });
  }

  function render() {
    buildCalendar();
    const m = marks();
    dayButtons.forEach(function (btn, i) { paintDay(i, m[i]); });
    $('tc-year').value = state.year;
    $('tc-fill-year').textContent = state.year;
    $('tc-start').max = state.year + '-12-31';
    if (!startChosen) $('tc-start').value = defaultStart();
    $('tc-prev').disabled = state.year <= MIN_YEAR;
    $('tc-next').disabled = state.year >= MAX_YEAR;
    showResults();
  }

  /* ---- Changes ---- */
  function remember() {
    undoStack.push({ year: state.year, marks: marks() });
    if (undoStack.length > 100) undoStack.shift();
  }

  function setMark(index, mark) {
    const m = marks();
    if (m[index] === mark) return;
    state.years[state.year] = m.slice(0, index) + mark + m.slice(index + 1);
    paintDay(index, mark);
    showResults();
    $('tc-status').textContent = dateLabel(index) + ': ' + markName(mark);
  }

  function nextMark(index) {
    const b = brush();
    return b === 'cycle' ? String((Number(marks()[index]) + 1) % 5) : b;
  }

  function changeDay(index) {
    const mark = nextMark(index);
    if (marks()[index] !== mark) remember();
    setMark(index, mark);
    save();
    return mark;
  }

  /* ---- Schedule templates ---- */
  // The marks for the year shown, with the pattern filled in from the start date on.
  function fillPattern(pattern, first, start) {
    const nights = PATTERNS[pattern];
    const other = first === '1' ? '2' : '1';
    const newYear = Date.UTC(state.year, 0, 1);
    let anchor = start;
    if (pattern === 'weekend') anchor += (5 - new Date(start).getUTCDay() + 7) % 7 * DAY_MS;
    return Array.from(marks(), function (mark, i) {
      const day = newYear + i * DAY_MS;
      if (day < start) return mark;
      const n = Math.round((day - anchor) / DAY_MS);
      return nights[(n % 14 + 14) % 14] === 'A' ? first : other;
    }).join('');
  }

  // The Monday on or before January 1. Starting 2-2-3 or 2-2-5-5 midweek could
  // give one parent every weekend.
  function defaultStart() {
    const newYear = Date.UTC(state.year, 0, 1);
    const daysAfterMonday = (new Date(newYear).getUTCDay() + 6) % 7;
    return new Date(newYear - daysAfterMonday * DAY_MS).toISOString().slice(0, 10);
  }

  function patternChosen() { return document.querySelector('input[name="tc-pattern"]:checked').value; }

  function showPatternLabel() {
    $('tc-first-label').textContent = patternChosen() === 'weekend' ? 'Who has the weekends?' : 'Who goes first?';
  }

  $('tc-fill').addEventListener('change', function (e) {
    if (e.target.id === 'tc-start') startChosen = Boolean(e.target.value);
    showPatternLabel();
  });
  $('tc-fill').addEventListener('submit', function (e) {
    e.preventDefault();
    const start = Date.parse($('tc-start').value + 'T00:00:00Z');
    const before = marks();
    const after = fillPattern(patternChosen(), $('tc-first').value, start);
    if (after === before) return;
    const replaced = Array.from(before).filter(function (m, i) { return m !== '0' && m !== after[i]; }).length;
    if (replaced && !window.confirm('This will change ' + replaced + (replaced === 1 ? ' day' : ' days') + ' you already marked in ' + state.year + '. You can use Undo to go back. Continue?')) return;
    remember();
    state.years[state.year] = after;
    save();
    render();
    $('tc-status').textContent = state.year + ' filled with the schedule.';
  });

  function setYear(y) {
    if (!validYear(y)) { $('tc-year').value = state.year; return; }
    state.year = y;
    save();
    render();
  }

  const dayFrom = function (e) {
    const btn = e.target.closest && e.target.closest('.tc-day');
    return btn ? Number(btn.dataset.index) : -1;
  };

  // Mouse: press marks a day, dragging gives the same mark to the days it crosses.
  // Touch and keyboard use the plain click, so swiping still scrolls the page.
  let dragMark = null;
  let ignoreClick = false;

  monthsEl.addEventListener('pointerdown', function (e) {
    const index = dayFrom(e);
    if (e.pointerType !== 'mouse' || e.button !== 0 || index < 0) return;
    ignoreClick = true;
    dragMark = changeDay(index);
  });
  monthsEl.addEventListener('pointerover', function (e) {
    const index = dayFrom(e);
    if (dragMark === null || index < 0) return;
    if (!(e.buttons & 1)) { dragMark = null; return; }
    setMark(index, dragMark);
  });
  window.addEventListener('pointerup', function () {
    if (dragMark !== null) { dragMark = null; save(); }
    setTimeout(function () { ignoreClick = false; }, 0);
  });
  monthsEl.addEventListener('dragstart', function (e) { e.preventDefault(); });
  monthsEl.addEventListener('click', function (e) {
    const index = dayFrom(e);
    if (index >= 0 && !ignoreClick) changeDay(index);
  });

  // One tab stop for the whole calendar; arrow keys move between days.
  monthsEl.addEventListener('focusin', function (e) {
    const index = dayFrom(e);
    if (index < 0) return;
    dayButtons.forEach(function (btn, i) { btn.tabIndex = i === index ? 0 : -1; });
  });
  monthsEl.addEventListener('keydown', function (e) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const index = dayFrom(e);
    if (!step || index < 0) return;
    e.preventDefault();
    if (dayButtons[index + step]) dayButtons[index + step].focus();
  });

  NAMED.forEach(function (n) {
    $('tc-name-' + n).addEventListener('input', function () {
      state.names[n] = this.value;
      save();
      const m = marks();
      dayButtons.forEach(function (btn, i) { if (m[i] === String(n)) paintDay(i, m[i]); });
      showResults();
    });
  });

  $('tc-year').addEventListener('change', function () { setYear(Number(this.value)); });
  $('tc-prev').addEventListener('click', function () { setYear(state.year - 1); });
  $('tc-next').addEventListener('click', function () { setYear(state.year + 1); });
  $('tc-download').addEventListener('click', function () {
    const file = window.downloadTimesharingWorkbook({
      year: state.year,
      name: state.names[1],
      labels: [nameOf(1), nameOf(2), 'Shared', nameOf(4)],
      marks: marks()
    });
    $('tc-status').textContent = 'Downloading ' + file;
  });
  $('tc-print').addEventListener('click', function () { window.print(); });

  $('tc-undo').addEventListener('click', function () {
    const last = undoStack.pop();
    if (!last) return;
    state.years[last.year] = last.marks;
    setYear(last.year);
    $('tc-status').textContent = 'Last change undone';
  });
  $('tc-clear').addEventListener('click', function () {
    if (!/[1-4]/.test(marks())) return;
    remember();
    delete state.years[state.year];
    save();
    render();
    $('tc-status').textContent = state.year + ' cleared. Use Undo to bring it back.';
  });
  $('tc-erase').addEventListener('click', function () {
    if (!window.confirm('Erase all names and every year you have marked? This cannot be undone.')) return;
    try { localStorage.removeItem(KEY); } catch (e) { /* nothing was saved */ }
    state = blankState();
    undoStack = [];
    startChosen = false;
    showNames();
    render();
  });

  function showNames() {
    NAMED.forEach(function (n) { $('tc-name-' + n).value = state.names[n]; });
  }

  showNames();
  showPatternLabel();
  app.hidden = false;
  render();
}());
