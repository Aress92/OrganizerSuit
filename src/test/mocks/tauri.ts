import { vi } from "vitest";

// Mock data
export const mockTasks = [
  {
    id: "task-1",
    title: "Test Task 1",
    status: "todo",
    priority: "medium",
    projectId: null,
    dueDate: null,
    description: "",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "task-2",
    title: "Test Task 2",
    status: "in_progress",
    priority: "high",
    projectId: "project-1",
    dueDate: "2025-01-15",
    description: "Test description",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
];

export const mockProjects = [
  {
    id: "project-1",
    name: "Test Project",
    status: "active",
    description: "A test project",
    color: "#3B82F6",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
];

export const mockCategories = [
  {
    id: "cat-1",
    name: "Food",
    type: "expense",
    color: "#EF4444",
    icon: "utensils",
    active: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
  {
    id: "cat-2",
    name: "Salary",
    type: "income",
    color: "#22C55E",
    icon: "wallet",
    active: true,
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
];

export const mockTransactions = [
  {
    id: "tx-1",
    date: "2025-01-10",
    amount: 50.0,
    currency: "PLN",
    type: "expense",
    categoryId: "cat-1",
    description: "Groceries",
    createdAt: "2025-01-01T00:00:00Z",
    updatedAt: "2025-01-01T00:00:00Z",
  },
];

// Create mock invoke function
export const createMockInvoke = () => {
  return vi.fn().mockImplementation((cmd: string) => {
    switch (cmd) {
      case "mgmt_list_tasks":
        return Promise.resolve(mockTasks);
      case "mgmt_list_projects":
        return Promise.resolve(mockProjects);
      case "finance_list_categories":
        return Promise.resolve(mockCategories);
      case "finance_list_transactions":
        return Promise.resolve(mockTransactions);
      case "finance_get_dashboard":
        return Promise.resolve({
          totalIncome: 5000,
          totalExpense: 1500,
          balance: 3500,
          topCategories: [],
        });
      default:
        return Promise.resolve(null);
    }
  });
};
