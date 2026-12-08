// Input validation. Values arrive as the raw text typed by the user.
(function (S) {
  S.LIMITS = { maxProcesses: 50, maxTime: 10000, maxSegments: 2000 };

  const DECIMAL = /^\d+(\.\d{1,2})?$/; // 0, 7, 2.5, 3.25
  const WHOLE = /^\d+$/;

  // Returns { errors: [{ row, field, message }], processes, quantum }
  S.validate = function (rows, algorithm, quantumText) {
    const errors = [];
    const fail = (row, field, message) => errors.push({ row, field, message });

    if (rows.length === 0) fail(null, 'table', 'Add at least one process.');
    if (rows.length > S.LIMITS.maxProcesses) {
      fail(null, 'table', 'Use at most ' + S.LIMITS.maxProcesses + ' processes.');
    }

    const processes = rows.map(function (row, i) {
      const id = 'P' + (i + 1);
      const at = String(row.at).trim();
      const bt = String(row.bt).trim();
      const priority = String(row.priority).trim();
      const max = S.LIMITS.maxTime;

      if (!DECIMAL.test(at) || Number(at) > max) {
        fail(i, 'at', id + ': Arrival time must be from 0 to ' + max + ' ms (up to 2 decimals).');
      }
      if (!DECIMAL.test(bt) || Number(bt) <= 0 || Number(bt) > max) {
        fail(i, 'bt', id + ': Burst time must be more than 0 and at most ' + max + ' ms (up to 2 decimals).');
      }
      if (!WHOLE.test(priority) || Number(priority) < 1) {
        fail(i, 'priority', id + ': Priority must be a positive whole number.');
      }
      return { number: i + 1, id, at: Number(at), bt: Number(bt), priority: Number(priority) };
    });

    let quantum = null;
    if (algorithm === 'RR') {
      const text = String(quantumText).trim();
      quantum = Number(text);
      if (!WHOLE.test(text) || quantum < 1) {
        fail(null, 'quantum', 'Time quantum must be a positive whole number.');
      } else if (errors.length === 0) {
        const slices = processes.reduce((sum, p) => sum + Math.ceil(p.bt / quantum), 0);
        if (slices > S.LIMITS.maxSegments) {
          fail(null, 'quantum', 'This would create ' + slices + ' CPU segments. Use a larger time quantum.');
        }
      }
    }
    return { errors, processes, quantum };
  };
})(globalThis.Scheduler);
