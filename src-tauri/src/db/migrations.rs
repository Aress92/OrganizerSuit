use crate::db::get_connection;
use crate::error::AppResult;
use log::info;

const MIGRATIONS: &[(&str, &str)] = &[
    ("0001_init_management", include_str!("../../migrations/0001_init_management.sql")),
    ("0002_init_finance", include_str!("../../migrations/0002_init_finance.sql")),
    ("0003_init_shared", include_str!("../../migrations/0003_init_shared.sql")),
    ("0004_seed_categories", include_str!("../../migrations/0004_seed_categories.sql")),
    ("0005_add_reminder_at", include_str!("../../migrations/0005_add_reminder_at.sql")),
];

pub fn run_migrations() -> AppResult<()> {
    let conn = get_connection()?;

    // Create migrations table if not exists
    conn.execute(
        "CREATE TABLE IF NOT EXISTS _migrations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            applied_at TEXT NOT NULL DEFAULT (datetime('now'))
        )",
        [],
    )?;

    for (name, sql) in MIGRATIONS {
        let already_applied: bool = conn.query_row(
            "SELECT EXISTS(SELECT 1 FROM _migrations WHERE name = ?1)",
            [name],
            |row| row.get(0),
        )?;

        if !already_applied {
            info!("Running migration: {}", name);
            conn.execute_batch(sql)?;
            conn.execute("INSERT INTO _migrations (name) VALUES (?1)", [name])?;
            info!("Migration {} completed", name);
        } else {
            info!("Migration {} already applied, skipping", name);
        }
    }

    info!("All migrations completed successfully");
    Ok(())
}
