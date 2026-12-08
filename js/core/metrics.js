// CT comes straight from the Gantt chart, so the table always agrees with it.
(function (S) {
  S.computeMetrics = function (processes, segments) {
    const completion = {};
    // Later segments overwrite earlier ones, leaving each process's finish time.
    segments.forEach(function (s) {
      if (s.id) completion[s.id] = s.end;
    });

    const results = processes.map(function (p) {
      const ct = completion[p.id];
      const tat = S.round(ct - p.at); // TAT = CT - AT
      const wt = S.round(tat - p.bt); // WT  = TAT - BT
      return { id: p.id, at: p.at, bt: p.bt, priority: p.priority, ct, tat, wt };
    });

    const twt = S.round(results.reduce((sum, r) => sum + r.wt, 0));
    const ttat = S.round(results.reduce((sum, r) => sum + r.tat, 0));
    const n = results.length;

    return { results, totals: { twt, awt: twt / n, ttat, atat: ttat / n } };
  };
})(globalThis.Scheduler);
