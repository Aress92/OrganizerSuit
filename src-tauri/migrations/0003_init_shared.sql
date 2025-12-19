-- Shared Tables
-- Settings (key-value store)
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL
);

-- Insert default settings
INSERT OR IGNORE INTO settings (key, value_json) VALUES
    ('default_currency', '"PLN"'),
    ('date_format', '"DD.MM.YYYY"'),
    ('week_start', '"monday"'),
    ('theme', '"dark"'),
    ('auto_backup', 'true'),
    ('backup_path', 'null'),
    ('last_backup', 'null');

-- Schema version tracking
CREATE TABLE IF NOT EXISTS schema_version (
    version INTEGER PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO schema_version (version) VALUES (3);
