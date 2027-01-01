import { useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CreditCard, Pencil, Tag, Trash2 } from "lucide-react";
import { PageContainer } from "@/shared/components/layout/PageContainer";
import { AppButton } from "@/shared/components/form/AppButton";
import { AppIcon } from "@/shared/components/display/AppIcon";
import { LoadingSpinner } from "@/shared/components/feedback/LoadingSpinner";
import { ErrorState } from "@/shared/components/feedback/ErrorState";
import { useLanguage } from "@/shared/hooks/i18n/useLanguage";
import { deleteExpenseAction } from "@/redux/expenses/expenses.actions";
import { useExpenseDetailView } from "../hooks/detail/useExpenseDetailView";
import { buildExpenseDetailModel } from "../utils/detail/expenseDetailView";
import { ExpenseDetailHeroCard } from "../components/detail/ExpenseDetailHeroCard";
import { ExpenseDetailBreakdownCard } from "../components/detail/ExpenseDetailBreakdownCard";
import { ExpenseOccurrenceCard } from "../components/detail/ExpenseOccurrenceCard";
import { LinkedBudgetsCard } from "../components/detail/LinkedBudgetsCard";
import { ExpenseDeleteDialog } from "../components/dialogs/ExpenseDeleteDialog";

export function ExpenseDetailPageView() {
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { data, loading, error, reload } = useExpenseDetailView(id);
  const [confirmOpen, setConfirmOpen] = useState(false);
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

  return (
    <PageContainer maxWidth="xl">
      <header className="mb-4 flex items-center gap-2 md:mb-6 md:gap-3">
        <AppButton variant="ghost" size="icon" onClick={() => navigate(-1)} aria-label={t("common.back")}>
          <AppIcon icon={ArrowLeft} color="foreground" size="md" />
        </AppButton>
        <h1 className="min-w-0 flex-1 truncate text-xl font-bold md:text-2xl">{model.name}</h1>
        <AppButton variant="outline" size="icon" onClick={() => navigate(`/expenses/edit/${id}`)} aria-label={t("common.edit")}>
          <AppIcon icon={Pencil} color="soft" size="sm" />
        </AppButton>
        <AppButton variant="outline" size="icon" onClick={() => setConfirmOpen(true)} aria-label={t("common.delete")}>
          <AppIcon icon={Trash2} color="error" size="sm" />
        </AppButton>
      </header>

      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div className="space-y-4 md:space-y-6">
          <ExpenseDetailHeroCard expense={model} />
          {model.category && (
            <ExpenseDetailBreakdownCard
              title={t("expenses.detail.category")}
              icon={Tag}
              name={model.category.name}
              color={model.category.color}
              percentage={model.category.percentage}
              stats={model.category.stats}
            />
          )}
          {model.payment && (
            <ExpenseDetailBreakdownCard
              title={t("expenses.detail.paymentMethod")}
              icon={CreditCard}
              name={model.payment.name}
              percentage={model.payment.percentage}
              stats={model.payment.stats}
            />
          )}
        </div>

        <div className="space-y-4 md:space-y-6">
          <ExpenseOccurrenceCard occurrence={model.occurrence} />
          <LinkedBudgetsCard budgets={model.budgets} />
        </div>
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
