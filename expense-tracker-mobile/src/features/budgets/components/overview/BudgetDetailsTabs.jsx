import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TAB_TRIGGER_CLASS =
  "data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:shadow-none rounded-none py-2";

export function BudgetDetailsTabs({ activeTab, onTabChange, totalCount, activeCount, expiredCount }) {
  return (
    <div className="mb-4 bg-card border border-border rounded-xl p-1 shadow-sm">
      <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-12 bg-transparent">
          <TabsTrigger value="all" className={TAB_TRIGGER_CLASS}>
            All ({totalCount})
          </TabsTrigger>
          <TabsTrigger value="active" className={TAB_TRIGGER_CLASS}>
            Active ({activeCount})
          </TabsTrigger>
          <TabsTrigger value="expired" className={TAB_TRIGGER_CLASS}>
            Expired ({expiredCount})
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
