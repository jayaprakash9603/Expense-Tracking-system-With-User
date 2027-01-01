import { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CreditCard, Pencil, Tag, Trash2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/app-shadcn";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppIcon } from "@/shared/components/display/AppIcon";
import { LoadingSpinner } from "@/shared/components/feedback/LoadingSpinner";
import { ErrorState } from "@/shared/components/feedback/ErrorState";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { useIsDesktop } from "@/shared/hooks/theme/useMediaQuery";
import { deleteExpenseAction } from "@/redux/expenses/expenses.actions";
import { useExpenseDetailView } from "../hooks/detail/useExpenseDetailView";
import { buildExpenseDetailModel } from "../utils/detail/expenseDetailView";
import { ExpenseDetailHeroCard } from "../components/detail/ExpenseDetailHeroCard";
import { ExpenseDetailBreakdownCard } from "../components/detail/ExpenseDetailBreakdownCard";
import { ExpenseOccurrenceCard } from "../components/detail/ExpenseOccurrenceCard";
import { LinkedBudgetsCard } from "../components/detail/LinkedBudgetsCard";
import { ExpenseDeleteDialog } from "../components/dialogs/ExpenseDeleteDialog";

// Icon-only header actions: fixed 44px touch target, never stretched to full width.
// Explicit px, because the app scales rem with the viewport and would shrink the target.
const HEADER_ICON_BUTTON_CLASS = "h-[44px] w-[44px] shrink-0 p-0";
const TAB_TRIGGER_CLASS = "min-h-[44px] min-w-0 px-2 text-sm";
// Inactive panels must not take space, otherwise they share the free height with the active one.
const TAB_CONTENT_CLASS =
  "mt-0 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto data-[state=inactive]:hidden md:gap-4";

export function ExpenseDetailPageView() {
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isDesktop = useIsDesktop();
  const { data, loading, error, reload } = useExpenseDetailView(id);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const model = useMemo(() => buildExpenseDetailModel(data), [data]);

  const handleDelete = async () => {
    const result = await dispatch(deleteExpenseAction(id));
    if (result?.success) navigate("/expenses");
  };

  if (loading) {
    return (
      <PageContainer maxWidth="xl">
        <LoadingSpinner size={32} />
      </PageContainer>
    );
  }

  if (error || !model) {
    return (
      <PageContainer maxWidth="xl">
        <ErrorState
          title={t("expenses.detail.errorTitle")}
          message={error || t("expenses.detail.errorMessage")}
          onRetry={reload}
          retryLabel={t("common.retry")}
        />
      </PageContainer>
    );
  }

  const heroCard = <ExpenseDetailHeroCard expense={model} />;
  const categoryCard = model.category ? (
    <ExpenseDetailBreakdownCard
      title={t("expenses.detail.category")}
      icon={Tag}
      name={model.category.name}
      color={model.category.color}
      percentage={model.category.percentage}
      stats={model.category.stats}
    />
  ) : null;
  const paymentCard = model.payment ? (
    <ExpenseDetailBreakdownCard
      title={t("expenses.detail.paymentMethod")}
      icon={CreditCard}
      name={model.payment.name}
      percentage={model.payment.percentage}
      stats={model.payment.stats}
    />
  ) : null;
  const occurrenceCard = <ExpenseOccurrenceCard occurrence={model.occurrence} />;
  const budgetsCard = <LinkedBudgetsCard budgets={model.budgets} />;

  return (
    <PageContainer maxWidth="xl" padding="compact" className="h-full overflow-hidden pb-0">
      <div className="flex min-h-0 flex-1 flex-col gap-3 md:gap-4">
        <header className="flex shrink-0 items-center gap-2">
          <AppButton
            variant="ghost"
            size="icon"
            fullWidth={false}
            className={HEADER_ICON_BUTTON_CLASS}
            onClick={() => navigate(-1)}
            aria-label={t("common.back")}
          >
            <AppIcon icon={ArrowLeft} color="foreground" size="md" />
          </AppButton>
          <h1 className="min-w-0 flex-1 truncate text-lg font-bold md:text-2xl">{model.name}</h1>
          <AppButton
            variant="outline"
            size="icon"
            fullWidth={false}
            className={HEADER_ICON_BUTTON_CLASS}
            onClick={() => navigate(`/expenses/edit/${id}`)}
            aria-label={t("common.edit")}
          >
            <AppIcon icon={Pencil} color="soft" size="sm" />
          </AppButton>
          <AppButton
            variant="outline"
            size="icon"
            fullWidth={false}
            className={HEADER_ICON_BUTTON_CLASS}
            onClick={() => setConfirmOpen(true)}
            aria-label={t("common.delete")}
          >
            <AppIcon icon={Trash2} color="error" size="sm" />
          </AppButton>
        </header>

        {isDesktop ? (
          <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,22rem)_minmax(0,1fr)] gap-3 md:gap-4">
            <div className="flex min-h-0 flex-col gap-3 overflow-y-auto md:gap-4">
              {heroCard}
              {categoryCard}
              {paymentCard}
            </div>
            <div className="flex min-h-0 flex-col gap-3 overflow-y-auto md:gap-4">
              {occurrenceCard}
              {budgetsCard}
            </div>
          </div>
        ) : (
          // Phones and tablets: one section per tab so the page never needs to scroll.
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex min-h-0 flex-1 flex-col gap-3 md:gap-4"
          >
            <TabsList className="grid h-auto w-full shrink-0 grid-cols-3 p-1">
              <TabsTrigger value="overview" className={TAB_TRIGGER_CLASS}>
                {t("expenses.detail.tabs.overview")}
              </TabsTrigger>
              <TabsTrigger value="breakdown" className={TAB_TRIGGER_CLASS}>
                {t("expenses.detail.tabs.breakdown")}
              </TabsTrigger>
              <TabsTrigger value="budgets" className={TAB_TRIGGER_CLASS}>
                {t("expenses.detail.tabs.budgets")}
              </TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className={TAB_CONTENT_CLASS}>
              {heroCard}
              {occurrenceCard}
            </TabsContent>
            <TabsContent value="breakdown" className={TAB_CONTENT_CLASS}>
              {categoryCard}
              {paymentCard}
            </TabsContent>
            <TabsContent value="budgets" className={TAB_CONTENT_CLASS}>
              {budgetsCard}
            </TabsContent>
          </Tabs>
        )}
      </div>

      <ExpenseDeleteDialog
        open={confirmOpen}
        expense={{ ...model, paymentMethod: model.paymentMethod }}
        onOpenChange={setConfirmOpen}
        onConfirm={handleDelete}
      />
    </PageContainer>
  );
}

export default ExpenseDetailPageView;
