use crate::db::get_connection;
use crate::domain::finance::{Category, CategoryType, CreateCategoryDto, UpdateCategoryDto};
use crate::error::{AppError, AppResult};
use rusqlite::params;
use uuid::Uuid;

pub fn list_categories() -> AppResult<Vec<Category>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare(
        "SELECT id, name, type, color, icon, active, created_at, updated_at
         FROM categories
         ORDER BY type, name",
    )?;

    let category_iter = stmt.query_map([], |row| {
        Ok(Category {
            id: row.get(0)?,
            name: row.get(1)?,
            category_type: CategoryType::from_str(&row.get::<_, String>(2)?),
            color: row.get(3)?,
            icon: row.get(4)?,
            active: row.get::<_, i32>(5)? != 0,
            created_at: row.get(6)?,
            updated_at: row.get(7)?,
        })
    })?;

    category_iter
        .collect::<Result<Vec<_>, _>>()
        .map_err(AppError::from)
}

pub fn get_category_by_id(id: &str) -> AppResult<Option<Category>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare(
        "SELECT id, name, type, color, icon, active, created_at, updated_at
         FROM categories WHERE id = ?1",
    )?;

    let result = stmt.query_row(params![id], |row| {
        Ok(Category {
            id: row.get(0)?,
            name: row.get(1)?,
            category_type: CategoryType::from_str(&row.get::<_, String>(2)?),
            color: row.get(3)?,
            icon: row.get(4)?,
            active: row.get::<_, i32>(5)? != 0,
            created_at: row.get(6)?,
            updated_at: row.get(7)?,
        })
    });

    match result {
        Ok(category) => Ok(Some(category)),
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(AppError::from(e)),
    }
}

pub fn create_category(dto: CreateCategoryDto) -> AppResult<Category> {
    if dto.name.trim().is_empty() {
        return Err(AppError::Validation("Name cannot be empty".into()));
    }

    let conn = get_connection()?;
    let id = Uuid::new_v4().to_string();
    let now = chrono::Utc::now().to_rfc3339();

    conn.execute(
        "INSERT INTO categories (id, name, type, color, icon, active, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7)",
        params![
            &id,
            &dto.name,
            dto.category_type.as_str(),
            &dto.color,
            &dto.icon,
            &now,
            &now
        ],
    )?;

    get_category_by_id(&id)?.ok_or(AppError::Internal("Category just created not found".into()))
}

pub fn update_category(id: &str, dto: UpdateCategoryDto) -> AppResult<Category> {
    let conn = get_connection()?;
    let now = chrono::Utc::now().to_rfc3339();

    if get_category_by_id(id)?.is_none() {
        return Err(AppError::NotFound(format!("Category {} not found", id)));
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

    if let Some(ref color) = dto.color {
        updates.push("color = ?".to_string());
        params_vec.push(Box::new(color.clone()));
    }

    if let Some(ref icon) = dto.icon {
        updates.push("icon = ?".to_string());
        params_vec.push(Box::new(icon.clone()));
    }

    if let Some(active) = dto.active {
        updates.push("active = ?".to_string());
        params_vec.push(Box::new(active as i32));
    }

    params_vec.push(Box::new(id.to_string()));

    let sql = format!("UPDATE categories SET {} WHERE id = ?", updates.join(", "));

    let params_refs: Vec<&dyn rusqlite::ToSql> = params_vec.iter().map(|p| p.as_ref()).collect();
    conn.execute(&sql, params_refs.as_slice())?;

    get_category_by_id(id)?.ok_or(AppError::Internal("Category not found after update".into()))
}

pub fn delete_category(id: &str) -> AppResult<()> {
    let conn = get_connection()?;
    let affected = conn.execute("DELETE FROM categories WHERE id = ?1", params![id])?;

    if affected == 0 {
        return Err(AppError::NotFound(format!("Category {} not found", id)));
    }

    Ok(())
}
