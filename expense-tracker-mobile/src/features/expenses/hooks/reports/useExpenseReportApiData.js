import { useState, useEffect, useMemo } from "react";
import { expenseApi } from "@/infrastructure/api";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import {
  buildAreaChartModelFromCashflowApi,
  categoryApiToPieModel,
  paymentApiToPieModel,
} from "@/features/expenses/utils/expenseReportApiTransforms";
import { applyExpenseReportDailyView } from "@/features/expenses/utils/expenseReportDailyView";
import { deriveExpenseReportCardMetrics } from "@/features/expenses/utils/expenseReportCardMetrics";
import { resolveTimeframeParams, mapFlowType } from "@/shared/utils/chart/timeframeResolver";
import { buildDateRangeParams } from "@/shared/utils/chart/dataTransformers";
import { createRequestCache, buildRequestCacheKey } from "@/shared/utils/cache/requestCache";

const expenseReportCache = createRequestCache();

function mapReportFlowToApiKind(reportFlow) {
  if (reportFlow === "inflow") return "inflow";
  if (reportFlow === "outflow") return "outflow";
  return "all";
}

function mapReportFlowToPieFlow(reportFlow) {
  if (reportFlow === "all") return undefined;
  if (reportFlow === "outflow") return "loss";
  return "gain";
}

function buildCashflowParams(timeframe, reportFlow, customFrom, customTo) {
  if (customFrom && customTo) {
    if (reportFlow === "all") {
      return { startDate: customFrom, endDate: customTo };
    }
    const spendingType = reportFlow === "outflow" ? "loss" : "gain";
    const flowMapped = mapFlowType(spendingType);
    return {
      startDate: customFrom,
      endDate: customTo,
      type: spendingType,
      ...(flowMapped && { flowType: flowMapped }),
    };
  }
  if (reportFlow === "all") {
    const timeframeParams = resolveTimeframeParams(timeframe);
    return { ...timeframeParams };
  }
  const spendingType = reportFlow === "outflow" ? "loss" : "gain";
  const flowMapped = mapFlowType(spendingType);
  const timeframeParams = resolveTimeframeParams(timeframe);
  return {
    ...timeframeParams,
    type: spendingType,
    ...(flowMapped && { flowType: flowMapped }),
  };
}

function buildFilteredParamsForCustom(from, to, reportFlow) {
  const p = { fromDate: from, toDate: to };
  if (reportFlow === "all") return p;
  if (reportFlow === "outflow") {
    p.flowType = "outflow";
    p.type = "loss";
  } else {
    p.flowType = "inflow";
    p.type = "gain";
  }
  return p;
}

function readCachedSection(cacheKey) {
  if (expenseReportCache.has(cacheKey)) {
    return { data: expenseReportCache.get(cacheKey), ready: true, loading: false, error: null };
  }
  return { data: null, ready: false, loading: true, error: null };
}

function useExpenseReportSection({ scope, params, refreshSignal, fetchSection }) {
  const cacheKey = buildRequestCacheKey(scope, params);
  const [section, setSection] = useState(() => readCachedSection(cacheKey));

  useEffect(() => {
    let cancelled = false;
    setSection((prev) => ({ ...prev, loading: true }));

    fetchSection(params).then((res) => {
      if (cancelled) return;
      if (res.error) {
        setSection({ data: null, ready: true, loading: false, error: res.error });
        return;
      }
      const data = res.data ?? null;
      expenseReportCache.set(cacheKey, data);
      setSection({ data, ready: true, loading: false, error: null });
    });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, refreshSignal]);

  return section;
}

export function useExpenseReportApiData({
  useCustomRange,
  customFrom,
  customTo,
  dailyTimeframe,
  dailyFlowType,
  categoryTimeframe,
  categoryFlowType,
  paymentTimeframe,
  paymentFlowType,
  refreshSignal = 0,
}) {
  const { t } = useLanguage();

  const dailyApiKind = mapReportFlowToApiKind(dailyFlowType);

  const effectiveCustom = useMemo(() => {
    if (useCustomRange && customFrom && customTo) {
      return { from: customFrom, to: customTo };
    }
    return null;
  }, [useCustomRange, customFrom, customTo]);

  const cfParams = useMemo(
    () =>
      buildCashflowParams(
        dailyTimeframe,
        dailyFlowType,
        effectiveCustom?.from,
        effectiveCustom?.to,
      ),
    [dailyTimeframe, dailyFlowType, effectiveCustom],
  );

  const groupedParams = useMemo(() => ({ ...cfParams, groupBy: true, offset: 0 }), [cfParams]);

  const catParams = useMemo(() => {
    if (effectiveCustom) {
      return buildFilteredParamsForCustom(
        effectiveCustom.from,
        effectiveCustom.to,
        categoryFlowType,
      );
    }
    return buildDateRangeParams(categoryTimeframe, mapReportFlowToPieFlow(categoryFlowType));
  }, [effectiveCustom, categoryTimeframe, categoryFlowType]);

  const payParams = useMemo(() => {
    if (effectiveCustom) {
      return buildFilteredParamsForCustom(
        effectiveCustom.from,
        effectiveCustom.to,
        paymentFlowType,
      );
    }
    return buildDateRangeParams(paymentTimeframe, mapReportFlowToPieFlow(paymentFlowType));
  }, [effectiveCustom, paymentTimeframe, paymentFlowType]);

  const dailySection = useExpenseReportSection({
    scope: "daily",
    params: cfParams,
    refreshSignal,
    fetchSection: (params) => expenseApi.getDailySpending(params),
  });

  const groupedSection = useExpenseReportSection({
    scope: "grouped",
    params: groupedParams,
    refreshSignal,
    fetchSection: (params) => expenseApi.getDailySpending(params),
  });

  const categorySection = useExpenseReportSection({
    scope: "category",
    params: catParams,
    refreshSignal,
    fetchSection: (params) => expenseApi.getCategoriesDetailed(params),
  });

  const paymentSection = useExpenseReportSection({
    scope: "payment",
    params: payParams,
    refreshSignal,
    fetchSection: (params) => expenseApi.getByPaymentMethod(params),
  });

  const cashflowRaw = dailySection.data;
  const groupedCashflowRaw = groupedSection.data;
  const categoryRaw = categorySection.data;
  const paymentRaw = paymentSection.data;

  const sectionReady = {
    daily: dailySection.ready,
    grouped: groupedSection.ready,
    category: categorySection.ready,
    payment: paymentSection.ready,
  };

  const initialLoading = !(
    sectionReady.daily &&
    sectionReady.grouped &&
    sectionReady.category &&
    sectionReady.payment
  );

  const error =
    [dailySection, groupedSection, categorySection, paymentSection].find((section) => section.error)
      ?.error ?? null;

  const areaModelBase = useMemo(
    () => buildAreaChartModelFromCashflowApi(cashflowRaw, dailyApiKind, t),
    [cashflowRaw, dailyApiKind, t],
  );

  const dailySpending = useMemo(
    () => applyExpenseReportDailyView(areaModelBase, dailyTimeframe, dailyApiKind),
    [areaModelBase, dailyTimeframe, dailyApiKind],
  );

  const category = useMemo(() => categoryApiToPieModel(categoryRaw), [categoryRaw]);
  const payment = useMemo(() => paymentApiToPieModel(paymentRaw), [paymentRaw]);

  const flowForMetrics =
    dailyFlowType === "inflow" ? "inflow" : dailyFlowType === "all" ? "all" : "outflow";

  const reportCards = useMemo(
    () =>
      deriveExpenseReportCardMetrics({
        categoryRaw,
        cashflowRaw,
        areaModel: dailySpending,
        flowType: flowForMetrics,
      }),
    [categoryRaw, cashflowRaw, dailySpending, flowForMetrics],
  );

  return {
    initialLoading,
    sectionReady,
    dailyRefreshing: dailySection.loading && dailySection.ready,
    categoryRefreshing: categorySection.loading && categorySection.ready,
    paymentRefreshing: paymentSection.loading && paymentSection.ready,
    groupedRefreshing: groupedSection.loading && groupedSection.ready,
    error,
    reportCards,
    dailySpending,
    category,
    payment,
    categoryRaw,
    paymentRaw,
    groupedCashflowRaw,
  };
}
