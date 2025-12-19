use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Budget {
    pub id: String,
    pub month: i32,
    pub year: i32,
    pub category_id: Option<String>,
    pub category_name: Option<String>,
    pub limit_amount: f64,
    pub spent_amount: f64,
    pub currency: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateBudgetDto {
    pub month: i32,
    pub year: i32,
    pub category_id: Option<String>,
    pub limit_amount: f64,
    pub currency: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateBudgetDto {
    pub limit_amount: Option<f64>,
}

#[derive(Debug, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct BudgetFilters {
    pub month: Option<i32>,
    pub year: Option<i32>,
    pub category_id: Option<String>,
}
