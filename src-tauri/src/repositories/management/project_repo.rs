use crate::db::get_connection;
use crate::domain::management::{CreateProjectDto, Project, ProjectStatus, UpdateProjectDto};
use crate::error::{AppError, AppResult};
use rusqlite::params;
use uuid::Uuid;

pub fn list_projects() -> AppResult<Vec<Project>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare(
        "SELECT p.id, p.name, p.status, p.description, p.color, p.created_at, p.updated_at,
                (SELECT COUNT(*) FROM tasks WHERE project_id = p.id) as task_count,
                (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'done') as completed_count
         FROM projects p
         ORDER BY p.created_at DESC",
    )?;

    let project_iter = stmt.query_map([], |row| {
        Ok(Project {
            id: row.get(0)?,
            name: row.get(1)?,
            status: ProjectStatus::from_str(&row.get::<_, String>(2)?),
            description: row.get(3)?,
            color: row.get(4)?,
            created_at: row.get(5)?,
            updated_at: row.get(6)?,
            task_count: row.get(7)?,
            completed_count: row.get(8)?,
        })
    })?;

    project_iter
        .collect::<Result<Vec<_>, _>>()
        .map_err(AppError::from)
}

pub fn get_project_by_id(id: &str) -> AppResult<Option<Project>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare(
        "SELECT p.id, p.name, p.status, p.description, p.color, p.created_at, p.updated_at,
                (SELECT COUNT(*) FROM tasks WHERE project_id = p.id) as task_count,
                (SELECT COUNT(*) FROM tasks WHERE project_id = p.id AND status = 'done') as completed_count
         FROM projects p
         WHERE p.id = ?1",
    )?;

    let result = stmt.query_row(params![id], |row| {
        Ok(Project {
            id: row.get(0)?,
            name: row.get(1)?,
            status: ProjectStatus::from_str(&row.get::<_, String>(2)?),
            description: row.get(3)?,
            color: row.get(4)?,
            created_at: row.get(5)?,
            updated_at: row.get(6)?,
            task_count: row.get(7)?,
            completed_count: row.get(8)?,
        })
    });

    match result {
        Ok(project) => Ok(Some(project)),
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(AppError::from(e)),
    }
}

pub fn create_project(dto: CreateProjectDto) -> AppResult<Project> {
    if dto.name.trim().is_empty() {
        return Err(AppError::Validation("Name cannot be empty".into()));
    }

    let conn = get_connection()?;
    let id = Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();

    conn.execute(
        "INSERT INTO projects (id, name, status, description, color, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        params![
            &id,
            &dto.name,
            ProjectStatus::Active.as_str(),
            &dto.description,
            &dto.color,
            &now,
            &now
        ],
    )?;

    get_project_by_id(&id)?.ok_or(AppError::Internal("Project just created not found".into()))
}

pub fn update_project(id: &str, dto: UpdateProjectDto) -> AppResult<Project> {
    let conn = get_connection()?;
    let now = chrono::Utc::now().to_rfc3339();

    if get_project_by_id(id)?.is_none() {
        return Err(AppError::NotFound(format!("Project {} not found", id)));
    }

    let mut updates: Vec<String> = vec!["updated_at = ?".to_string()];
    let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = vec![Box::new(now)];

    if let Some(ref name) = dto.name {
        if name.trim().is_empty() {
            return Err(AppError::Validation("Name cannot be empty".into()));
        }
        updates.push("name = ?".to_string());
        params_vec.push(Box::new(name.clone()));
    }

    if let Some(ref status) = dto.status {
        updates.push("status = ?".to_string());
        params_vec.push(Box::new(status.as_str().to_string()));
    }

    if let Some(ref description) = dto.description {
        updates.push("description = ?".to_string());
        params_vec.push(Box::new(description.clone()));
    }

    if let Some(ref color) = dto.color {
        updates.push("color = ?".to_string());
        params_vec.push(Box::new(color.clone()));
    }

    params_vec.push(Box::new(id.to_string()));

    let sql = format!("UPDATE projects SET {} WHERE id = ?", updates.join(", "));

    let params_refs: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|p| p.as_ref()).collect();
    conn.execute(&sql, params_refs.as_slice())?;

    get_project_by_id(id)?.ok_or(AppError::Internal("Project not found after update".into()))
}

pub fn delete_project(id: &str) -> AppResult<()> {
    let conn = get_connection()?;
    let affected = conn.execute("DELETE FROM projects WHERE id = ?1", params![id])?;

    if affected == 0 {
        return Err(AppError::NotFound(format!("Project {} not found", id)));
    }

    Ok(())
}
