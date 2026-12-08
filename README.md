# CPU Scheduling Simulator (COSC80 Final Project)

Simulates FCFS, SJF (non-preemptive), Priority (non-preemptive) and Round Robin.

## Run it
Open `index.html` in a modern browser. No installation, server or internet needed.

## Run the tests
Requires Node.js: `node tests/run-tests.js`

## Folders
    index.html            page layout
    css/styles.css        styling
    js/core/              validation, metrics, algorithm dispatcher
    js/algorithms/        FCFS, SJF, Priority, Round Robin
    js/ui/                process table, Gantt chart, result tables
    tests/                three required datasets (hand-traced answers) and checks

## Rules used
- Priority 1 is the highest.
- Ties (FCFS, SJF, Priority): earlier arrival time, then lower process ID.
- Round Robin: arrivals at a quantum boundary join the queue before the expired process.
- Limits: 50 processes, times up to 10000 ms with up to 2 decimals, 2000 RR segments.
