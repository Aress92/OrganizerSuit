pub mod commands;
pub mod db;
pub mod domain;
pub mod error;
pub mod repositories;
pub mod services;

use commands::{finance, management, shared};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_process::init())
        .plugin(
            tauri_plugin_log::Builder::new()
                .level(log::LevelFilter::Info)
                .build(),
        )
        .setup(|app| {
            // Create system tray menu
            let show_main = MenuItem::with_id(app, "show_main", "Pokaż aplikację", true, None::<&str>)?;
            let toggle_widget = MenuItem::with_id(app, "toggle_widget", "Pokaż/Ukryj widget", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Zamknij", true, None::<&str>)?;

            let menu = Menu::with_items(app, &[&show_main, &toggle_widget, &quit])?;

            // Build tray icon
            let _tray = TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show_main" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                    "toggle_widget" => {
                        if let Some(window) = app.get_webview_window("widget") {
                            if window.is_visible().unwrap_or(false) {
                                let _ = window.hide();
                            } else {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let tauri::tray::TrayIconEvent::Click {
                        button: tauri::tray::MouseButton::Left,
                        button_state: tauri::tray::MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                })
                .build(app)?;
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
            // Shared - Database Management
            shared::shared_clear_database,
        ])
        .on_window_event(|window, event| {
            // Hide main window to tray instead of closing
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                if window.label() == "main" {
                    let _ = window.hide();
                    api.prevent_close();

                    // Show widget if it's hidden
                    if let Some(widget) = window.app_handle().get_webview_window("widget") {
                        if !widget.is_visible().unwrap_or(true) {
                            let _ = widget.show();
                        }
                    }
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
