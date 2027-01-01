import React from "react";
import { EnhancedDataTable } from "@/shared/components/data/EnhancedDataTable";

export function AdvancedReportTable(props) {
  return (
    <EnhancedDataTable
      searchable
      showColumnVisibility
      enableColumnFilters
      showPagination
      defaultPageSize={20}
      {...props}
    />
  );
}

export default AdvancedReportTable;
