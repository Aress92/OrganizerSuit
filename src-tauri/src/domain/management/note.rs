use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Note {
    pub id: String,
    pub scope_type: NoteScope,
    pub scope_id: Option<String>,
    pub title: Option<String>,
    pub body: String,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "lowercase")]
pub enum NoteScope {
    Day,
    Project,
    General,
}

impl NoteScope {
    pub fn as_str(&self) -> &'static str {
        match self {
            NoteScope::Day => "day",
            NoteScope::Project => "project",
            NoteScope::General => "general",
        }
    }

    pub fn from_str(s: &str) -> Self {
        match s {
            "day" => NoteScope::Day,
            "project" => NoteScope::Project,
            _ => NoteScope::General,
        }
    }
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateNoteDto {
    pub scope_type: Option<NoteScope>,
    pub scope_id: Option<String>,
    pub title: Option<String>,
    pub body: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateNoteDto {
    pub title: Option<String>,
    pub body: Option<String>,
}

#[derive(Debug, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct NoteFilters {
    pub scope_type: Option<NoteScope>,
    pub scope_id: Option<String>,
    pub search: Option<String>,
}
