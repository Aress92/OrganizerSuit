use crate::db::get_connection;
use crate::domain::management::{CreateNoteDto, Note, NoteFilters, NoteScope, UpdateNoteDto};
use crate::error::{AppError, AppResult};
use rusqlite::params;
use uuid::Uuid;

pub fn list_notes(filters: NoteFilters) -> AppResult<Vec<Note>> {
    let conn = get_connection()?;

    let mut sql = String::from(
        "SELECT id, scope_type, scope_id, title, body, created_at, updated_at
         FROM notes WHERE 1=1",
    );
    let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();

    if let Some(ref scope_type) = filters.scope_type {
        sql.push_str(" AND scope_type = ?");
        params_vec.push(Box::new(scope_type.as_str().to_string()));
    }

    if let Some(ref scope_id) = filters.scope_id {
        sql.push_str(" AND scope_id = ?");
        params_vec.push(Box::new(scope_id.clone()));
    }

    if let Some(ref search) = filters.search {
        sql.push_str(" AND (title LIKE ? OR body LIKE ?)");
        let search_pattern = format!("%{}%", search);
        params_vec.push(Box::new(search_pattern.clone()));
        params_vec.push(Box::new(search_pattern));
    }

    sql.push_str(" ORDER BY updated_at DESC");

    let params_refs: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|p| p.as_ref()).collect();

    let mut stmt = conn.prepare(&sql)?;
    let note_iter = stmt.query_map(params_refs.as_slice(), |row| {
        Ok(Note {
            id: row.get(0)?,
            scope_type: NoteScope::from_str(&row.get::<_, String>(1)?),
            scope_id: row.get(2)?,
            title: row.get(3)?,
            body: row.get(4)?,
            created_at: row.get(5)?,
            updated_at: row.get(6)?,
        })
    })?;

    note_iter
        .collect::<Result<Vec<_>, _>>()
        .map_err(AppError::from)
}

pub fn get_note_by_id(id: &str) -> AppResult<Option<Note>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare(
        "SELECT id, scope_type, scope_id, title, body, created_at, updated_at
         FROM notes WHERE id = ?1",
    )?;

    let result = stmt.query_row(params![id], |row| {
        Ok(Note {
            id: row.get(0)?,
            scope_type: NoteScope::from_str(&row.get::<_, String>(1)?),
            scope_id: row.get(2)?,
            title: row.get(3)?,
            body: row.get(4)?,
            created_at: row.get(5)?,
            updated_at: row.get(6)?,
        })
    });

    match result {
        Ok(note) => Ok(Some(note)),
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(AppError::from(e)),
    }
}

pub fn create_note(dto: CreateNoteDto) -> AppResult<Note> {
    if dto.body.trim().is_empty() {
        return Err(AppError::Validation("Body cannot be empty".into()));
    }

    let conn = get_connection()?;
    let id = Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();
    let scope_type = dto.scope_type.unwrap_or(NoteScope::General);

    conn.execute(
        "INSERT INTO notes (id, scope_type, scope_id, title, body, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        params![
            &id,
            scope_type.as_str(),
            &dto.scope_id,
            &dto.title,
            &dto.body,
            &now,
            &now
        ],
    )?;

    get_note_by_id(&id)?.ok_or(AppError::Internal("Note just created not found".into()))
}

pub fn update_note(id: &str, dto: UpdateNoteDto) -> AppResult<Note> {
    let conn = get_connection()?;
    let now = chrono::Utc::now().to_rfc3339();

    if get_note_by_id(id)?.is_none() {
        return Err(AppError::NotFound(format!("Note {} not found", id)));
    }

    let mut updates: Vec<String> = vec!["updated_at = ?".to_string()];
    let mut params_vec: Vec<Box<dyn rusqlite::ToSql>> = vec![Box::new(now)];

    if let Some(ref title) = dto.title {
        updates.push("title = ?".to_string());
        params_vec.push(Box::new(title.clone()));
    }

    if let Some(ref body) = dto.body {
        if body.trim().is_empty() {
            return Err(AppError::Validation("Body cannot be empty".into()));
        }
        updates.push("body = ?".to_string());
        params_vec.push(Box::new(body.clone()));
    }

    params_vec.push(Box::new(id.to_string()));

    let sql = format!("UPDATE notes SET {} WHERE id = ?", updates.join(", "));

    let params_refs: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|p| p.as_ref()).collect();
    conn.execute(&sql, params_refs.as_slice())?;

    get_note_by_id(id)?.ok_or(AppError::Internal("Note not found after update".into()))
}

pub fn delete_note(id: &str) -> AppResult<()> {
    let conn = get_connection()?;
    let affected = conn.execute("DELETE FROM notes WHERE id = ?1", params![id])?;

    if affected == 0 {
        return Err(AppError::NotFound(format!("Note {} not found", id)));
    }

    Ok(())
}
