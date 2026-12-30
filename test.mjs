import assert from 'node:assert/strict';
import { dayKey, fromKey, monthCells, monthsSince, yearDays, lastDays } from './src/dates.js';

assert.equal(dayKey(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
assert.equal(dayKey(fromKey('2027-01-01')), '2027-01-01');
// 1 Jan 2027 is a Friday: four blanks in a Monday-first grid.
assert.deepEqual(monthCells(2027, 0).slice(0, 5), [null, null, null, null, '2027-01-01']);
assert.equal(monthCells(2028, 1).filter(Boolean).length, 29);
assert.deepEqual(monthsSince('2026-12-30', new Date(2027, 0, 2)), [[2027, 0], [2026, 11]]);
assert.deepEqual(monthsSince(undefined, new Date(2027, 0, 2)), [[2027, 0]]);
assert.equal(yearDays(2027).length, 365);
assert.equal(yearDays(2028).at(-1), '2028-12-31');
assert.deepEqual(lastDays(3, new Date(2027, 0, 1)), ['2026-12-30', '2026-12-31', '2027-01-01']);
console.log('ok');
