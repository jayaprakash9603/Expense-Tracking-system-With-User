import { getContainer } from "../container";

/**
 * Thin service integration hooks for Redux/thunks to easily adopt the Job API
 * without rewriting their entire workflow.
 */

export const submitJob = async (type, payload, config = {}) => {
  const container = getContainer();
  const jobPort = container.getRepository("job");
  return jobPort.createJob(type, payload, config);
};

export const pollJobProgress = async (jobId) => {
  const container = getContainer();
  const jobPort = container.getRepository("job");
  return jobPort.getJobStatus(jobId);
};

export const fetchJobResults = async (jobId) => {
  const container = getContainer();
  const jobPort = container.getRepository("job");
  return jobPort.getJobResults(jobId);
};
