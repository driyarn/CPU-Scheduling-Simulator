// The three required test datasets and their HAND-TRACED answers.
// Rows: [arrival, burst, priority]. ct/wt/tat are listed in P1..P6 order.
// chart: "P1 0-15" is a CPU segment, "IDLE 0-2" is an idle interval.
module.exports = [
  {
    name: 'Test 1 - Basic Scheduling',
    verify: 'Order, CT, WT, TAT, totals and averages for all four algorithms',
    quantum: 4,
    rows: [[0, 15, 3], [1, 8, 2], [2, 6, 1], [3, 10, 4], [4, 12, 5], [6, 7, 2]],
    expected: {
      FCFS: {
        chart: 'P1 0-15, P2 15-23, P3 23-29, P4 29-39, P5 39-51, P6 51-58',
        ct: [15, 23, 29, 39, 51, 58], tat: [15, 22, 27, 36, 47, 52], wt: [0, 14, 21, 26, 35, 45],
        totals: { twt: 141, awt: '23.50', ttat: 199, atat: '33.17' }
      },
      SJF: {
        chart: 'P1 0-15, P3 15-21, P6 21-28, P2 28-36, P4 36-46, P5 46-58',
        ct: [15, 36, 21, 46, 58, 28], tat: [15, 35, 19, 43, 54, 22], wt: [0, 27, 13, 33, 42, 15],
        totals: { twt: 130, awt: '21.67', ttat: 188, atat: '31.33' }
      },
      PRIORITY: {
        chart: 'P1 0-15, P3 15-21, P2 21-29, P6 29-36, P4 36-46, P5 46-58',
        ct: [15, 29, 21, 46, 58, 36], tat: [15, 28, 19, 43, 54, 30], wt: [0, 20, 13, 33, 42, 23],
        totals: { twt: 131, awt: '21.83', ttat: 189, atat: '31.50' }
      },
      RR: {
        chart: 'P1 0-4, P2 4-8, P3 8-12, P4 12-16, P5 16-20, P1 20-24, P6 24-28, P2 28-32, P3 32-34, P4 34-38, P5 38-42, P1 42-46, P6 46-49, P4 49-51, P5 51-55, P1 55-58',
        ct: [58, 32, 34, 51, 55, 49], tat: [58, 31, 32, 48, 51, 43], wt: [43, 23, 26, 38, 39, 36],
        totals: { twt: 205, awt: '34.17', ttat: 263, atat: '43.83' }
      }
    }
  },
  {
    name: 'Test 2 - CPU Idle Time',
    verify: 'Idle intervals (before the first arrival and between processes) and completion times',
    quantum: 4,
    rows: [[2, 5, 2], [3, 3, 1], [12, 4, 3], [13, 2, 1], [25, 6, 2], [26, 1, 1]],
    expected: (function () {
      // Only one process is ever waiting at each decision point, so the three
      // non-preemptive algorithms produce the same schedule for this dataset.
      const same = {
        chart: 'IDLE 0-2, P1 2-7, P2 7-10, IDLE 10-12, P3 12-16, P4 16-18, IDLE 18-25, P5 25-31, P6 31-32',
        ct: [7, 10, 16, 18, 31, 32], tat: [5, 7, 4, 5, 6, 6], wt: [0, 4, 0, 3, 0, 5],
        totals: { twt: 12, awt: '2.00', ttat: 33, atat: '5.50' }
      };
      return {
        FCFS: same, SJF: same, PRIORITY: same,
        RR: {
          chart: 'IDLE 0-2, P1 2-6, P2 6-9, P1 9-10, IDLE 10-12, P3 12-16, P4 16-18, IDLE 18-25, P5 25-29, P6 29-30, P5 30-32',
          ct: [10, 9, 16, 18, 32, 30], tat: [8, 6, 4, 5, 7, 4], wt: [3, 3, 0, 3, 1, 3],
          totals: { twt: 13, awt: '2.17', ttat: 34, atat: '5.67' }
        }
      };
    })()
  },
  {
    name: 'Test 3 - Round Robin (TQ = 4 ms)',
    verify: 'FIFO ready queue and requeueing, including arrivals exactly on a quantum boundary',
    quantum: 4,
    rows: [[0, 5, 2], [1, 4, 1], [4, 2, 3], [5, 8, 2], [8, 3, 1], [12, 6, 4]],
    expected: {
      RR: {
        chart: 'P1 0-4, P2 4-8, P3 8-10, P1 10-11, P4 11-15, P5 15-18, P6 18-22, P4 22-26, P6 26-28',
        ct: [11, 8, 10, 26, 18, 28], tat: [11, 7, 6, 21, 10, 16], wt: [6, 3, 4, 13, 7, 10],
        totals: { twt: 43, awt: '7.17', ttat: 71, atat: '11.83' }
      }
    }
  }
];
