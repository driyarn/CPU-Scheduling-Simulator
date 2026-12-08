// Single entry point: pick the algorithm, then compute the metrics.
(function (S) {
  S.ALGORITHMS = {
    FCFS: 'First Come, First Served',
    SJF: 'Shortest Job First (non-preemptive)',
    PRIORITY: 'Priority (non-preemptive)',
    RR: 'Round Robin'
  };

  S.run = function (algorithm, processes, quantum) {
    let segments;
    let queueLog = null;

    if (algorithm === 'FCFS') segments = S.fcfs(processes);
    else if (algorithm === 'SJF') segments = S.sjf(processes);
    else if (algorithm === 'PRIORITY') segments = S.priority(processes);
    else if (algorithm === 'RR') ({ segments, queueLog } = S.roundRobin(processes, quantum));
    else throw new Error('Unknown algorithm: ' + algorithm);

    return Object.assign({ segments, queueLog }, S.computeMetrics(processes, segments));
  };
})(globalThis.Scheduler);
