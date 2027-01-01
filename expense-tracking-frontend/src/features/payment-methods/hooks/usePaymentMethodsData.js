import { useState, useEffect, useCallback } from "react";
import { fetchPaymentMethods } from "../../../utils/api/Api";
import { buildReportParams } from "../../../utils/data/reportParams";
import {
  normalizePaymentMethodData,
  applyFriendlyLabels,
} from "../../../utils/data/dataTransformers";

export default function usePaymentMethodsData({
  timeframe = "month",
  flowType = "outflow",
  refreshTrigger,
  useFriendlyLabels = true,
  skip = false,
} = {}) {
  const [data, setData] = useState(null);
  const [rawData, setRawData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const buildParams = useCallback(() => {
    const params = {};
    const fmt = (d) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}-${m}-${day}`;
    };
    const now = new Date();

    let reportFlow = flowType;
    if (flowType === "loss") reportFlow = "outflow";
    else if (flowType === "gain") reportFlow = "inflow";
    else if (!flowType) reportFlow = "all";

    if (timeframe === "last_month") {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const end = new Date(now.getFullYear(), now.getMonth(), 0);
      params.fromDate = fmt(start);
      params.toDate = fmt(end);
    } else if (timeframe === "last_3_months" || timeframe === "last_3") {
      const end = now;
      const start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      params.fromDate = fmt(start);
      params.toDate = fmt(end);
    } else if (timeframe === "this_month" || timeframe === "month") {
      Object.assign(
        params,
        buildReportParams({ timeframe: "month", flowType: reportFlow })
      );
    } else if (timeframe === "this_week" || timeframe === "week") {
      Object.assign(
        params,
        buildReportParams({ timeframe: "week", flowType: reportFlow })
      );
    } else if (timeframe === "this_year" || timeframe === "year") {
      Object.assign(
        params,
        buildReportParams({ timeframe: "year", flowType: reportFlow })
      );
    } else if (timeframe === "last_year") {
      Object.assign(
        params,
        buildReportParams({ timeframe: "last_year", flowType: reportFlow })
      );
    } else if (timeframe === "all_time") {
      Object.assign(
        params,
        buildReportParams({ timeframe: "all_time", flowType: reportFlow })
      );
    } else {

      try {
        Object.assign(
          params,
          buildReportParams({ timeframe, flowType: reportFlow })
        );
      } catch (err) {

      }
    }

    if (reportFlow === "inflow") params.type = "gain";
    if (reportFlow === "outflow") params.type = "loss";
    if (reportFlow && reportFlow !== "all") params.flowType = reportFlow;

    return params;
  }, [timeframe, flowType]);

  useEffect(() => {

    if (skip) {
      setData(null);
      setRawData(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const params = buildParams();
        const res = await fetchPaymentMethods(params, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setRawData(res);

        let normalized = normalizePaymentMethodData(res);

        if (normalized && useFriendlyLabels) {
          normalized = applyFriendlyLabels(normalized);
        }

        setData(normalized);
      } catch (e) {
        if (!controller.signal.aborted) {
          console.error("Payment methods fetch failed", e);
          setError(e);
          setData(null);
          setRawData(null);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchData();
    return () => controller.abort();
  }, [buildParams, refreshTrigger, useFriendlyLabels, skip]);

  return { data, rawData, loading, error };
}
