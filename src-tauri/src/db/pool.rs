use r2d2::{Pool, PooledConnection};
use r2d2_sqlite::SqliteConnectionManager;
use rusqlite::OpenFlags;
use std::path::PathBuf;
use std::sync::OnceLock;

use crate::error::{AppError, AppResult};

pub type DbPool = Pool<SqliteConnectionManager>;
pub type DbConnection = PooledConnection<SqliteConnectionManager>;

static DB_POOL: OnceLock<DbPool> = OnceLock::new();
static DB_PATH: OnceLock<PathBuf> = OnceLock::new();

pub fn init_pool(app_data_dir: PathBuf) -> AppResult<()> {
    std::fs::create_dir_all(&app_data_dir)?;
    let db_path = app_data_dir.join("ZarzadcaSuite.db");

    log::info!("Initializing database at: {:?}", db_path);

    let manager = SqliteConnectionManager::file(&db_path).with_flags(
        OpenFlags::SQLITE_OPEN_READ_WRITE
            | OpenFlags::SQLITE_OPEN_CREATE
            | OpenFlags::SQLITE_OPEN_FULL_MUTEX,
    );

    let pool = Pool::builder()
        .max_size(5)
        .build(manager)
        .map_err(|e| AppError::Internal(format!("Failed to create pool: {}", e)))?;

    // Enable WAL mode and foreign keys
    {
        let conn = pool.get()?;
        conn.execute_batch(
            "PRAGMA journal_mode=WAL;
             PRAGMA foreign_keys=ON;
             PRAGMA busy_timeout=5000;",
        )?;
    }

    DB_PATH
        .set(db_path)
        .map_err(|_| AppError::Internal("DB path already set".into()))?;
    DB_POOL
        .set(pool)
        .map_err(|_| AppError::Internal("Pool already initialized".into()))?;

    Ok(())
}

pub fn get_connection() -> AppResult<DbConnection> {
    DB_POOL
        .get()
        .ok_or_else(|| AppError::Internal("DB pool not initialized".into()))?
        .get()
        .map_err(AppError::from)
}

pub fn get_db_path() -> Option<PathBuf> {
    DB_PATH.get().cloned()
}
