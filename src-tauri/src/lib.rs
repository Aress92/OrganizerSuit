pub mod commands;
pub mod db;
pub mod domain;
pub mod error;
pub mod repositories;
pub mod services;

use commands::{finance, management, shared};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        // Updater plugin disabled - enable after generating keys with generate-keys.ps1
        // .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(log::LevelFilter::Info)
                .build(),
        )
        .setup(|_app| {
            // Get the directory where the executable is located
            let exe_path = std::env::current_exe()
                .expect("Failed to get executable path");
            let app_dir = exe_path
                .parent()
                .expect("Failed to get executable directory")
                .to_path_buf();

            log::info!("App directory (database location): {:?}", app_dir);

            // Initialize database pool
            db::init_pool(app_dir)?;

            // Run migrations
            db::migrations::run_migrations()?;

            log::info!("Database initialized and migrations completed");

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            // Management - Tasks
            management::mgmt_list_tasks,
            management::mgmt_get_task,
            management::mgmt_create_task,
            management::mgmt_update_task,
            management::mgmt_delete_task,
            // Management - Projects
            management::mgmt_list_projects,
            management::mgmt_get_project,
            management::mgmt_create_project,
            management::mgmt_update_project,
            management::mgmt_delete_project,
            // Management - Daily Plan
            management::mgmt_get_daily_plan,
            management::mgmt_save_daily_plan,
            management::mgmt_update_plan_item_done,
            // Management - Notes
            management::mgmt_list_notes,
            management::mgmt_get_note,
            management::mgmt_create_note,
            management::mgmt_update_note,
            management::mgmt_delete_note,
            // Finance - Transactions
            finance::finance_list_transactions,
            finance::finance_get_transaction,
            finance::finance_create_transaction,
            finance::finance_update_transaction,
            finance::finance_delete_transaction,
            // Finance - Categories
            finance::finance_list_categories,
            finance::finance_get_category,
            finance::finance_create_category,
            finance::finance_update_category,
            finance::finance_delete_category,
            // Finance - Budgets
            finance::finance_list_budgets,
            finance::finance_get_budget,
            finance::finance_create_budget,
            finance::finance_update_budget,
            finance::finance_delete_budget,
            // Finance - Dashboard & Reports
            finance::finance_get_dashboard,
            finance::finance_get_report,
            // Finance - Import & Export
            finance::finance_export_csv,
            finance::finance_import_homefinance,
            // Shared - Settings
            shared::shared_get_setting,
            shared::shared_set_setting,
            shared::shared_get_all_settings,
            // Shared - Backup
            shared::shared_backup_database,
            shared::shared_restore_database,
            // Shared - App Info
            shared::shared_get_app_info,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
