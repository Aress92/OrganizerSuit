import { invoke } from '@tauri-apps/api/core';

// ============ TYPES ============

// Management Types
export interface Task {
  id: string;
  projectId: string | null;
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  reminderAt: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDto {
  title: string;
  projectId?: string;
  status?: 'todo' | 'in_progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  reminderAt?: string;
  description?: string;
}

export interface UpdateTaskDto {
  title?: string;
  projectId?: string;
  status?: 'todo' | 'in_progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  reminderAt?: string;
  description?: string;
}

export interface TaskFilters {
  projectId?: string;
  status?: 'todo' | 'in_progress' | 'done';
  priority?: 'low' | 'medium' | 'high';
  dueBefore?: string;
  dueAfter?: string;
  search?: string;
}

export interface Project {
  id: string;
  name: string;
  status: 'active' | 'archived' | 'completed';
  description: string | null;
  color: string | null;
  createdAt: string;
  updatedAt: string;
  taskCount: number;
  completedCount: number;
}

export interface CreateProjectDto {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateProjectDto {
  name?: string;
  status?: 'active' | 'archived' | 'completed';
  description?: string;
  color?: string;
}

export interface DailyPlan {
  id: string;
  date: string;
  summary: string | null;
  items: DailyPlanItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DailyPlanItem {
  id: string;
  dailyPlanId: string;
  taskId: string | null;
  title: string;
  orderNo: number;
  done: boolean;
  notes: string | null;
  createdAt: string;
}

export interface DailyPlanItemDto {
  id?: string;
  taskId?: string;
  title: string;
  orderNo: number;
  done: boolean;
  notes?: string;
}

export interface Note {
  id: string;
  scopeType: 'day' | 'project' | 'general';
  scopeId: string | null;
  title: string | null;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteDto {
  scopeType?: 'day' | 'project' | 'general';
  scopeId?: string;
  title?: string;
  body: string;
}

export interface UpdateNoteDto {
  title?: string;
  body?: string;
}

export interface NoteFilters {
  scopeType?: 'day' | 'project' | 'general';
  scopeId?: string;
  search?: string;
}

// Finance Types
export interface Transaction {
  id: string;
  date: string;
  amount: number;
  currency: string;
  type: 'income' | 'expense';
  categoryId: string | null;
  categoryName: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionDto {
  date: string;
  amount: number;
  currency?: string;
  type: 'income' | 'expense';
  categoryId?: string;
  description?: string;
}

export interface UpdateTransactionDto {
  date?: string;
  amount?: number;
  currency?: string;
  type?: 'income' | 'expense';
  categoryId?: string;
  description?: string;
}

export interface TransactionFilters {
  dateFrom?: string;
  dateTo?: string;
  type?: 'income' | 'expense';
  categoryId?: string;
  search?: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string | null;
  icon: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryDto {
  name: string;
  type: 'income' | 'expense';
  color?: string;
  icon?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  color?: string;
  icon?: string;
  active?: boolean;
}

export interface Budget {
  id: string;
  month: number;
  year: number;
  categoryId: string | null;
  categoryName: string | null;
  limitAmount: number;
  spentAmount: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBudgetDto {
  month: number;
  year: number;
  categoryId?: string;
  limitAmount: number;
  currency?: string;
}

export interface UpdateBudgetDto {
  limitAmount?: number;
}

export interface BudgetFilters {
  month?: number;
  year?: number;
  categoryId?: string;
}

// Dashboard & Reports
export interface DashboardData {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  topCategories: CategoryTotal[];
  monthName: string;
}

export interface CategoryTotal {
  categoryId: string;
  categoryName: string;
  amount: number;
}

export interface DateRange {
  dateFrom: string;
  dateTo: string;
}

export interface ReportData {
  categories: CategoryReport[];
  summary: ReportSummary;
}

export interface CategoryReport {
  id: string;
  name: string;
  income: number;
  expense: number;
  net: number;
}

export interface ReportSummary {
  totalIncome: number;
  totalExpense: number;
  net: number;
}

export interface ImportResult {
  success: boolean;
  categoriesImported: number;
  transactionsImported: number;
  errors: string[];
}

// Shared Types
export interface BackupInfo {
  filePath: string;
  size: number;
  timestamp: string;
}

export interface AppInfo {
  version: string;
  dbPath: string;
  dbSize: number;
  lastBackup: string | null;
}

// ============ API ============

export const api = {
  // ============ TASKS ============
  getTasks: (filters?: TaskFilters): Promise<Task[]> =>
    invoke('mgmt_list_tasks', { filters }),

  getTask: (id: string): Promise<Task | null> =>
    invoke('mgmt_get_task', { id }),

  createTask: (dto: CreateTaskDto): Promise<Task> =>
    invoke('mgmt_create_task', { dto }),

  updateTask: (id: string, dto: UpdateTaskDto): Promise<Task> =>
    invoke('mgmt_update_task', { id, dto }),

  deleteTask: (id: string): Promise<void> =>
    invoke('mgmt_delete_task', { id }),

  // ============ PROJECTS ============
  getProjects: (): Promise<Project[]> =>
    invoke('mgmt_list_projects'),

  getProject: (id: string): Promise<Project | null> =>
    invoke('mgmt_get_project', { id }),

  createProject: (dto: CreateProjectDto): Promise<Project> =>
    invoke('mgmt_create_project', { dto }),

  updateProject: (id: string, dto: UpdateProjectDto): Promise<Project> =>
    invoke('mgmt_update_project', { id, dto }),

  deleteProject: (id: string): Promise<void> =>
    invoke('mgmt_delete_project', { id }),

  // ============ DAILY PLAN ============
  getDailyPlan: (date: string): Promise<DailyPlan | null> =>
    invoke('mgmt_get_daily_plan', { date }),

  saveDailyPlan: (date: string, summary: string | null, items: DailyPlanItemDto[]): Promise<DailyPlan> =>
    invoke('mgmt_save_daily_plan', { date, summary, items }),

  updatePlanItemDone: (itemId: string, done: boolean): Promise<void> =>
    invoke('mgmt_update_plan_item_done', { itemId, done }),

  // ============ NOTES ============
  getNotes: (filters?: NoteFilters): Promise<Note[]> =>
    invoke('mgmt_list_notes', { filters }),

  getNote: (id: string): Promise<Note | null> =>
    invoke('mgmt_get_note', { id }),

  createNote: (dto: CreateNoteDto): Promise<Note> =>
    invoke('mgmt_create_note', { dto }),

  updateNote: (id: string, dto: UpdateNoteDto): Promise<Note> =>
    invoke('mgmt_update_note', { id, dto }),

  deleteNote: (id: string): Promise<void> =>
    invoke('mgmt_delete_note', { id }),

  // ============ TRANSACTIONS ============
  getTransactions: (filters?: TransactionFilters): Promise<Transaction[]> =>
    invoke('finance_list_transactions', { filters }),

  getTransaction: (id: string): Promise<Transaction | null> =>
    invoke('finance_get_transaction', { id }),

  createTransaction: (dto: CreateTransactionDto): Promise<Transaction> =>
    invoke('finance_create_transaction', { dto }),

  updateTransaction: (id: string, dto: UpdateTransactionDto): Promise<Transaction> =>
    invoke('finance_update_transaction', { id, dto }),

  deleteTransaction: (id: string): Promise<void> =>
    invoke('finance_delete_transaction', { id }),

  // ============ CATEGORIES ============
  getCategories: (): Promise<Category[]> =>
    invoke('finance_list_categories'),

  getCategory: (id: string): Promise<Category | null> =>
    invoke('finance_get_category', { id }),

  createCategory: (dto: CreateCategoryDto): Promise<Category> =>
    invoke('finance_create_category', { dto }),

  updateCategory: (id: string, dto: UpdateCategoryDto): Promise<Category> =>
    invoke('finance_update_category', { id, dto }),

  deleteCategory: (id: string): Promise<void> =>
    invoke('finance_delete_category', { id }),

  // ============ BUDGETS ============
  getBudgets: (filters?: BudgetFilters): Promise<Budget[]> =>
    invoke('finance_list_budgets', { filters }),

  getBudget: (id: string): Promise<Budget | null> =>
    invoke('finance_get_budget', { id }),

  createBudget: (dto: CreateBudgetDto): Promise<Budget> =>
    invoke('finance_create_budget', { dto }),

  updateBudget: (id: string, dto: UpdateBudgetDto): Promise<Budget> =>
    invoke('finance_update_budget', { id, dto }),

  deleteBudget: (id: string): Promise<void> =>
    invoke('finance_delete_budget', { id }),

  // ============ DASHBOARD & REPORTS ============
  getDashboard: (month: number, year: number): Promise<DashboardData> =>
    invoke('finance_get_dashboard', { month, year }),

  getReport: (range: DateRange): Promise<ReportData> =>
    invoke('finance_get_report', { range }),

  // ============ IMPORT & EXPORT ============
  exportCsv: (filters?: TransactionFilters): Promise<string> =>
    invoke('finance_export_csv', { filters }),

  importHomeFinance: (dbPath: string): Promise<ImportResult> =>
    invoke('finance_import_homefinance', { dbPath }),

  // ============ SETTINGS ============
  getSetting: <T>(key: string): Promise<T | null> =>
    invoke('shared_get_setting', { key }),

  setSetting: <T>(key: string, value: T): Promise<void> =>
    invoke('shared_set_setting', { key, value }),

  getAllSettings: (): Promise<[string, unknown][]> =>
    invoke('shared_get_all_settings'),

  // ============ BACKUP & RESTORE ============
  createBackup: (outputPath?: string): Promise<BackupInfo> =>
    invoke('shared_backup_database', { outputPath }),

  restoreBackup: (backupPath: string): Promise<void> =>
    invoke('shared_restore_database', { backupPath }),

  // ============ APP INFO ============
  getAppInfo: (): Promise<AppInfo> =>
    invoke('shared_get_app_info'),

  // ============ DATABASE MANAGEMENT ============
  clearDatabase: (): Promise<void> =>
    invoke('shared_clear_database'),
};

export default api;
