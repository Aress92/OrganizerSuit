use crate::domain::management::*;
use crate::error::AppResult;
use crate::repositories::management::*;

// ============ TASKS ============

#[tauri::command]
pub fn mgmt_list_tasks(filters: Option<TaskFilters>) -> AppResult<Vec<Task>> {
    task_repo::list_tasks(filters.unwrap_or_default())
}

#[tauri::command]
pub fn mgmt_get_task(id: String) -> AppResult<Option<Task>> {
    task_repo::get_task_by_id(&id)
}

#[tauri::command]
pub fn mgmt_create_task(dto: CreateTaskDto) -> AppResult<Task> {
    task_repo::create_task(dto)
}

#[tauri::command]
pub fn mgmt_update_task(id: String, dto: UpdateTaskDto) -> AppResult<Task> {
    task_repo::update_task(&id, dto)
}

#[tauri::command]
pub fn mgmt_delete_task(id: String) -> AppResult<()> {
    task_repo::delete_task(&id)
}

// ============ PROJECTS ============

#[tauri::command]
pub fn mgmt_list_projects() -> AppResult<Vec<Project>> {
    project_repo::list_projects()
}

#[tauri::command]
pub fn mgmt_get_project(id: String) -> AppResult<Option<Project>> {
    project_repo::get_project_by_id(&id)
}

#[tauri::command]
pub fn mgmt_create_project(dto: CreateProjectDto) -> AppResult<Project> {
    project_repo::create_project(dto)
}

#[tauri::command]
pub fn mgmt_update_project(id: String, dto: UpdateProjectDto) -> AppResult<Project> {
    project_repo::update_project(&id, dto)
}

#[tauri::command]
pub fn mgmt_delete_project(id: String) -> AppResult<()> {
    project_repo::delete_project(&id)
}

// ============ DAILY PLAN ============

#[tauri::command]
pub fn mgmt_get_daily_plan(date: String) -> AppResult<Option<DailyPlan>> {
    daily_plan_repo::get_daily_plan_by_date(&date)
}

#[tauri::command]
pub fn mgmt_save_daily_plan(
    date: String,
    summary: Option<String>,
    items: Vec<DailyPlanItemDto>,
) -> AppResult<DailyPlan> {
    daily_plan_repo::save_daily_plan(&date, summary, items)
}

#[tauri::command]
pub fn mgmt_update_plan_item_done(item_id: String, done: bool) -> AppResult<()> {
    daily_plan_repo::update_plan_item_done(&item_id, done)
}

// ============ NOTES ============

#[tauri::command]
pub fn mgmt_list_notes(filters: Option<NoteFilters>) -> AppResult<Vec<Note>> {
    note_repo::list_notes(filters.unwrap_or_default())
}

#[tauri::command]
pub fn mgmt_get_note(id: String) -> AppResult<Option<Note>> {
    note_repo::get_note_by_id(&id)
}

#[tauri::command]
pub fn mgmt_create_note(dto: CreateNoteDto) -> AppResult<Note> {
    note_repo::create_note(dto)
}

#[tauri::command]
pub fn mgmt_update_note(id: String, dto: UpdateNoteDto) -> AppResult<Note> {
    note_repo::update_note(&id, dto)
}

#[tauri::command]
pub fn mgmt_delete_note(id: String) -> AppResult<()> {
    note_repo::delete_note(&id)
}
