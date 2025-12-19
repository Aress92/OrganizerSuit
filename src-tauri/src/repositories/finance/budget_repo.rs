use crate::db::get_connection;
use crate::domain::finance::{Budget, BudgetFilters, CreateBudgetDto, UpdateBudgetDto};
use crate::error::{AppError, AppResult};
use rusqlite::params;
use uuid::Uuid;

pub fn list_budgets(filters: BudgetFilters) -> AppResult<Vec<Budget>> {
    let conn = get_connection()?;

    let mut sql = String::from(
        "SELECT b.id, b.month, b.year, b.category_id, c.name as category_name,
                b.limit_amount, b.currency, b.created_at, b.updated_at
         FROM budgets b
         LEFT JOIN categories c ON b.category_id = c.id
         WHERE 1=1",
    );
    let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();

    if let Some(month) = filters.month {
        sql.push_str(" AND b.month = ?");
        params_vec.push(Box::new(month));
    }

    if let Some(year) = filters.year {
        sql.push_str(" AND b.year = ?");
        params_vec.push(Box::new(year));
    }

    if let Some(ref category_id) = filters.category_id {
        sql.push_str(" AND b.category_id = ?");
        params_vec.push(Box::new(category_id.clone()));
    }

    sql.push_str(" ORDER BY b.year DESC, b.month DESC, c.name");

    let params_refs: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|p| p.as_ref()).collect();

    let mut stmt = conn.prepare(&sql)?;
    let budget_iter = stmt.query_map(params_refs.as_slice(), |row| {
        let month: i32 = row.get(1)?;
        let year: i32 = row.get(2)?;
        let category_id: Option<String> = row.get(3)?;

        Ok(Budget {
            id: row.get(0)?,
            month,
            year,
            category_id: category_id.clone(),
            category_name: row.get(4)?,
            limit_amount: row.get(5)?,
            spent_amount: 0.0, // Will be calculated separately
            currency: row.get(6)?,
            created_at: row.get(7)?,
            updated_at: row.get(8)?,
        })
    })?;

    let mut budgets: Vec<Budget> = budget_iter
        .collect::<Result<Vec<_>, _>>()
        .map_err(AppError::from)?;

    // Calculate spent amounts
    for budget in &mut budgets {
        budget.spent_amount = calculate_spent_amount(budget.month, budget.year, budget.category_id.as_deref())?;
    }

    Ok(budgets)
}

fn calculate_spent_amount(month: i32, year: i32, category_id: Option<&str>) -> AppResult<f64> {
    let conn = get_connection()?;

    let date_from = format!("{:04}-{:02}-01", year, month);
    let date_to = format!("{:04}-{:02}-31", year, month);

    let spent: f64 = if let Some(cat_id) = category_id {
        conn.query_row(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions
             WHERE type = 'expense' AND category_id = ?1 AND date >= ?2 AND date <= ?3",
            params![cat_id, &date_from, &date_to],
            |row| row.get(0),
        )?
    } else {
        conn.query_row(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions
             WHERE type = 'expense' AND date >= ?1 AND date <= ?2",
            params![&date_from, &date_to],
            |row| row.get(0),
        )?
    };

    Ok(spent)
}

pub fn get_budget_by_id(id: &str) -> AppResult<Option<Budget>> {
    let conn = get_connection()?;

    let result = conn.query_row(
        "SELECT b.id, b.month, b.year, b.category_id, c.name as category_name,
                b.limit_amount, b.currency, b.created_at, b.updated_at
         FROM budgets b
         LEFT JOIN categories c ON b.category_id = c.id
         WHERE b.id = ?1",
        params![id],
        |row| {
            let month: i32 = row.get(1)?;
            let year: i32 = row.get(2)?;
            let category_id: Option<String> = row.get(3)?;

            Ok(Budget {
                id: row.get(0)?,
                month,
                year,
                category_id: category_id.clone(),
                category_name: row.get(4)?,
                limit_amount: row.get(5)?,
                spent_amount: 0.0,
                currency: row.get(6)?,
                created_at: row.get(7)?,
                updated_at: row.get(8)?,
            })
        },
    );

    match result {
        Ok(mut budget) => {
            budget.spent_amount = calculate_spent_amount(budget.month, budget.year, budget.category_id.as_deref())?;
            Ok(Some(budget))
        }
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(AppError::from(e)),
    }
}

pub fn create_budget(dto: CreateBudgetDto) -> AppResult<Budget> {
    if dto.limit_amount <= 0.0 {
        return Err(AppError::Validation("Limit amount must be positive".into()));
    }

    if dto.month < 1 || dto.month > 12 {
        return Err(AppError::Validation("Month must be between 1 and 12".into()));
    }

    let conn = get_connection()?;
    let id = Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();
    let currency = dto.currency.unwrap_or_else(|| "PLN".to_string());

    conn.execute(
        "INSERT INTO budgets (id, month, year, category_id, limit_amount, currency, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        params![
            &id,
            dto.month,
            dto.year,
            &dto.category_id,
            dto.limit_amount,
            &currency,
            &now,
            &now
        ],
    )?;

    get_budget_by_id(&id)?.ok_or(AppError::Internal("Budget just created not found".into()))
}

pub fn update_budget(id: &str, dto: UpdateBudgetDto) -> AppResult<Budget> {
    let conn = get_connection()?;
    let now = chrono::Utc::now().to_rfc3339();

    if get_budget_by_id(id)?.is_none() {
        return Err(AppError::NotFound(format!("Budget {} not found", id)));
    }

    if let Some(limit_amount) = dto.limit_amount {
        if limit_amount <= 0.0 {
            return Err(AppError::Validation("Limit amount must be positive".into()));
        }

        conn.execute(
            "UPDATE budgets SET limit_amount = ?1, updated_at = ?2 WHERE id = ?3",
            params![limit_amount, &now, id],
        )?;
    }

    get_budget_by_id(id)?.ok_or(AppError::Internal("Budget not found after update".into()))
}

pub fn delete_budget(id: &str) -> AppResult<()> {
    let conn = get_connection()?;
    let affected = conn.execute("DELETE FROM budgets WHERE id = ?1", params![id])?;

    if affected == 0 {
        return Err(AppError::NotFound(format!("Budget {} not found", id)));
    }

    Ok(())
}
