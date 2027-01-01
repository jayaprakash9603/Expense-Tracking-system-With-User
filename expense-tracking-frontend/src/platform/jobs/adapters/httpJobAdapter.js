/**
 * Job adapter backed by HttpPort.
 * 
 * @param {{ httpPort: import('../../http/httpPort').HttpPort }} deps
 * @returns {import('../jobPort').JobPort}
 */
export const createHttpJobAdapter = ({ httpPort }) => {
  return {
    createJob: async (type, payload, config = {}) => {
      const response = await httpPort.request({
        endpointId: "jobs.create",
        body: { type, payload },
        idempotencyKey: config.idempotencyKey,
      });
      return response.data;
    },

    listJobs: async (params) => {
      const response = await httpPort.request({
        endpointId: "jobs.list",
        query: params,
      });
      return response.data?.items || response.data;
    },

    getJobStatus: async (jobId) => {
      const response = await httpPort.request({
        endpointId: "jobs.status",
        pathParams: { jobId },
      });
      return response.data;
    },

    getJobResults: async (jobId) => {
      const response = await httpPort.request({
        endpointId: "jobs.results",
        pathParams: { jobId },
      });
      return response.data;
    },

    cancelJob: async (jobId) => {
      await httpPort.request({
        endpointId: "jobs.cancel",
        pathParams: { jobId },
      });
    },

    downloadArtifact: async (jobId) => {
      const response = await httpPort.request({
        endpointId: "jobs.artifact",
        pathParams: { jobId },
        responseType: "blob",
      });
      return response.data;
    },
  };
};
