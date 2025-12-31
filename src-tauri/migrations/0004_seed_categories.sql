-- Seed default categories
-- Expense categories (7)
INSERT OR IGNORE INTO categories (id, name, type, color, icon, active, created_at, updated_at)
VALUES
    ('cat-expense-food', 'Jedzenie', 'expense', '#ef4444', 'utensils', 1, datetime('now'), datetime('now')),
    ('cat-expense-transport', 'Transport', 'expense', '#f97316', 'car', 1, datetime('now'), datetime('now')),
    ('cat-expense-housing', 'Mieszkanie', 'expense', '#eab308', 'home', 1, datetime('now'), datetime('now')),
    ('cat-expense-entertainment', 'Rozrywka', 'expense', '#a855f7', 'gamepad', 1, datetime('now'), datetime('now')),
    ('cat-expense-health', 'Zdrowie', 'expense', '#ec4899', 'heart-pulse', 1, datetime('now'), datetime('now')),
    ('cat-expense-shopping', 'Zakupy', 'expense', '#14b8a6', 'shopping-bag', 1, datetime('now'), datetime('now')),
    ('cat-expense-bills', 'Rachunki', 'expense', '#6366f1', 'receipt', 1, datetime('now'), datetime('now'));

-- Income categories (3)
INSERT OR IGNORE INTO categories (id, name, type, color, icon, active, created_at, updated_at)
VALUES
    ('cat-income-salary', 'Wynagrodzenie', 'income', '#22c55e', 'banknote', 1, datetime('now'), datetime('now')),
    ('cat-income-freelance', 'Zlecenia', 'income', '#10b981', 'briefcase', 1, datetime('now'), datetime('now')),
    ('cat-income-other', 'Inne przychody', 'income', '#06b6d4', 'coins', 1, datetime('now'), datetime('now'));
