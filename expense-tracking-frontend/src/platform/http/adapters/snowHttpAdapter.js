import { createAxiosHttpAdapter } from "./axiosHttpAdapter";

export const createSnowHttpAdapter = (options) =>
  createAxiosHttpAdapter({
    ...options,
    baseURL: options.baseURL,
  });
