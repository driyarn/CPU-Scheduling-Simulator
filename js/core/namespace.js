// Every file adds its functions to one shared object called "Scheduler".
// Plain scripts (no modules) let index.html run by double-clicking it.
globalThis.Scheduler = globalThis.Scheduler || {};

// Rounds to 2 decimals so that 0.1 + 0.2 gives 0.3, not 0.30000000000000004.
Scheduler.round = function (value) {
  return Math.round(value * 100) / 100;
};
