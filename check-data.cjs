// Run with Node.js from the repository root. No network or packages required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = file => fs.readFileSync(file, 'utf8').trim();
const parseArray = (file, name) => {
  const source = read(file).split('const ' + name + ' = ')[1];
  return JSON.parse(source.slice(0, source.indexOf('];') + 1));
};
const series = parseArray('data.js', 'series');
const full = parseArray('frontier.js', 'frontier');
const efforts = ['Low','Medium','High','Xhigh','Max'];
const charts = [
  ['FrontierCode 2.0 Main', 'percent'],
  ['AA Intelligence Index v5.1', 'index'],
  ['Computational materials science', 'points']
];
const launch = charts.flatMap(([name, unit], i) =>
  Object.entries(series[i]).flatMap(([model, points]) =>
    points.map(([score, cost], j) => [name, model, efforts[j], score, unit, cost])));
function compare(file, rows, numeric, offset) {
  // These exports have six simple fields. Reject any format change for review.
  const csv = read(file).split(/\r?\n/).slice(1).map(line => {
    const fields = line.split(',');
    assert.equal(fields.length, 6, line);
    assert(fields.every(x => x.trim() && !/^[=+@-]/.test(x)), line);
    return fields.map((v,i) => numeric.includes(i) ? Number(v) : v);
  });
  const sort = (a,b) => JSON.stringify(a).localeCompare(JSON.stringify(b));
  assert.deepEqual(csv.sort(sort), rows.sort(sort), file + ' differs from chart data');
  const keys = new Set();
  for (const row of rows) {
    const key = JSON.stringify(row.slice(0, offset + 2));
    assert(!keys.has(key), 'Duplicate ' + key);
    keys.add(key);
    const labels = offset ? efforts : [...efforts, 'Minimal', 'Na', 'None'];
    assert(labels.includes(row[offset + 1]), key);
    const score = row[numeric[0]], cost = row[numeric[1]];
    assert(score >= 0 && score <= 70, 'Review score axis for ' + key);
    assert(Number.isFinite(cost) && cost > 0, key);
  }
  console.log(file, rows.length, 'rows match');
}
compare('benchmarks.csv', launch, [3,5], 1);
compare('frontier.csv', full, [2,3,4,5], 0);
const estimates = read('opencode.csv').split(/\r?\n/).slice(1).map(line => line.split(','));
const lastDate = estimates.at(-1)[0];
const pairs = new Set();
for (const [date, model, go, plus, source] of estimates) {
  assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
  assert(date <= lastDate && model && !pairs.has(date + model));
  pairs.add(date + model);
  assert.match(go, /^[1-9]\d*$/);
  assert.match(plus, /^[1-9]\d*$/);
  assert.equal(source, 'https://opencode.ai/go');
}
const latestGo = estimates.filter(r => r[0] === lastDate).map(([, name, go, plus]) => [name, +go, +plus]);
assert.deepEqual(parseArray('plans.js', 'goEstimates'), latestGo);
console.log('opencode.csv', latestGo.length, 'current estimates match');
for (const plan of ['monthly100', 'monthly20']) {
  const readings = parseArray('app.js', plan);
  const seen = new Set();
  for (const [name, effort, session, week, duration] of readings) {
    assert(name && efforts.includes(effort) && !seen.has(name + effort));
    seen.add(name + effort);
    for (const value of [session, week]) assert.match(value, /^(?:No cap|<1%|\d+(?:\.\d+)?%)$/);
    assert.match(duration, /^\d+m [0-5]\ds$/);
  }
  console.log(plan, seen.size, 'unique meter rows');
}
