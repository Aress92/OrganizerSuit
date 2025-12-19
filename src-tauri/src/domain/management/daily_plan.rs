use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DailyPlan {
    pub id: String,
    pub date: String,
    pub summary: Option<String>,
    pub items: Vec<DailyPlanItem>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DailyPlanItem {
    pub id: String,
    pub daily_plan_id: String,
    pub task_id: Option<String>,
    pub title: String,
    pub order_no: i32,
    pub done: bool,
    pub notes: Option<String>,
    pub created_at: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DailyPlanItemDto {
    pub id: Option<String>,
    pub task_id: Option<String>,
    pub title: String,
    pub order_no: i32,
    pub done: bool,
    pub notes: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SaveDailyPlanDto {
    pub date: String,
    pub summary: Option<String>,
    pub items: Vec<DailyPlanItemDto>,
}
