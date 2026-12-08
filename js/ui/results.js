// Fills the results table, the summary and the Round Robin queue table.
(function (S) {
  function addRow(tbody, values) {
    const tr = tbody.insertRow();
    values.forEach(v => { tr.insertCell().textContent = v; });
  }

  S.renderResults = function (tbody, summary, results, totals) {
    const f = S.formatTime;
    tbody.replaceChildren();
    results.forEach(r => addRow(tbody, [r.id, f(r.at), f(r.bt), r.priority, f(r.ct), f(r.tat), f(r.wt)]));

    const n = results.length;
    const stats = [
      ['Total Waiting Time (TWT)', f(totals.twt) + ' ms'],
      ['Average Waiting Time (AWT) = TWT ÷ ' + n, totals.awt.toFixed(2) + ' ms'],
      ['Total Turnaround Time (TTAT)', f(totals.ttat) + ' ms'],
      ['Average Turnaround Time (ATAT) = TTAT ÷ ' + n, totals.atat.toFixed(2) + ' ms']
    ];
    summary.replaceChildren(...stats.map(function ([name, value]) {
      const box = document.createElement('div');
      box.className = 'stat';
      const label = document.createElement('span');
      label.textContent = name;
      const number = document.createElement('strong');
      number.textContent = value;
      box.append(label, number);
      return box;
    }));
  };

  S.renderQueue = function (tbody, queueLog) {
    const f = S.formatTime;
    tbody.replaceChildren();
    queueLog.forEach(function (step) {
      addRow(tbody, [f(step.start) + '–' + f(step.end), step.id, f(step.left), step.queue.join(', ') || '(empty)']);
    });
  };
})(globalThis.Scheduler);
