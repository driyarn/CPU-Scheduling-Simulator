// Priority (non-preemptive): the smallest priority number goes first (1 = highest).
(function (S) {
  S.priority = function (processes) {
    return S.runNonPreemptive(processes, (a, b) => a.priority - b.priority);
  };
})(globalThis.Scheduler);
