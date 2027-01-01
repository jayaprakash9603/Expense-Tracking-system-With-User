import { BillImportDetails } from "@/features/upload/components/bills/BillImportDetails";
import { BillImportSummary } from "@/features/upload/components/bills/BillImportSummary";
import { AppAccordionGroup } from "@/shared/components/display/AppAccordionGroup";

export function BillImportList({ bills, startIndex = 0 }) {
  const items = bills.map((bill, index) => ({
    id: String(startIndex + index),
    summaryComponent: <BillImportSummary bill={bill} />,
    content: <BillImportDetails bill={bill} />,
  }));

  return <AppAccordionGroup items={items} variant="rounded" />;
}
