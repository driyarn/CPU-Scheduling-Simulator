// Shared loop for FCFS, SJF and Priority. They differ only in HOW the next
// process is picked, so each one passes in its own compare function.
(function (S) {
  S.runNonPreemptive = function (processes, compare) {
    const waiting = processes.slice(); // copy: never change the caller's list
    const segments = [];
    let time = 0;

    while (waiting.length > 0) {
      const ready = waiting.filter(p => p.at <= time);

      if (ready.length === 0) {
        // Nothing has arrived: the CPU is idle until the next arrival.
        const nextArrival = Math.min(...waiting.map(p => p.at));
        segments.push({ id: null, start: time, end: nextArrival });
        time = nextArrival;
        continue;
      }

      // Tie-breaking: earlier arrival time, then lower process number.
      ready.sort((a, b) => compare(a, b) || a.at - b.at || a.number - b.number);
      const next = ready[0];

      // Non-preemptive: once started it runs its whole burst.
      const end = S.round(time + next.bt);
      segments.push({ id: next.id, start: time, end });
      time = end;
      waiting.splice(waiting.indexOf(next), 1);
    }
    return segments;
  };
})(globalThis.Scheduler);
