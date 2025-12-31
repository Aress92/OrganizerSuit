use crate::db::get_connection;
use crate::domain::management::{
    CreateTaskDto, Priority, Task, TaskFilters, TaskStatus, UpdateTaskDto,
};
use crate::error::{AppError, AppResult};
use rusqlite::params;
use uuid::Uuid;

pub fn list_tasks(filters: TaskFilters) -> AppResult<Vec<Task>> {
    let conn = get_connection()?;

    let mut sql = String::from(
        "SELECT id, project_id, title, status, priority, due_date, reminder_at,
                description, created_at, updated_at
         FROM tasks WHERE 1=1",
    );
    let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();

    if let Some(ref project_id) = filters.project_id {
        sql.push_str(" AND project_id = ?");
        params_vec.push(Box::new(project_id.clone()));
    }

    if let Some(ref status) = filters.status {
        sql.push_str(" AND status = ?");
        params_vec.push(Box::new(status.as_str().to_string()));
    }

    if let Some(ref priority) = filters.priority {
        sql.push_str(" AND priority = ?");
        params_vec.push(Box::new(priority.as_str().to_string()));
    }

    if let Some(ref due_before) = filters.due_before {
        sql.push_str(" AND due_date <= ?");
        params_vec.push(Box::new(due_before.clone()));
    }

    if let Some(ref due_after) = filters.due_after {
        sql.push_str(" AND due_date >= ?");
        params_vec.push(Box::new(due_after.clone()));
    }

    if let Some(ref search) = filters.search {
        sql.push_str(" AND (title LIKE ? OR description LIKE ?)");
        let search_pattern = format!("%{}%", search);
        params_vec.push(Box::new(search_pattern.clone()));
        params_vec.push(Box::new(search_pattern));
    }

    sql.push_str(" ORDER BY created_at DESC");

    let params_refs: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|p| p.as_ref()).collect();

    let mut stmt = conn.prepare(&sql)?;
    let task_iter = stmt.query_map(params_refs.as_slice(), |row| {
        Ok(Task {
            id: row.get(0)?,
            project_id: row.get(1)?,
            title: row.get(2)?,
            status: TaskStatus::from_str(&row.get::<_, String>(3)?),
            priority: Priority::from_str(&row.get::<_, String>(4)?),
            due_date: row.get(5)?,
            reminder_at: row.get(6)?,
            description: row.get(7)?,
            created_at: row.get(8)?,
            updated_at: row.get(9)?,
        })
    })?;

    task_iter
        .collect::<Result<Vec<_>, _>>()
        .map_err(AppError::from)
}

pub fn get_task_by_id(id: &str) -> AppResult<Option<Task>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare(
        "SELECT id, project_id, title, status, priority, due_date, reminder_at,
                description, created_at, updated_at
         FROM tasks WHERE id = ?1",
    )?;

    let result = stmt.query_row(params![id], |row| {
        Ok(Task {
            id: row.get(0)?,
            project_id: row.get(1)?,
            title: row.get(2)?,
            status: TaskStatus::from_str(&row.get::<_, String>(3)?),
            priority: Priority::from_str(&row.get::<_, String>(4)?),
            due_date: row.get(5)?,
            reminder_at: row.get(6)?,
            description: row.get(7)?,
            created_at: row.get(8)?,
            updated_at: row.get(9)?,
        })
    });

    match result {
        Ok(task) => Ok(Some(task)),
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(AppError::from(e)),
    }
}

pub fn create_task(dto: CreateTaskDto) -> AppResult<Task> {
    if dto.title.trim().is_empty() {
        return Err(AppError::Validation("Title cannot be empty".into()));
    }

    let conn = get_connection()?;
    let id = Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();

    let status = dto.status.unwrap_or(TaskStatus::Todo);
    let priority = dto.priority.unwrap_or(Priority::Medium);

    conn.execute(
        "INSERT INTO tasks (id, project_id, title, status, priority, due_date, reminder_at, description, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)",
        params![
            &id,
            &dto.project_id,
            &dto.title,
            status.as_str(),
            priority.as_str(),
            &dto.due_date,
            &dto.reminder_at,
            &dto.description,
            &now,
            &now
        ],
    )?;

    get_task_by_id(&id)?.ok_or(AppError::Internal("Task just created not found".into()))
}

pub fn update_task(id: &str, dto: UpdateTaskDto) -> AppResult<Task> {
    let conn = get_connection()?;
    let now = chrono::Utc::now().to_rfc3339();

    // Check if task exists
    if get_task_by_id(id)?.is_none() {
        return Err(AppError::NotFound(format!("Task {} not found", id)));
    }

    let mut updates: Vec<String> = vec!["updated_at = ?".to_string()];
    let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = vec![Box::new(now)];

    if let Some(ref title) = dto.title {
        if title.trim().is_empty() {
            return Err(AppError::Validation("Title cannot be empty".into()));
        }
        updates.push("title = ?".to_string());
        params_vec.push(Box::new(title.clone()));
    }

    if let Some(ref project_id) = dto.project_id {
        updates.push("project_id = ?".to_string());
        params_vec.push(Box::new(project_id.clone()));
    }

    if let Some(ref status) = dto.status {
        updates.push("status = ?".to_string());
        params_vec.push(Box::new(status.as_str().to_string()));
    }

    if let Some(ref priority) = dto.priority {
        updates.push("priority = ?".to_string());
        params_vec.push(Box::new(priority.as_str().to_string()));
    }

    if let Some(ref due_date) = dto.due_date {
        updates.push("due_date = ?".to_string());
        params_vec.push(Box::new(due_date.clone()));
    }

    if let Some(ref reminder_at) = dto.reminder_at {
        updates.push("reminder_at = ?".to_string());
        params_vec.push(Box::new(reminder_at.clone()));
    }

    if let Some(ref description) = dto.description {
        updates.push("description = ?".to_string());
        params_vec.push(Box::new(description.clone()));
    }

    params_vec.push(Box::new(id.to_string()));

    let sql = format!(
        "UPDATE tasks SET {} WHERE id = ?",
        updates.join(", ")
    );

    let params_refs: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|p| p.as_ref()).collect();
    conn.execute(&sql, params_refs.as_slice())?;

    get_task_by_id(id)?.ok_or(AppError::Internal("Task not found after update".into()))
}

pub fn delete_task(id: &str) -> AppResult<()> {
    let conn = get_connection()?;
    let affected = conn.execute("DELETE FROM tasks WHERE id = ?1", params![id])?;

    if affected == 0 {
        return Err(AppError::NotFound(format!("Task {} not found", id)));
    }

    Ok(())
}
