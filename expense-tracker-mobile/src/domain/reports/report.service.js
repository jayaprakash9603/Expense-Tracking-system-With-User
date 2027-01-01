import { reportApi } from "@/infrastructure/api";

async function generate(payload) {
  return reportApi.generate(payload);
}

async function history(params) {
  return reportApi.getHistory(params);
}

export const reportService = {
  generate,
  history,
  getById: reportApi.getById,
  remove: reportApi.delete,
  download: reportApi.download,
};

export default reportService;
