import { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAllPaymentMethods } from "../../../Redux/Payment Method/paymentMethod.action";
import { processPaymentMethods } from "../../../utils/domain/paymentMethodUtils";

const usePaymentMethods = (
  friendId = "",
  transactionType = "loss",
  autofetch = true
) => {
  const dispatch = useDispatch();

  const [localPaymentMethods, setLocalPaymentMethods] = useState([]);
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState(null);

  const {
    paymentMethods: reduxPaymentMethods = [],
    loading: reduxLoading = false,
    error: reduxError = null,
  } = useSelector((state) => state.paymentMethods || {});

  const fetchPaymentMethods = async () => {
    try {
      setLocalLoading(true);
      setLocalError(null);

      const resultAction = await dispatch(
        fetchAllPaymentMethods(friendId || "")
      );

      const paymentMethodsData = resultAction?.payload || resultAction || [];
      const validData = Array.isArray(paymentMethodsData)
        ? paymentMethodsData
        : [];

      const deduplicatedData = Array.from(
        new Map(validData.map((pm) => [pm.name?.toLowerCase(), pm])).values()
      );

      setLocalPaymentMethods(deduplicatedData);
      setLocalLoading(false);
    } catch (error) {
      console.error("Error fetching payment methods:", error);
      setLocalError(error.message || "Failed to fetch payment methods");
      setLocalPaymentMethods([]);
      setLocalLoading(false);
    }
  };

  useEffect(() => {
    if (autofetch) {
      fetchPaymentMethods();
    }
  }, [friendId, autofetch]);

  const processedPaymentMethods = useMemo(() => {
    return processPaymentMethods(
      localPaymentMethods,
      transactionType,
      true
    );
  }, [localPaymentMethods, transactionType]);

  const loading = localLoading || reduxLoading;
  const error = localError || reduxError;

  return {
    paymentMethods: localPaymentMethods,
    processedPaymentMethods,
    loading,
    error,
    refetch: fetchPaymentMethods,
  };
};

export default usePaymentMethods;
