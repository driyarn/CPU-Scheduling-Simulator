// Connects the page controls to the scheduler.
(function (S) {
  const SAMPLE = [[0, 15, 3], [1, 8, 2], [2, 6, 1], [3, 10, 4], [4, 12, 5], [6, 7, 2]];
  const FIELDS = ['at', 'bt', 'priority'];
  const NAMES = { at: 'arrival time (ms)', bt: 'burst time (ms)', priority: 'priority' };

  const $ = id => document.getElementById(id);
  const rows = $('process-rows');

  function addRow(values) {
    const tr = rows.insertRow();
    tr.insertCell(); // process ID, filled in by renumber()
    FIELDS.forEach(function (field, i) {
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = field === 'priority' ? 'numeric' : 'decimal';
      input.name = field;
      input.value = values ? values[i] : '';
      tr.insertCell().append(input);
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '✕';
    remove.className = 'remove-row';
    remove.addEventListener('click', () => removeRow(tr));
    tr.insertCell().append(remove);
    renumber();
  }

  function removeRow(tr) {
    if (rows.rows.length === 1) return;
    tr.remove();
    renumber();
    markOutdated();
  }

  // Process IDs are assigned automatically: P1, P2, P3, ...
  function renumber() {
    Array.from(rows.rows).forEach(function (tr, i) {
      const id = 'P' + (i + 1);
      tr.cells[0].textContent = id;
      FIELDS.forEach(f => tr.querySelector('[name=' + f + ']').setAttribute('aria-label', id + ' ' + NAMES[f]));
      const remove = tr.querySelector('.remove-row');
      remove.setAttribute('aria-label', 'Remove ' + id);
      remove.disabled = rows.rows.length === 1;
    });
    $('remove-process').disabled = rows.rows.length === 1;
    $('add-process').disabled = rows.rows.length >= S.LIMITS.maxProcesses;
  }

  function readRows() {
    return Array.from(rows.rows).map(function (tr) {
      const row = {};
      FIELDS.forEach(f => { row[f] = tr.querySelector('[name=' + f + ']').value; });
      return row;
    });
  }

  function clearErrors() {
    $('errors').hidden = true;
    document.querySelectorAll('.invalid').forEach(function (input) {
      input.classList.remove('invalid');
      input.removeAttribute('aria-invalid');
    });
  }

  function showErrors(errors) {
    const list = document.createElement('ul');
    errors.forEach(function (error) {
      const item = document.createElement('li');
      item.textContent = error.message;
      list.append(item);
      const input = error.field === 'quantum' ? $('quantum')
        : error.row !== null ? rows.rows[error.row].querySelector('[name=' + error.field + ']') : null;
      if (input) {
        input.classList.add('invalid');
        input.setAttribute('aria-invalid', 'true');
      }
    });
    const title = document.createElement('strong');
    title.textContent = 'Please fix the following:';
    $('errors').replaceChildren(title, list);
    $('errors').hidden = false;
  }

  // Old results are hidden so they can never be mistaken for the new inputs.
  function markOutdated() {
    if (!$('output').hidden) {
      $('output').hidden = true;
      $('notice').hidden = false;
    }
  }

  function hideOutput() {
    clearErrors();
    $('output').hidden = true;
    $('notice').hidden = true;
  }

  function simulate(event) {
    event.preventDefault();
    hideOutput();
    const algorithm = $('algorithm').value;
    const input = S.validate(readRows(), algorithm, $('quantum').value);
    if (input.errors.length > 0) return showErrors(input.errors);

    const out = S.run(algorithm, input.processes, input.quantum);
    $('algorithm-name').textContent = S.ALGORITHMS[algorithm] +
      (algorithm === 'RR' ? ' (TQ = ' + input.quantum + ' ms)' : '');
    $('output').hidden = false;
    S.renderGantt($('gantt'), out.segments);
    S.renderResults($('result-rows'), $('summary'), out.results, out.totals);
    $('queue-card').hidden = !out.queueLog;
    if (out.queueLog) S.renderQueue($('queue-rows'), out.queueLog);
  }

  function load(data) {
    rows.replaceChildren();
    data.forEach(addRow);
    hideOutput();
  }

  function toggleQuantum() {
    $('quantum-field').hidden = $('algorithm').value !== 'RR';
  }

  $('sim-form').addEventListener('submit', simulate);
  $('sim-form').addEventListener('input', markOutdated);
  $('algorithm').addEventListener('change', function () { toggleQuantum(); clearErrors(); markOutdated(); });
  $('add-process').addEventListener('click', function () { addRow(); markOutdated(); });
  $('remove-process').addEventListener('click', () => removeRow(rows.rows[rows.rows.length - 1]));
  $('reset').addEventListener('click', function () {
    $('algorithm').value = 'FCFS';
    $('quantum').value = '4';
    toggleQuantum();
    load(SAMPLE);
  });
  $('clear').addEventListener('click', function () { $('quantum').value = ''; load([null]); });

  load(SAMPLE);
  toggleQuantum(); // the browser may restore the selected algorithm on refresh
})(globalThis.Scheduler);
