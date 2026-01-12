use crate::db::pool::get_db_path;
use crate::error::{AppError, AppResult};
use crate::repositories::settings;
use serde::Serialize;
use serde_json::Value;
use std::fs::File;
use std::io::{Read, Write};
use std::path::PathBuf;
use zip::write::SimpleFileOptions;

const SETTING_LAST_BACKUP: &str = "last_backup";

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BackupInfo {
    pub file_path: String,
    pub size: u64,
    pub timestamp: String,
}

pub fn create_backup(output_path: Option<String>) -> AppResult<BackupInfo> {
    let db_path = get_db_path().ok_or(AppError::Internal("DB path not set".into()))?;

    let timestamp = chrono::Utc::now().format("%Y%m%d_%H%M%S").to_string();
    let backup_name = format!("OrganizerSuit_backup_{}.zip", timestamp);

    let backup_path = if let Some(path) = output_path {
        PathBuf::from(path)
    } else {
        let backup_dir = db_path.parent().unwrap().join("backups");
        std::fs::create_dir_all(&backup_dir)?;
        backup_dir.join(&backup_name)
    };

    let file = File::create(&backup_path)?;
    let mut zip = zip::ZipWriter::new(file);

    let options = SimpleFileOptions::default()
        .compression_method(zip::CompressionMethod::Deflated)
        .unix_permissions(0o644);

    // Add database file
    zip.start_file("OrganizerSuit.db", options)?;
    let mut db_file = File::open(&db_path)?;
    let mut db_contents = Vec::new();
    db_file.read_to_end(&mut db_contents)?;
    zip.write_all(&db_contents)?;

    // Add WAL file if exists
    let wal_path = db_path.with_extension("db-wal");
    if wal_path.exists() {
        zip.start_file("OrganizerSuit.db-wal", options)?;
        let mut wal_file = File::open(&wal_path)?;
        let mut wal_contents = Vec::new();
        wal_file.read_to_end(&mut wal_contents)?;
        zip.write_all(&wal_contents)?;
    }

    // Add SHM file if exists
    let shm_path = db_path.with_extension("db-shm");
    if shm_path.exists() {
        zip.start_file("OrganizerSuit.db-shm", options)?;
        let mut shm_file = File::open(&shm_path)?;
        let mut shm_contents = Vec::new();
        shm_file.read_to_end(&mut shm_contents)?;
        zip.write_all(&shm_contents)?;
    }

    zip.finish()?;

    let metadata = std::fs::metadata(&backup_path)?;
    let timestamp = chrono::Utc::now().to_rfc3339();

    // Save last backup timestamp to settings
    if let Err(e) = settings::set_setting(SETTING_LAST_BACKUP, Value::String(timestamp.clone())) {
        log::warn!("Failed to save last backup timestamp: {}", e);
    }

    Ok(BackupInfo {
        file_path: backup_path.to_string_lossy().to_string(),
        size: metadata.len(),
        timestamp,
    })
}

pub fn restore_backup(backup_path: &str) -> AppResult<()> {
    let db_path = get_db_path().ok_or(AppError::Internal("DB path not set".into()))?;

    let file = File::open(backup_path)?;
    let mut archive = zip::ZipArchive::new(file)?;

    // Extract database file
    let mut db_entry = archive.by_name("OrganizerSuit.db")?;
    let mut db_contents = Vec::new();
    db_entry.read_to_end(&mut db_contents)?;

    // Write to temp file first
    let temp_path = db_path.with_extension("db.restore");
    let mut temp_file = File::create(&temp_path)?;
    temp_file.write_all(&db_contents)?;
    drop(temp_file);

    // Validate the restored database
    {
        let conn = rusqlite::Connection::open(&temp_path)?;
        conn.execute("SELECT 1 FROM sqlite_master LIMIT 1", [])?;
    }

    // Replace the current database
    std::fs::rename(&temp_path, &db_path)?;

    // Remove WAL and SHM files to force a fresh start
    let _ = std::fs::remove_file(db_path.with_extension("db-wal"));
    let _ = std::fs::remove_file(db_path.with_extension("db-shm"));

    log::info!("Database restored from backup: {}", backup_path);

    Ok(())
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    pub version: String,
    pub db_path: String,
    pub db_size: u64,
    pub last_backup: Option<String>,
}

pub fn get_app_info() -> AppResult<AppInfo> {
    let db_path = get_db_path().ok_or(AppError::Internal("DB path not set".into()))?;
    let metadata = std::fs::metadata(&db_path)?;

    // Read last backup timestamp from settings
    let last_backup = settings::get_setting(SETTING_LAST_BACKUP)
        .ok()
        .flatten()
        .and_then(|v| v.as_str().map(String::from));

    Ok(AppInfo {
        version: env!("CARGO_PKG_VERSION").to_string(),
        db_path: db_path.to_string_lossy().to_string(),
        db_size: metadata.len(),
        last_backup,
    })
}

/// Clear all user data from database while keeping the schema intact
pub fn clear_database() -> AppResult<()> {
    use crate::db::get_connection;

    let conn = get_connection()?;

    // Clear all user data tables (order matters due to foreign keys)
    // Finance tables
    conn.execute("DELETE FROM transactions", [])?;
    conn.execute("DELETE FROM budgets", [])?;
    conn.execute("DELETE FROM categories", [])?;

    // Management tables
    conn.execute("DELETE FROM daily_plan_items", [])?;
    conn.execute("DELETE FROM daily_plans", [])?;
    conn.execute("DELETE FROM tasks", [])?;
    conn.execute("DELETE FROM projects", [])?;
    conn.execute("DELETE FROM notes", [])?;

    // Clear settings except system ones
    conn.execute("DELETE FROM settings WHERE key NOT LIKE 'system_%'", [])?;

    log::info!("Database cleared successfully");

    Ok(())
}
