import type { Job, JobStatus } from '../types/index.js';

const jobs = new Map<string, Job>();

export const jobService = {
  create(id: string, originalFilename: string): Job {
    const job: Job = {
      id,
      status: 'pending',
      originalFilename,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    jobs.set(id, job);
    return job;
  },

  get(id: string): Job | undefined {
    return jobs.get(id);
  },

  updateStatus(id: string, status: JobStatus, extra?: Partial<Job>): Job | undefined {
    const job = jobs.get(id);
    if (!job) return undefined;

    const updated: Job = {
      ...job,
      ...extra,
      status,
      updatedAt: new Date(),
    };
    jobs.set(id, updated);
    return updated;
  },

  setCompleted(
    id: string,
    vocalsPath: string,
    instrumentalPath: string
  ): Job | undefined {
    return jobService.updateStatus(id, 'completed', {
      vocalsPath,
      instrumentalPath,
    });
  },

  setFailed(id: string, error: string): Job | undefined {
    return jobService.updateStatus(id, 'failed', { error });
  },
};
