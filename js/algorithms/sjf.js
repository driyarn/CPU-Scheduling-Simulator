// Shortest Job First (non-preemptive): the shortest burst time goes first.
(function (S) {
  S.sjf = function (processes) {
    return S.runNonPreemptive(processes, (a, b) => a.bt - b.bt);
  };
})(globalThis.Scheduler);
