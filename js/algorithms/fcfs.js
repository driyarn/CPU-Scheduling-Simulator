// First Come, First Served: the earliest arrival goes first.
(function (S) {
  S.fcfs = function (processes) {
    return S.runNonPreemptive(processes, (a, b) => a.at - b.at);
  };
})(globalThis.Scheduler);
