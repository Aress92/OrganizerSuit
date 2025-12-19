use crate::db::get_connection;
use crate::domain::management::{DailyPlan, DailyPlanItem, DailyPlanItemDto};
use crate::error::{AppError, AppResult};
use rusqlite::params;
use uuid::Uuid;

pub fn get_daily_plan_by_date(date: &str) -> AppResult<Option<DailyPlan>> {
    let conn = get_connection()?;

    let plan_result: Result<(String, String, Option<String>, String, String), _> = conn.query_row(
        "SELECT id, date, summary, created_at, updated_at FROM daily_plans WHERE date = ?1",
        params![date],
        |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?, row.get(4)?)),
    );

    match plan_result {
        Ok((id, date, summary, created_at, updated_at)) => {
            let items = get_plan_items(&id)?;
            Ok(Some(DailyPlan {
                id,
                date,
                summary,
                items,
                created_at,
                updated_at,
            }))
        }
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(AppError::from(e)),
    }
}

fn get_plan_items(plan_id: &str) -> AppResult<Vec<DailyPlanItem>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare(
        "SELECT id, daily_plan_id, task_id, title, order_no, done, notes, created_at
         FROM daily_plan_items
         WHERE daily_plan_id = ?1
         ORDER BY order_no ASC",
    )?;

    let item_iter = stmt.query_map(params![plan_id], |row| {
        Ok(DailyPlanItem {
            id: row.get(0)?,
            daily_plan_id: row.get(1)?,
            task_id: row.get(2)?,
            title: row.get(3)?,
            order_no: row.get(4)?,
            done: row.get::<_, i32>(5)? != 0,
            notes: row.get(6)?,
            created_at: row.get(7)?,
        })
    })?;

    item_iter
        .collect::<Result<Vec<_>, _>>()
        .map_err(AppError::from)
}

pub fn save_daily_plan(
    date: &str,
    summary: Option<String>,
    items: Vec<DailyPlanItemDto>,
) -> AppResult<DailyPlan> {
    let conn = get_connection()?;
    let now = chrono::Utc::now().to_rfc3339();

    // Check if plan exists for this date
    let existing_plan: Option<String> = conn
        .query_row(
            "SELECT id FROM daily_plans WHERE date = ?1",
            params![date],
            |row| row.get(0),
        )
        .ok();

    let plan_id = if let Some(id) = existing_plan {
        // Update existing plan
        conn.execute(
            "UPDATE daily_plans SET summary = ?1, updated_at = ?2 WHERE id = ?3",
            params![&summary, &now, &id],
        )?;
        id
    } else {
        // Create new plan
        let id = Uuid::new_v4().to_string();
        conn.execute(
            "INSERT INTO daily_plans (id, date, summary, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5)",
            params![&id, date, &summary, &now, &now],
        )?;
        id
    };

    // Delete existing items
    conn.execute(
        "DELETE FROM daily_plan_items WHERE daily_plan_id = ?1",
        params![&plan_id],
    )?;

    // Insert new items
    for item in items {
        let item_id = item.id.unwrap_or_else(|| Uuid::new_v4().to_string());
        conn.execute(
            "INSERT INTO daily_plan_items (id, daily_plan_id, task_id, title, order_no, done, notes, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
            params![
                &item_id,
                &plan_id,
                &item.task_id,
                &item.title,
                item.order_no,
                item.done as i32,
                &item.notes,
                &now
            ],
        )?;
    }

    get_daily_plan_by_date(date)?.ok_or(AppError::Internal("Plan not found after save".into()))
}

pub fn update_plan_item_done(item_id: &str, done: bool) -> AppResult<()> {
    let conn = get_connection()?;

    let affected = conn.execute(
        "UPDATE daily_plan_items SET done = ?1 WHERE id = ?2",
        params![done as i32, item_id],
    )?;

    if affected == 0 {
        return Err(AppError::NotFound(format!("Plan item {} not found", item_id)));
    }

    Ok(())
}
