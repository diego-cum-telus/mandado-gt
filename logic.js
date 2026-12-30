function advanceJobs(jobs, id) {
  return jobs.map((j) => (j.id === id ? { ...j, stage: Math.min(2, j.stage + 1) } : j));
}
module.exports = { advanceJobs };
