// Round Robin (preemptive) with a FIFO ready queue.
(function (S) {
  S.roundRobin = function (processes, quantum) {
    // Processes that have not arrived yet, in arrival order.
    const future = processes.slice().sort((a, b) => a.at - b.at || a.number - b.number);
    const queue = [];
    const remaining = {};
    processes.forEach(p => { remaining[p.id] = p.bt; });

    const segments = [];
    const queueLog = []; // queue contents after each time slice, for display
    let time = 0;

    const admitArrivals = function () {
      while (future.length > 0 && future[0].at <= time) queue.push(future.shift());
    };

    admitArrivals();
    while (queue.length > 0 || future.length > 0) {
      if (queue.length === 0) {
        segments.push({ id: null, start: time, end: future[0].at });
        time = future[0].at;
        admitArrivals();
      }

      const current = queue.shift();
      const run = Math.min(quantum, remaining[current.id]);
      const start = time;
      time = S.round(time + run);
      remaining[current.id] = S.round(remaining[current.id] - run);
      segments.push({ id: current.id, start, end: time });

      // ORDER MATTERS: arrivals up to and including this moment join the queue
      // BEFORE the process whose quantum just expired is put back.
      admitArrivals();
      if (remaining[current.id] > 0) queue.push(current);

      queueLog.push({
        id: current.id, start, end: time, left: remaining[current.id],
        queue: queue.map(p => p.id)
      });
    }
    return { segments, queueLog };
  };
})(globalThis.Scheduler);
