use crate::db::get_connection;
use crate::domain::finance::{
    CreateTransactionDto, Transaction, TransactionFilters, TransactionType, UpdateTransactionDto,
};
use crate::error::{AppError, AppResult};
use rusqlite::params;
use uuid::Uuid;

pub fn list_transactions(filters: TransactionFilters) -> AppResult<Vec<Transaction>> {
    let conn = get_connection()?;

    let mut sql = String::from(
        "SELECT t.id, t.date, t.amount, t.currency, t.type, t.category_id,
                c.name as category_name, t.description, t.created_at, t.updated_at
         FROM transactions t
         LEFT JOIN categories c ON t.category_id = c.id
         WHERE 1=1",
    );
    let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();

    if let Some(ref date_from) = filters.date_from {
        sql.push_str(" AND t.date >= ?");
        params_vec.push(Box::new(date_from.clone()));
    }

    if let Some(ref date_to) = filters.date_to {
        sql.push_str(" AND t.date <= ?");
        params_vec.push(Box::new(date_to.clone()));
    }

    if let Some(ref transaction_type) = filters.transaction_type {
        sql.push_str(" AND t.type = ?");
        params_vec.push(Box::new(transaction_type.as_str().to_string()));
    }

    if let Some(ref category_id) = filters.category_id {
        sql.push_str(" AND t.category_id = ?");
        params_vec.push(Box::new(category_id.clone()));
    }

    if let Some(ref search) = filters.search {
        sql.push_str(" AND t.description LIKE ?");
        let search_pattern = format!("%{}%", search);
        params_vec.push(Box::new(search_pattern));
    }

    sql.push_str(" ORDER BY t.date DESC, t.created_at DESC");

    let params_refs: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|p| p.as_ref()).collect();

    let mut stmt = conn.prepare(&sql)?;
    let transaction_iter = stmt.query_map(params_refs.as_slice(), |row| {
        Ok(Transaction {
            id: row.get(0)?,
            date: row.get(1)?,
            amount: row.get(2)?,
            currency: row.get(3)?,
            transaction_type: TransactionType::from_str(&row.get::<_, String>(4)?),
            category_id: row.get(5)?,
            category_name: row.get(6)?,
            description: row.get(7)?,
            created_at: row.get(8)?,
            updated_at: row.get(9)?,
        })
    })?;

    transaction_iter
        .collect::<Result<Vec<_>, _>>()
        .map_err(AppError::from)
}

pub fn get_transaction_by_id(id: &str) -> AppResult<Option<Transaction>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare(
        "SELECT t.id, t.date, t.amount, t.currency, t.type, t.category_id,
                c.name as category_name, t.description, t.created_at, t.updated_at
         FROM transactions t
         LEFT JOIN categories c ON t.category_id = c.id
         WHERE t.id = ?1",
    )?;

    let result = stmt.query_row(params![id], |row| {
        Ok(Transaction {
            id: row.get(0)?,
            date: row.get(1)?,
            amount: row.get(2)?,
            currency: row.get(3)?,
            transaction_type: TransactionType::from_str(&row.get::<_, String>(4)?),
            category_id: row.get(5)?,
            category_name: row.get(6)?,
            description: row.get(7)?,
            created_at: row.get(8)?,
            updated_at: row.get(9)?,
        })
    });

    match result {
        Ok(transaction) => Ok(Some(transaction)),
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(AppError::from(e)),
    }
}

pub fn create_transaction(dto: CreateTransactionDto) -> AppResult<Transaction> {
    if dto.amount <= 0.0 {
        return Err(AppError::Validation("Amount must be positive".into()));
    }

    let conn = get_connection()?;
    let id = Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();
    let currency = dto.currency.unwrap_or_else(|| "PLN".to_string());

    conn.execute(
        "INSERT INTO transactions (id, date, amount, currency, type, category_id, description, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        params![
            &id,
            &dto.date,
            dto.amount,
            &currency,
            dto.transaction_type.as_str(),
            &dto.category_id,
            &dto.description,
            &now,
            &now
        ],
    )?;

    get_transaction_by_id(&id)?
        .ok_or(AppError::Internal("Transaction just created not found".into()))
}

pub fn update_transaction(id: &str, dto: UpdateTransactionDto) -> AppResult<Transaction> {
    let conn = get_connection()?;
    let now = chrono::Utc::now().to_rfc3339();

    if get_transaction_by_id(id)?.is_none() {
        return Err(AppError::NotFound(format!("Transaction {} not found", id)));
    }

    let mut updates: Vec<String> = vec!["updated_at = ?".to_string()];
    let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = vec![Box::new(now)];

    if let Some(ref date) = dto.date {
        updates.push("date = ?".to_string());
        params_vec.push(Box::new(date.clone()));
    }

    if let Some(amount) = dto.amount {
        if amount <= 0.0 {
            return Err(AppError::Validation("Amount must be positive".into()));
        }
        updates.push("amount = ?".to_string());
        params_vec.push(Box::new(amount));
    }

    if let Some(ref currency) = dto.currency {
        updates.push("currency = ?".to_string());
        params_vec.push(Box::new(currency.clone()));
    }

    if let Some(ref transaction_type) = dto.transaction_type {
        updates.push("type = ?".to_string());
        params_vec.push(Box::new(transaction_type.as_str().to_string()));
    }

    if let Some(ref category_id) = dto.category_id {
        updates.push("category_id = ?".to_string());
        params_vec.push(Box::new(category_id.clone()));
    }

    if let Some(ref description) = dto.description {
        updates.push("description = ?".to_string());
        params_vec.push(Box::new(description.clone()));
    }

    params_vec.push(Box::new(id.to_string()));

    let sql = format!(
        "UPDATE transactions SET {} WHERE id = ?",
        updates.join(", ")
    );

    let params_refs: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|p| p.as_ref()).collect();
    conn.execute(&sql, params_refs.as_slice())?;

    get_transaction_by_id(id)?
        .ok_or(AppError::Internal("Transaction not found after update".into()))
}

pub fn delete_transaction(id: &str) -> AppResult<()> {
    let conn = get_connection()?;
    let affected = conn.execute("DELETE FROM transactions WHERE id = ?1", params![id])?;

    if affected == 0 {
        return Err(AppError::NotFound(format!("Transaction {} not found", id)));
    }

    Ok(())
}

pub fn get_transactions_summary(
    date_from: &str,
    date_to: &str,
) -> AppResult<(f64, f64)> {
    let conn = get_connection()?;

    let income: f64 = conn
        .query_row(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'income' AND date >= ?1 AND date <= ?2",
            params![date_from, date_to],
            |row| row.get(0),
        )?;

    let expense: f64 = conn
        .query_row(
            "SELECT COALESCE(SUM(amount), 0) FROM transactions WHERE type = 'expense' AND date >= ?1 AND date <= ?2",
            params![date_from, date_to],
            |row| row.get(0),
        )?;

    Ok((income, expense))
}

pub fn get_category_totals(
    date_from: &str,
    date_to: &str,
) -> AppResult<Vec<(String, String, f64)>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare(
        "SELECT c.id, c.name, COALESCE(SUM(t.amount), 0) as total
         FROM categories c
         LEFT JOIN transactions t ON t.category_id = c.id
            AND t.date >= ?1 AND t.date <= ?2
         WHERE c.type = 'expense'
         GROUP BY c.id, c.name
         ORDER BY total DESC",
    )?;

    let iter = stmt.query_map(params![date_from, date_to], |row| {
        Ok((row.get(0)?, row.get(1)?, row.get(2)?))
    })?;

    iter.collect::<Result<Vec<_>, _>>().map_err(AppError::from)
}
