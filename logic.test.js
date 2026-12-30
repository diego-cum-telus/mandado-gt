const test = require('node:test');
const assert = require('node:assert/strict');
const { advanceJobs } = require('./logic');

test('advanceJobs advances stage by 1', () => {
  const jobs = [
    { id: 1, stage: 0 },
    { id: 2, stage: 1 },
  ];
  const result = advanceJobs(jobs, 1);
  assert.equal(result[0].stage, 1);
  assert.equal(result[1].stage, 1);
});

test('advanceJobs does not advance beyond stage 2', () => {
  const jobs = [{ id: 1, stage: 2 }];
  const result = advanceJobs(jobs, 1);
  assert.equal(result[0].stage, 2);
});

test('advanceJobs handles non-existent ID', () => {
  const jobs = [{ id: 1, stage: 0 }];
  const result = advanceJobs(jobs, 999);
  assert.equal(result[0].stage, 0);
});

test('advanceJobs advances middle job in array', () => {
  const jobs = [
    { id: 1, stage: 0 },
    { id: 2, stage: 1 },
    { id: 3, stage: 0 },
  ];
  const result = advanceJobs(jobs, 2);
  assert.equal(result[0].stage, 0);
  assert.equal(result[1].stage, 2);
  assert.equal(result[2].stage, 0);
});
