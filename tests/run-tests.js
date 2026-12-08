// Run with:  node tests/run-tests.js
const assert = require('assert');
['core/namespace', 'core/validation', 'core/metrics', 'algorithms/nonPreemptive',
  'algorithms/fcfs', 'algorithms/sjf', 'algorithms/priority', 'algorithms/roundRobin',
  'core/scheduler'].forEach(f => require('../js/' + f + '.js'));
const S = globalThis.Scheduler;
const datasets = require('./datasets.js');

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('PASS  ' + name); }
  catch (e) { failed++; console.log('FAIL  ' + name + '\n      ' + e.message.split('\n').join('\n      ')); }
}
const toProcesses = rows => rows.map((r, i) => ({ number: i + 1, id: 'P' + (i + 1), at: r[0], bt: r[1], priority: r[2] }));
const chart = segs => segs.map(s => (s.id || 'IDLE') + ' ' + s.start + '-' + s.end).join(', ');

// 1. Required datasets against hand-traced answers
for (const d of datasets) {
  for (const [algorithm, exp] of Object.entries(d.expected)) {
    test(d.name + ' / ' + algorithm, () => {
      const out = S.run(algorithm, toProcesses(d.rows), d.quantum);
      assert.strictEqual(chart(out.segments), exp.chart);
      assert.deepStrictEqual(out.results.map(r => r.ct), exp.ct);
      assert.deepStrictEqual(out.results.map(r => r.tat), exp.tat);
      assert.deepStrictEqual(out.results.map(r => r.wt), exp.wt);
      const t = out.totals;
      assert.deepStrictEqual({ twt: t.twt, awt: t.awt.toFixed(2), ttat: t.ttat, atat: t.atat.toFixed(2) }, exp.totals);
    });
  }
}

// 2. Rules from the guidelines
test('Ties: earlier arrival, then lower process ID (P2 before P10)', () => {
  const rows = Array.from({ length: 10 }, () => [0, 1, 1]);
  for (const a of ['FCFS', 'SJF', 'PRIORITY']) {
    assert.deepStrictEqual(S.run(a, toProcesses(rows)).segments.map(s => s.id), rows.map((_, i) => 'P' + (i + 1)));
  }
});
test('Decimal times add up without floating point noise', () => {
  const out = S.run('FCFS', toProcesses([[0, 0.1, 1], [0, 0.2, 1]]));
  assert.deepStrictEqual(out.results.map(r => r.ct), [0.1, 0.3]);
});

// 3. Input validation
const check = (row, tq, algorithm) => S.validate([row], algorithm || 'RR', tq === undefined ? '4' : tq).errors.map(e => e.field);
test('Valid input is accepted', () => assert.deepStrictEqual(check({ at: '0', bt: '2.5', priority: '1' }), []));
test('Negative or blank arrival time is rejected', () => {
  assert.deepStrictEqual(check({ at: '-1', bt: '2', priority: '1' }), ['at']);
  assert.deepStrictEqual(check({ at: '', bt: '2', priority: '1' }), ['at']);
});
test('Burst time must be greater than 0', () => {
  for (const bt of ['0', '-3', 'abc']) assert.deepStrictEqual(check({ at: '0', bt, priority: '1' }), ['bt']);
});
test('Priority must be a positive whole number', () => {
  for (const priority of ['0', '1.5', '-2', '']) assert.deepStrictEqual(check({ at: '0', bt: '1', priority }), ['priority']);
});
test('Time quantum must be a positive whole number, only for Round Robin', () => {
  const row = { at: '0', bt: '1', priority: '1' };
  for (const tq of ['0', '2.5', '', '-1']) assert.deepStrictEqual(check(row, tq), ['quantum']);
  assert.deepStrictEqual(check(row, '', 'FCFS'), []);
});
test('Empty process list is rejected', () => assert.strictEqual(S.validate([], 'FCFS', '').errors.length, 1));
test('Huge Round Robin schedules are refused instead of freezing the page', () => {
  assert.deepStrictEqual(check({ at: '0', bt: '10000', priority: '1' }, '1'), ['quantum']);
});

// 4. Random cross-check against a separate 1 ms tick-by-tick simulator
function tick(algorithm, ps, q) {
  const rem = ps.map(p => p.bt), ct = [], queue = [];
  let current = -1, used = 0;
  for (let t = 0; ct.filter(x => x !== undefined).length < ps.length; t++) {
    ps.forEach((p, i) => { if (p.at === t) queue.push(i); });
    if (algorithm === 'RR' && current >= 0 && used === q) { queue.push(current); current = -1; }
    if (current < 0 && queue.length) {
      const key = i => algorithm === 'SJF' ? ps[i].bt : algorithm === 'PRIORITY' ? ps[i].priority : 0;
      if (algorithm !== 'RR') queue.sort((a, b) => key(a) - key(b) || ps[a].at - ps[b].at || a - b);
      current = queue.shift(); used = 0;
    }
    if (current >= 0) { rem[current]--; used++; if (rem[current] === 0) { ct[current] = t + 1; current = -1; } }
  }
  return ct;
}
test('2000 random datasets agree with the tick-by-tick simulator', () => {
  let seed = 7; const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
  for (let k = 0; k < 2000; k++) {
    const ps = toProcesses(Array.from({ length: 1 + rnd(10) }, () => [rnd(30), 1 + rnd(12), 1 + rnd(4)]));
    const q = 1 + rnd(6);
    for (const a of ['FCFS', 'SJF', 'PRIORITY', 'RR']) {
      const out = S.run(a, ps, q);
      assert.deepStrictEqual(out.results.map(r => r.ct), tick(a, ps, q), a + ' ' + JSON.stringify({ ps, q }));
      let end = 0;
      for (const s of out.segments) { assert.strictEqual(s.start, end); assert(s.end > s.start); end = s.end; }
    }
  }
});

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
