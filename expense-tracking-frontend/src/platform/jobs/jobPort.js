/**
 * Job Port
 * Standard contract for the long-running async job API.
 * 
 * @typedef {Object} Job
 * @property {string} jobId
 * @property {string} status - PENDING, RUNNING, COMPLETED, FAILED, CANCELLED
 * @property {number} progress - 0-100
 * @property {string} [result] - Summary or short result text
 * @property {object} [error]
 * 
 * @typedef {Object} JobPort
 * @property {(type: string, payload: any, config?: { idempotencyKey?: string }) => Promise<Job>} createJob
 * @property {(params?: { type?: string, status?: string }) => Promise<Job[]>} listJobs
 * @property {(jobId: string) => Promise<Job>} getJobStatus
 * @property {(jobId: string) => Promise<any>} getJobResults
 * @property {(jobId: string) => Promise<void>} cancelJob
 * @property {(jobId: string) => Promise<Blob>} downloadArtifact
 */

export const assertJobPort = (candidate) => {
  if (!candidate || typeof candidate.createJob !== "function") {
    throw new Error("JobPort must implement createJob()");
  }
  return true;
};
