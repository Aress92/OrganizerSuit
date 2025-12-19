// Mock data for Zarządca Suite

export interface DayPlanItem {
  id: string;
  title: string;
  completed: boolean;
  taskId?: string;
  hasNote: boolean;
  order: number;
}

export interface Task {
  id: string;
  title: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  projectId?: string;
  dueDate?: string;
  description?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  tasksCount: number;
  completedTasks: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  context: 'day' | 'project' | 'general';
  projectId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  date: string;
  type: 'income' | 'expense';
  amount: number;
  categoryId: string;
  description: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon: string;
  active: boolean;
}

export interface Budget {
  id: string;
  categoryId: string;
  month: string;
  limit: number;
  spent: number;
}

// Mock Data
export const mockDayPlanItems: DayPlanItem[] = [
  { id: '1', title: 'Poranna kawa i przegląd maili', completed: true, hasNote: false, order: 1 },
  { id: '2', title: 'Spotkanie z zespołem projektowym', completed: true, taskId: 't1', hasNote: true, order: 2 },
  { id: '3', title: 'Praca nad dokumentacją API', completed: false, taskId: 't2', hasNote: false, order: 3 },
  { id: '4', title: 'Code review PR #234', completed: false, hasNote: false, order: 4 },
  { id: '5', title: 'Lunch break', completed: false, hasNote: false, order: 5 },
  { id: '6', title: 'Planowanie sprintu', completed: false, taskId: 't3', hasNote: true, order: 6 },
  { id: '7', title: 'Przegląd budżetu projektu', completed: false, hasNote: false, order: 7 },
];

export const mockTasks: Task[] = [
  { id: 't1', title: 'Przygotować prezentację kwartalną', status: 'in_progress', priority: 'high', projectId: 'p1', dueDate: '2024-12-20' },
  { id: 't2', title: 'Napisać dokumentację API', status: 'todo', priority: 'medium', projectId: 'p1', dueDate: '2024-12-22' },
  { id: 't3', title: 'Zaplanować sprint #15', status: 'todo', priority: 'high', projectId: 'p2', dueDate: '2024-12-19' },
  { id: 't4', title: 'Refaktoryzacja modułu auth', status: 'done', priority: 'medium', projectId: 'p1' },
  { id: 't5', title: 'Testy integracyjne', status: 'todo', priority: 'low', projectId: 'p2', dueDate: '2024-12-25' },
  { id: 't6', title: 'Przegląd CV kandydatów', status: 'in_progress', priority: 'medium', dueDate: '2024-12-21' },
  { id: 't7', title: 'Aktualizacja zależności npm', status: 'todo', priority: 'low', projectId: 'p1' },
  { id: 't8', title: 'Optymalizacja zapytań SQL', status: 'todo', priority: 'high', projectId: 'p3', dueDate: '2024-12-18' },
];

export const mockProjects: Project[] = [
  { id: 'p1', name: 'Zarządca Suite', description: 'Aplikacja do zarządzania zadaniami i finansami', color: 'hsl(158 64% 51%)', tasksCount: 12, completedTasks: 5 },
  { id: 'p2', name: 'E-commerce Platform', description: 'Platforma sprzedażowa B2B', color: 'hsl(220 70% 55%)', tasksCount: 8, completedTasks: 2 },
  { id: 'p3', name: 'Mobile App v2', description: 'Nowa wersja aplikacji mobilnej', color: 'hsl(280 65% 55%)', tasksCount: 15, completedTasks: 10 },
  { id: 'p4', name: 'Data Analytics', description: 'System analityczny dla klientów', color: 'hsl(38 92% 50%)', tasksCount: 6, completedTasks: 1 },
];

export const mockNotes: Note[] = [
  { id: 'n1', title: 'Notatki ze spotkania', content: 'Omówiono priorytety na Q1 2025. Kluczowe: \n- Wdrożenie nowego systemu płatności\n- Optymalizacja wydajności\n- Rozbudowa API', context: 'project', projectId: 'p1', createdAt: '2024-12-15', updatedAt: '2024-12-15' },
  { id: 'n2', title: 'Pomysły na usprawnienia', content: 'Lista pomysłów do przemyślenia:\n1. Dark mode\n2. Skróty klawiaturowe\n3. Eksport do PDF', context: 'general', createdAt: '2024-12-14', updatedAt: '2024-12-16' },
  { id: 'n3', title: 'Plan dnia - podsumowanie', content: 'Udało się zrealizować większość zadań. Przełożone: code review.', context: 'day', createdAt: '2024-12-18', updatedAt: '2024-12-18' },
  { id: 'n4', title: 'Architektura systemu', content: 'Diagram architektury:\n- Frontend: React + TypeScript\n- Backend: Node.js\n- DB: PostgreSQL', context: 'project', projectId: 'p2', createdAt: '2024-12-10', updatedAt: '2024-12-12' },
];

export const mockCategories: Category[] = [
  { id: 'c1', name: 'Wynagrodzenie', type: 'income', color: 'hsl(142 71% 45%)', icon: 'Banknote', active: true },
  { id: 'c2', name: 'Freelance', type: 'income', color: 'hsl(200 70% 50%)', icon: 'Laptop', active: true },
  { id: 'c3', name: 'Jedzenie', type: 'expense', color: 'hsl(25 95% 53%)', icon: 'UtensilsCrossed', active: true },
  { id: 'c4', name: 'Transport', type: 'expense', color: 'hsl(220 70% 55%)', icon: 'Car', active: true },
  { id: 'c5', name: 'Rozrywka', type: 'expense', color: 'hsl(280 65% 55%)', icon: 'Gamepad2', active: true },
  { id: 'c6', name: 'Rachunki', type: 'expense', color: 'hsl(0 72% 50%)', icon: 'Receipt', active: true },
  { id: 'c7', name: 'Zakupy', type: 'expense', color: 'hsl(330 65% 50%)', icon: 'ShoppingCart', active: true },
  { id: 'c8', name: 'Zdrowie', type: 'expense', color: 'hsl(158 64% 51%)', icon: 'Heart', active: true },
  { id: 'c9', name: 'Inwestycje', type: 'income', color: 'hsl(38 92% 50%)', icon: 'TrendingUp', active: true },
];

export const mockTransactions: Transaction[] = [
  { id: 'tr1', date: '2024-12-18', type: 'expense', amount: 45.50, categoryId: 'c3', description: 'Zakupy spożywcze Biedronka' },
  { id: 'tr2', date: '2024-12-18', type: 'expense', amount: 12.00, categoryId: 'c4', description: 'Bilet komunikacji miejskiej' },
  { id: 'tr3', date: '2024-12-17', type: 'income', amount: 8500.00, categoryId: 'c1', description: 'Wynagrodzenie grudzień' },
  { id: 'tr4', date: '2024-12-17', type: 'expense', amount: 250.00, categoryId: 'c6', description: 'Rachunek za prąd' },
  { id: 'tr5', date: '2024-12-16', type: 'expense', amount: 89.90, categoryId: 'c5', description: 'Netflix + Spotify' },
  { id: 'tr6', date: '2024-12-15', type: 'income', amount: 1500.00, categoryId: 'c2', description: 'Projekt freelance - logo' },
  { id: 'tr7', date: '2024-12-14', type: 'expense', amount: 320.00, categoryId: 'c7', description: 'Nowe buty zimowe' },
  { id: 'tr8', date: '2024-12-13', type: 'expense', amount: 150.00, categoryId: 'c8', description: 'Wizyta u dentysty' },
  { id: 'tr9', date: '2024-12-12', type: 'expense', amount: 85.00, categoryId: 'c3', description: 'Restauracja włoska' },
  { id: 'tr10', date: '2024-12-10', type: 'income', amount: 500.00, categoryId: 'c9', description: 'Dywidenda akcje' },
];

export const mockBudgets: Budget[] = [
  { id: 'b1', categoryId: 'c3', month: '2024-12', limit: 800, spent: 530.50 },
  { id: 'b2', categoryId: 'c4', month: '2024-12', limit: 200, spent: 112.00 },
  { id: 'b3', categoryId: 'c5', month: '2024-12', limit: 300, spent: 189.90 },
  { id: 'b4', categoryId: 'c6', month: '2024-12', limit: 500, spent: 250.00 },
  { id: 'b5', categoryId: 'c7', month: '2024-12', limit: 400, spent: 320.00 },
];

// API mock functions
export const api = {
  // Day Plan
  getDayPlan: (date: string): Promise<DayPlanItem[]> => 
    Promise.resolve(mockDayPlanItems),
  
  // Tasks
  getTasks: (): Promise<Task[]> => Promise.resolve(mockTasks),
  getTask: (id: string): Promise<Task | undefined> => 
    Promise.resolve(mockTasks.find(t => t.id === id)),
  
  // Projects
  getProjects: (): Promise<Project[]> => Promise.resolve(mockProjects),
  getProject: (id: string): Promise<Project | undefined> => 
    Promise.resolve(mockProjects.find(p => p.id === id)),
  
  // Notes
  getNotes: (): Promise<Note[]> => Promise.resolve(mockNotes),
  
  // Transactions
  getTransactions: (): Promise<Transaction[]> => Promise.resolve(mockTransactions),
  
  // Categories
  getCategories: (): Promise<Category[]> => Promise.resolve(mockCategories),
  
  // Budgets
  getBudgets: (month: string): Promise<Budget[]> => 
    Promise.resolve(mockBudgets.filter(b => b.month === month)),
};

// Utility functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
  }).format(amount);
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('pl-PL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

export const formatDateFull = (date: string): string => {
  return new Date(date).toLocaleDateString('pl-PL', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
