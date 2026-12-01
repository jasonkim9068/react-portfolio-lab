import test from 'node:test';
import assert from 'node:assert/strict';
import { JOBS, parseTime, validateAssignment } from './model.mjs';

const urgent = JOBS.find(job => job.id === 'FS-1045');

test('accepts a matching technician and preserves the visit duration', () => {
  const result = validateAssignment(JOBS, urgent, 'mi', parseTime('10:00'));
  assert.equal(result.job.status, 'Assigned');
  assert.equal(result.job.tech, 'mi');
  assert.equal(result.job.end, 660);
  assert.equal(urgent.status, 'Queued');
});

test('rejects overlapping appointments but permits a shared endpoint', () => {
  assert.match(validateAssignment(JOBS, urgent, 'mi', parseTime('12:30')).error, /FS-1046/);
  assert.ok(validateAssignment(JOBS, urgent, 'mi', parseTime('14:00')).job);
});

test('rejects skill mismatches, invalid times, and visits outside the shift', () => {
  assert.match(validateAssignment(JOBS, urgent, 'ro', parseTime('10:00')).error, /matching skill/);
  assert.match(validateAssignment(JOBS, urgent, 'mi', parseTime('10:60')).error, /inside the/);
  assert.match(validateAssignment(JOBS, urgent, 'mi', parseTime('15:30')).error, /inside the/);
});

test('does not reschedule a job after arrival or completion', () => {
  for (const status of ['On site', 'Done']) {
    assert.match(validateAssignment(JOBS, { ...urgent, status }, 'mi', 600).error, /Only queued or assigned/);
  }
});
