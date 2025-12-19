use crate::db::get_connection;
use crate::domain::finance::TransactionFilters;
use crate::error::AppResult;
use crate::repositories::finance::transaction_repo;
use rusqlite::params;
use serde::{Deserialize, Serialize};
use std::io::Write;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DashboardData {
    pub total_income: f64,
    pub total_expense: f64,
    pub balance: f64,
    pub top_categories: Vec<CategoryTotal>,
    pub month_name: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CategoryTotal {
    pub category_id: String,
    pub category_name: String,
    pub amount: f64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DateRange {
    pub date_from: String,
    pub date_to: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReportData {
    pub categories: Vec<CategoryReport>,
    pub summary: ReportSummary,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CategoryReport {
    pub id: String,
    pub name: String,
    pub income: f64,
    pub expense: f64,
    pub net: f64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ReportSummary {
    pub total_income: f64,
    pub total_expense: f64,
    pub net: f64,
}

pub fn get_dashboard(month: i32, year: i32) -> AppResult<DashboardData> {
    let date_from = format!("{:04}-{:02}-01", year, month);
    let date_to = format!("{:04}-{:02}-31", year, month);

    let (total_income, total_expense) =
        transaction_repo::get_transactions_summary(&date_from, &date_to)?;

    let category_totals = transaction_repo::get_category_totals(&date_from, &date_to)?;

    let top_categories: Vec<CategoryTotal> = category_totals
        .into_iter()
        .take(5)
        .map(|(id, name, amount)| CategoryTotal {
            category_id: id,
            category_name: name,
            amount,
        })
        .collect();

    let month_names = [
        "Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec",
        "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień",
    ];
    let month_name = month_names.get((month - 1) as usize).unwrap_or(&"").to_string();

    Ok(DashboardData {
        total_income,
        total_expense,
        balance: total_income - total_expense,
        top_categories,
        month_name,
    })
}

pub fn generate_report(range: DateRange) -> AppResult<ReportData> {
    let conn = get_connection()?;

    // Get income by category
    let mut income_stmt = conn.prepare(
        "SELECT c.id, c.name, COALESCE(SUM(t.amount), 0) as total
         FROM categories c
         LEFT JOIN transactions t ON t.category_id = c.id
            AND t.date >= ?1 AND t.date <= ?2 AND t.type = 'income'
         WHERE c.type = 'income'
         GROUP BY c.id, c.name",
    )?;

    let income_iter = income_stmt.query_map(params![&range.date_from, &range.date_to], |row| {
        Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?, row.get::<_, f64>(2)?))
    })?;

    let mut income_map: std::collections::HashMap<String, (String, f64)> = std::collections::HashMap::new();
    for result in income_iter {
        let (id, name, amount) = result?;
        income_map.insert(id, (name, amount));
    }

    // Get expense by category
    let mut expense_stmt = conn.prepare(
        "SELECT c.id, c.name, COALESCE(SUM(t.amount), 0) as total
         FROM categories c
         LEFT JOIN transactions t ON t.category_id = c.id
            AND t.date >= ?1 AND t.date <= ?2 AND t.type = 'expense'
         WHERE c.type = 'expense'
         GROUP BY c.id, c.name",
    )?;

    let expense_iter = expense_stmt.query_map(params![&range.date_from, &range.date_to], |row| {
        Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?, row.get::<_, f64>(2)?))
    })?;

    let mut categories: Vec<CategoryReport> = Vec::new();
    let mut total_income = 0.0;
    let mut total_expense = 0.0;

    // Add income categories
    for (id, (name, amount)) in income_map {
        total_income += amount;
        categories.push(CategoryReport {
            id,
            name,
            income: amount,
            expense: 0.0,
            net: amount,
        });
    }

    // Add expense categories
    for result in expense_iter {
        let (id, name, amount) = result?;
        total_expense += amount;
        categories.push(CategoryReport {
            id,
            name,
            income: 0.0,
            expense: amount,
            net: -amount,
        });
    }

    // Sort by amount descending
    categories.sort_by(|a, b| {
        (b.income + b.expense)
            .partial_cmp(&(a.income + a.expense))
            .unwrap_or(std::cmp::Ordering::Equal)
    });

    Ok(ReportData {
        categories,
        summary: ReportSummary {
            total_income,
            total_expense,
            net: total_income - total_expense,
        },
    })
}

pub fn export_to_csv(filters: TransactionFilters) -> AppResult<String> {
    let transactions = transaction_repo::list_transactions(filters)?;

    let mut csv_content = String::new();
    csv_content.push_str("Data,Typ,Kwota,Waluta,Kategoria,Opis\n");

    for t in transactions {
        let type_str = match t.transaction_type {
            crate::domain::finance::TransactionType::Income => "Przychód",
            crate::domain::finance::TransactionType::Expense => "Wydatek",
        };
        let category = t.category_name.unwrap_or_default();
        let description = t.description.unwrap_or_default().replace('"', "\"\"");

        csv_content.push_str(&format!(
            "{},{},{:.2},{},\"{}\",\"{}\"\n",
            t.date, type_str, t.amount, t.currency, category, description
        ));
    }

    // Write to temp file
    let temp_dir = std::env::temp_dir();
    let file_name = format!("transakcje_{}.csv", chrono::Utc::now().format("%Y%m%d_%H%M%S"));
    let file_path = temp_dir.join(&file_name);

    let mut file = std::fs::File::create(&file_path)?;
    // Write BOM for Excel to recognize UTF-8
    file.write_all(&[0xEF, 0xBB, 0xBF])?;
    file.write_all(csv_content.as_bytes())?;

    Ok(file_path.to_string_lossy().to_string())
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportResult {
    pub success: bool,
    pub categories_imported: i32,
    pub transactions_imported: i32,
    pub errors: Vec<String>,
}

pub fn import_from_homefinance(db_path: &str) -> AppResult<ImportResult> {
    use rusqlite::Connection;

    let source_conn = Connection::open_with_flags(
        db_path,
        rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY,
    )?;

    let mut errors: Vec<String> = Vec::new();
    let mut categories_imported = 0;
    let mut transactions_imported = 0;

    // Try to import categories
    let category_result: Result<Vec<(String, String, String)>, _> = {
        let mut stmt = source_conn.prepare(
            "SELECT Name, Type, Color FROM Categories"
        );
        match stmt {
            Ok(ref mut s) => s.query_map([], |row| {
                Ok((row.get(0)?, row.get(1)?, row.get::<_, Option<String>>(2)?.unwrap_or_default()))
            }).map(|iter| iter.filter_map(|r| r.ok()).collect()),
            Err(e) => {
                errors.push(format!("Could not read categories: {}", e));
                Ok(Vec::new())
            }
        }
    };

    if let Ok(categories) = category_result {
        let conn = get_connection()?;
        for (name, type_str, color) in categories {
            let cat_type = if type_str.to_lowercase().contains("income") { "income" } else { "expense" };
            let id = uuid::Uuid::new_v4().to_string();
            let now = chrono::Utc::now().to_rfc3339();

            let result = conn.execute(
                "INSERT OR IGNORE INTO categories (id, name, type, color, active, created_at, updated_at)
                 VALUES (?1, ?2, ?3, ?4, 1, ?5, ?6)",
                params![&id, &name, cat_type, &color, &now, &now],
            );

            if result.is_ok() {
                categories_imported += 1;
            }
        }
    }

    // Try to import transactions
    let transaction_result: Result<Vec<(String, f64, String, Option<String>)>, _> = {
        let mut stmt = source_conn.prepare(
            "SELECT Date, Amount, Type, Description FROM Transactions"
        );
        match stmt {
            Ok(ref mut s) => s.query_map([], |row| {
                Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?))
            }).map(|iter| iter.filter_map(|r| r.ok()).collect()),
            Err(e) => {
                errors.push(format!("Could not read transactions: {}", e));
                Ok(Vec::new())
            }
        }
    };

    if let Ok(transactions) = transaction_result {
        let conn = get_connection()?;
        for (date, amount, type_str, description) in transactions {
            let trans_type = if type_str.to_lowercase().contains("income") { "income" } else { "expense" };
            let id = uuid::Uuid::new_v4().to_string();
            let now = chrono::Utc::now().to_rfc3339();

            let result = conn.execute(
                "INSERT INTO transactions (id, date, amount, currency, type, description, created_at, updated_at)
                 VALUES (?1, ?2, ?3, 'PLN', ?4, ?5, ?6, ?7)",
                params![&id, &date, amount.abs(), trans_type, &description, &now, &now],
            );

            if result.is_ok() {
                transactions_imported += 1;
            }
        }
    }

    Ok(ImportResult {
        success: errors.is_empty(),
        categories_imported,
        transactions_imported,
        errors,
    })
}
