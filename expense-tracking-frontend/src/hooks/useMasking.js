import { useSelector, useDispatch } from "react-redux";
import { updateUserSettings } from "../Redux/UserSettings/userSettings.action";

export const useMasking = () => {
  const dispatch = useDispatch();
  const { settings } = useSelector((state) => state.userSettings || {});
  const maskSensitiveData = settings?.maskSensitiveData || false;

  const toggleMasking = () => {

    const {
      id,
      userId,
      createdAt,
      updatedAt,
      ...updatePayload
    } = settings;

    dispatch(updateUserSettings({ ...updatePayload, maskSensitiveData: !maskSensitiveData }));
  };

  const maskAmount = (amount, partial = false) => {
    if (!maskSensitiveData) {
      return amount;
    }

    if (partial) {

      const amountStr = amount.toFixed(2);
      if (amountStr.length <= 5) return "*****";
      return "***" + amountStr.substring(amountStr.length - 5);
    }

    return "*****";
  };

  const formatMaskedAmount = (amount, currency = "", partial = false) => {
    if (!maskSensitiveData) {
      return currency ? `${currency} ${amount.toFixed(2)}` : amount.toFixed(2);
    }

    const masked = maskAmount(amount, partial);
    return currency ? `${currency} ${masked}` : masked;
  };

  const isMasking = () => maskSensitiveData;

  return {
    maskSensitiveData,
    maskAmount,
    formatMaskedAmount,
    isMasking,
    toggleMasking,
  };
};
