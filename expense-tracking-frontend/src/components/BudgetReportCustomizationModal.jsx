import React from "react";
import SectionCustomizationModal from "./common/SectionCustomization/SectionCustomizationModal";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";

const BudgetReportCustomizationModal = ({
  open,
  onClose,
  sections,
  onToggleSection,
  onReorderSections,
  onResetLayout,
  onSaveLayout,
}) => {
  return (
    <SectionCustomizationModal
      open={open}
      onClose={onClose}
      title="Customize Budget Report"
      sections={sections}
      onToggleSection={onToggleSection}
      onReorderSections={onReorderSections}
      onResetLayout={onResetLayout}
      onSaveLayout={onSaveLayout}
      icon={AccountBalanceWalletIcon}
    />
  );
};

export default BudgetReportCustomizationModal;
