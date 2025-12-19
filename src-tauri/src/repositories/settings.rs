use crate::db::get_connection;
use crate::error::AppResult;
use rusqlite::params;
use serde_json::Value;

pub fn get_setting(key: &str) -> AppResult<Option<Value>> {
    let conn = get_connection()?;

    let result: Result<String, _> = conn.query_row(
        "SELECT value_json FROM settings WHERE key = ?1",
        params![key],
        |row| row.get(0),
    );

    match result {
        Ok(json_str) => {
            let value: Value = serde_json::from_str(&json_str)?;
            Ok(Some(value))
        }
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
        Err(e) => Err(e.into()),
    }
}

pub fn set_setting(key: &str, value: Value) -> AppResult<()> {
    let conn = get_connection()?;
    let json_str = serde_json::to_string(&value)?;

    conn.execute(
        "INSERT OR REPLACE INTO settings (key, value_json) VALUES (?1, ?2)",
        params![key, &json_str],
    )?;

    Ok(())
}

pub fn get_all_settings() -> AppResult<Vec<(String, Value)>> {
    let conn = get_connection()?;

    let mut stmt = conn.prepare("SELECT key, value_json FROM settings ORDER BY key")?;

    let iter = stmt.query_map([], |row| {
        let key: String = row.get(0)?;
        let json_str: String = row.get(1)?;
        Ok((key, json_str))
    })?;

    let mut settings = Vec::new();
    for result in iter {
        let (key, json_str) = result?;
        let value: Value = serde_json::from_str(&json_str)?;
        settings.push((key, value));
    }

    Ok(settings)
}
