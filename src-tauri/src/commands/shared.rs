use crate::error::AppResult;
use crate::repositories::settings::{get_all_settings, get_setting, set_setting};
use crate::services::backup_service::{self, AppInfo, BackupInfo};
use serde_json::Value;

// ============ SETTINGS ============

#[tauri::command]
pub fn shared_get_setting(key: String) -> AppResult<Option<Value>> {
    get_setting(&key)
}

#[tauri::command]
pub fn shared_set_setting(key: String, value: Value) -> AppResult<()> {
    set_setting(&key, value)
}

#[tauri::command]
pub fn shared_get_all_settings() -> AppResult<Vec<(String, Value)>> {
    get_all_settings()
}

// ============ BACKUP & RESTORE ============

#[tauri::command]
pub fn shared_backup_database(output_path: Option<String>) -> AppResult<BackupInfo> {
    backup_service::create_backup(output_path)
}

#[tauri::command]
pub fn shared_restore_database(backup_path: String) -> AppResult<()> {
    backup_service::restore_backup(&backup_path)
}

// ============ APP INFO ============

#[tauri::command]
pub fn shared_get_app_info() -> AppResult<AppInfo> {
    backup_service::get_app_info()
}

// ============ DATABASE MANAGEMENT ============

#[tauri::command]
pub fn shared_clear_database() -> AppResult<()> {
    backup_service::clear_database()
}
