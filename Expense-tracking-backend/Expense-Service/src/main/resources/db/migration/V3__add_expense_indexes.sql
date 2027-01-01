CREATE INDEX IF NOT EXISTS idx_expenses_user_date_include ON expenses (expense_user_id, date, include_in_budget);

CREATE INDEX IF NOT EXISTS idx_expenses_user_id ON expenses (expense_user_id);

CREATE INDEX IF NOT EXISTS idx_expense_details_expense_id ON expense_details (expense_id);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses (date);
