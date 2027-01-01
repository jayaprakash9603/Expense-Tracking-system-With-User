import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getDetailedBudgetReport } from "../../../Redux/Budget/budget.action";

const useSingleBudgetReport = (
  budgetId,
  timeFrame = "All",
  flowType = "all",
  targetId = null,
  customRange = null
) => {
  const dispatch = useDispatch();
  const budgetState = useSelector((store) => store.budget || {});
  const { loading = false, error = null } = budgetState;
  const [budgetData, setBudgetData] = useState(null);

  useEffect(() => {
    const fetchBudgetReport = async () => {
      if (!budgetId) {
        return;
      }

      try {
        const rangeType = timeFrame.toLowerCase();
        const offset = 0;

        let fromDate = null;
        let toDate = null;
        const now = new Date();

        const formatLocalDate = (d) => {
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, "0");
          const day = String(d.getDate()).padStart(2, "0");
          return `${y}-${m}-${day}`;
        };

        if (timeFrame !== "all") {
          toDate = formatLocalDate(now);

          switch (timeFrame.toLowerCase()) {
            case "day":
            case "today":
              fromDate = toDate;
              break;
            case "week":
              const startOfWeek = new Date(now);
              startOfWeek.setDate(now.getDate() - now.getDay());
              fromDate = formatLocalDate(startOfWeek);
              break;
            case "month":
              const startOfMonth = new Date(
                now.getFullYear(),
                now.getMonth(),
                1
              );
              fromDate = formatLocalDate(startOfMonth);
              break;
            case "quarter":
              const currentQuarter = Math.floor(now.getMonth() / 3);
              const startOfQuarter = new Date(
                now.getFullYear(),
                currentQuarter * 3,
                1
              );
              fromDate = formatLocalDate(startOfQuarter);
              break;
            case "year":
              const startOfYear = new Date(now.getFullYear(), 0, 1);
              fromDate = formatLocalDate(startOfYear);
              break;
            case "budget":

              fromDate = null;
              toDate = null;
              break;
            default:

              fromDate = null;
              toDate = null;
          }
        }

        if (customRange?.fromDate && customRange?.toDate) {
          fromDate = customRange.fromDate.slice(0, 10);
          toDate = customRange.toDate.slice(0, 10);
        }

        const data = await dispatch(
          getDetailedBudgetReport(
            budgetId,
            targetId,
            rangeType,
            offset,
            flowType,
            fromDate,
            toDate
          )
        );

        const transformedData = {
          summary: data.summary || {},
          categoryBreakdown: [],
          paymentMethodBreakdown: [],
          expenseGroups: [],
          rawData: data,
        };

        if (
          data.summary?.categoryTotals &&
          Array.isArray(data.summary.categoryTotals)
        ) {
          const categoryTotal = data.summary.categoryTotals.reduce(
            (sum, item) => sum + (item.totalAmount ?? 0),
            0
          );
          transformedData.categoryBreakdown = data.summary.categoryTotals.map(
            (item) => {
              const amount = item.totalAmount ?? item.total ?? item.value ?? 0;
              const percentage =
                categoryTotal > 0
                  ? Math.round((amount / categoryTotal) * 100 * 10) / 10
                  : 0;
              return {
                name:
                  item.category || item.name || item.label || item.expenseName,
                amount,
                count: item.count ?? item.transactions ?? 0,
                percentage,
              };
            }
          );
        } else if (data.summary?.expenseNameTotals) {

          const expenseTotal = data.summary.expenseNameTotals.reduce(
            (sum, item) => sum + (item.totalAmount ?? 0),
            0
          );
          transformedData.categoryBreakdown =
            data.summary.expenseNameTotals.map((item) => {
              const amount = item.totalAmount ?? 0;
              const percentage =
                expenseTotal > 0
                  ? Math.round((amount / expenseTotal) * 100 * 10) / 10
                  : 0;
              return {
                name: item.expenseName,
                amount,
                count: item.count,
                percentage,
              };
            });
        }

        if (data.summary?.paymentMethodTotals) {
          const totals = data.summary.paymentMethodTotals;
          const isArrayShape = Array.isArray(totals);

          const normalizeEntry = (entry) => {
            if (!entry && entry !== 0) return 0;
            if (typeof entry === "number") return entry;
            if (typeof entry === "string") return Number(entry) || 0;
            if (typeof entry === "object") {
              return (
                Number(
                  entry.totalAmount ??
                    entry.total ??
                    entry.value ??
                    entry.amount ??
                    0
                ) || 0
              );
            }
            return 0;
          };

          const paymentTotal = isArrayShape
            ? totals.reduce((sum, item) => sum + normalizeEntry(item), 0)
            : Object.values(totals).reduce(
                (sum, value) => sum + normalizeEntry(value),
                0
              );

          const breakdownEntries = isArrayShape
            ? totals.map((item) => ({
                method:
                  item.paymentMethod ?? item.method ?? item.label ?? "Unknown",
                amount: normalizeEntry(item),
                count: item.count ?? item.transactions ?? 0,
                icon: item.icon,
              }))
            : Object.entries(totals).map(([method, value]) => ({
                method,
                amount: normalizeEntry(value),
                count:
                  typeof value === "object"
                    ? value.count ??
                      value.transactions ??
                      value.expenseCount ??
                      0
                    : 0,
                icon: value?.icon,
              }));

          transformedData.paymentMethodBreakdown = breakdownEntries.map(
            ({ method, amount, count, icon }) => {
              const value = Number(amount) || 0;
              const percentage =
                paymentTotal > 0
                  ? Math.round((value / paymentTotal) * 100 * 10) / 10
                  : 0;
              return {
                name: method,
                method,
                amount: value,
                totalAmount: value,
                count,
                percentage,
                icon,
              };
            }
          );
        }

        if (data) {
          const expenseGroups = [];
          Object.keys(data).forEach((key) => {
            if (key !== "summary") {
              const group = data[key];
              expenseGroups.push({
                groupName: key,
                method: key,
                expenseCount: group.expenseCount,
                totalAmount: group.totalAmount,
                transactions: group.expenseCount,
                expenses: group.expenses || [],
              });
            }
          });
          transformedData.expenseGroups = expenseGroups;
        }

        setBudgetData(transformedData);
      } catch (err) {
        console.error("Error fetching budget report:", err);
      }
    };

    fetchBudgetReport();
  }, [budgetId, timeFrame, flowType, targetId, customRange, dispatch]);

  return {
    loading,
    error: error?.message || error,
    budgetData,
  };
};

export default useSingleBudgetReport;
