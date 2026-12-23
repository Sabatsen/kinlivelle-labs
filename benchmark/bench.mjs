import { isDeepStrictEqual } from 'node:util';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fixtures } from './fixtures.mjs';
import { step } from './reference.mjs';
import { broken, faults } from './broken.mjs';

const [mode = 'self-test', input = '20261223'] = process.argv.slice(2);
const seed = Number(input);
if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
  console.error('Expected unsigned 32-bit seed');
  process.exit(2);
}
const cases = fixtures(seed);
const roundTrip = x => JSON.parse(JSON.stringify(x));

function score(candidate) {
  let state = null;
  const failures = [];
  for (const row of cases) {
    try {
      if (row.restart) state = roundTrip(state);
      const result = candidate(state, structuredClone(row.event));
      state = result.state;
      if (!isDeepStrictEqual(result.view, row.expected)) failures.push(row.label);
    } catch {
      failures.push(row.label);
      return { passed: cases.indexOf(row) + 1 - failures.length, failures, aborted: true };
    }
  }
  return { passed: cases.length - failures.length, failures, aborted: false };
}

console.log('VOYAGER-BENCH-01 seed=' + seed + ' checkpoints=' + cases.length);
if (mode === 'self-test') {
  const baseline = score(step);
  const repeat = isDeepStrictEqual(cases, fixtures(seed)) && isDeepStrictEqual(baseline, score(step));
  console.log('reference=' + baseline.passed + '/' + cases.length + ' repeat=' + repeat);
  let detected = 0;
  for (const [name, expected, corrupt] of faults) {
    const result = score(broken(corrupt));
    const hit = !result.aborted && result.failures[0] === expected;
    if (hit) detected++;
    console.log(name + ' first=' + (result.failures[0] ?? 'none') + ' expected=' + hit);
  }
  const ok = cases.length === 24 && baseline.passed === 24 && repeat && detected === faults.length;
  console.log('faults=' + detected + '/' + faults.length + ' self-test=' + (ok ? 'PASS' : 'FAIL'));
  process.exitCode = ok ? 0 : 1;
} else {
  try {
    const candidate = await import(pathToFileURL(resolve(mode)).href);
    if (typeof candidate.step !== 'function') throw new Error();
    const result = score(candidate.step);
    console.log('candidate=' + result.passed + '/' + cases.length + ' aborted=' + result.aborted);
    console.log('failed=' + (result.failures.join(',') || 'none'));
    process.exitCode = result.passed === cases.length ? 0 : 1;
  } catch {
    console.error('Candidate could not be loaded');
    process.exitCode = 2;
  }
}
