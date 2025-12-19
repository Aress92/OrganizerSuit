use crate::domain::finance::*;
use crate::error::AppResult;
use crate::repositories::finance::*;
use crate::services::finance_service::{self, DashboardData, DateRange, ImportResult, ReportData};

// ============ TRANSACTIONS ============

#[tauri::command]
pub fn finance_list_transactions(filters: Option<TransactionFilters>) -> AppResult<Vec<Transaction>> {
    transaction_repo::list_transactions(filters.unwrap_or_default())
}

#[tauri::command]
pub fn finance_get_transaction(id: String) -> AppResult<Option<Transaction>> {
    transaction_repo::get_transaction_by_id(&id)
}

#[tauri::command]
pub fn finance_create_transaction(dto: CreateTransactionDto) -> AppResult<Transaction> {
    transaction_repo::create_transaction(dto)
}

#[tauri::command]
pub fn finance_update_transaction(id: String, dto: UpdateTransactionDto) -> AppResult<Transaction> {
    transaction_repo::update_transaction(&id, dto)
}

#[tauri::command]
pub fn finance_delete_transaction(id: String) -> AppResult<()> {
    transaction_repo::delete_transaction(&id)
}

// ============ CATEGORIES ============

#[tauri::command]
pub fn finance_list_categories() -> AppResult<Vec<Category>> {
    category_repo::list_categories()
}

#[tauri::command]
pub fn finance_get_category(id: String) -> AppResult<Option<Category>> {
    category_repo::get_category_by_id(&id)
}

#[tauri::command]
pub fn finance_create_category(dto: CreateCategoryDto) -> AppResult<Category> {
    category_repo::create_category(dto)
}

#[tauri::command]
pub fn finance_update_category(id: String, dto: UpdateCategoryDto) -> AppResult<Category> {
    category_repo::update_category(&id, dto)
}

#[tauri::command]
pub fn finance_delete_category(id: String) -> AppResult<()> {
    category_repo::delete_category(&id)
}

// ============ BUDGETS ============

#[tauri::command]
pub fn finance_list_budgets(filters: Option<BudgetFilters>) -> AppResult<Vec<Budget>> {
    budget_repo::list_budgets(filters.unwrap_or_default())
}

#[tauri::command]
pub fn finance_get_budget(id: String) -> AppResult<Option<Budget>> {
    budget_repo::get_budget_by_id(&id)
}

#[tauri::command]
pub fn finance_create_budget(dto: CreateBudgetDto) -> AppResult<Budget> {
    budget_repo::create_budget(dto)
}

#[tauri::command]
pub fn finance_update_budget(id: String, dto: UpdateBudgetDto) -> AppResult<Budget> {
    budget_repo::update_budget(&id, dto)
}

#[tauri::command]
pub fn finance_delete_budget(id: String) -> AppResult<()> {
    budget_repo::delete_budget(&id)
}

// ============ DASHBOARD & REPORTS ============

#[tauri::command]
pub fn finance_get_dashboard(month: i32, year: i32) -> AppResult<DashboardData> {
    finance_service::get_dashboard(month, year)
}

#[tauri::command]
pub fn finance_get_report(range: DateRange) -> AppResult<ReportData> {
    finance_service::generate_report(range)
}

// ============ IMPORT & EXPORT ============

#[tauri::command]
pub fn finance_export_csv(filters: Option<TransactionFilters>) -> AppResult<String> {
    finance_service::export_to_csv(filters.unwrap_or_default())
}

#[tauri::command]
pub fn finance_import_homefinance(db_path: String) -> AppResult<ImportResult> {
    finance_service::import_from_homefinance(&db_path)
}
