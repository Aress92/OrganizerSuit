import { describe, it, expect } from "vitest";
import {
  taskSchema,
  transactionSchema,
  categorySchema,
  budgetSchema,
  noteSchema,
  projectSchema,
  planItemSchema,
} from "./validations";

describe("taskSchema", () => {
  it("validates correct task data", () => {
    const validTask = {
      title: "Test task",
      status: "todo",
      priority: "medium",
    };
    expect(() => taskSchema.parse(validTask)).not.toThrow();
  });

  it("rejects empty title", () => {
    const invalidTask = {
      title: "",
      status: "todo",
      priority: "medium",
    };
    const result = taskSchema.safeParse(invalidTask);
    expect(result.success).toBe(false);
  });

  it("rejects title over 200 characters", () => {
    const invalidTask = {
      title: "a".repeat(201),
      status: "todo",
      priority: "medium",
    };
    const result = taskSchema.safeParse(invalidTask);
    expect(result.success).toBe(false);
  });

  it("validates optional fields", () => {
    const taskWithOptional = {
      title: "Task with details",
      status: "in_progress",
      priority: "high",
      projectId: "project-123",
      dueDate: "2025-01-15",
      description: "Some description",
    };
    expect(() => taskSchema.parse(taskWithOptional)).not.toThrow();
  });
});

describe("transactionSchema", () => {
  it("validates correct transaction", () => {
    const validTransaction = {
      date: "2025-01-15",
      type: "expense",
      amount: "100.50",
    };
    expect(() => transactionSchema.parse(validTransaction)).not.toThrow();
  });

  it("rejects zero amount", () => {
    const invalidTransaction = {
      date: "2025-01-15",
      type: "expense",
      amount: "0",
    };
    const result = transactionSchema.safeParse(invalidTransaction);
    expect(result.success).toBe(false);
  });

  it("rejects negative amount", () => {
    const invalidTransaction = {
      date: "2025-01-15",
      type: "income",
      amount: "-50",
    };
    const result = transactionSchema.safeParse(invalidTransaction);
    expect(result.success).toBe(false);
  });

  it("rejects non-numeric amount", () => {
    const invalidTransaction = {
      date: "2025-01-15",
      type: "expense",
      amount: "abc",
    };
    const result = transactionSchema.safeParse(invalidTransaction);
    expect(result.success).toBe(false);
  });
});

describe("categorySchema", () => {
  it("validates correct category", () => {
    const validCategory = {
      name: "Food",
      type: "expense",
      icon: "utensils",
      color: "#EF4444",
    };
    expect(() => categorySchema.parse(validCategory)).not.toThrow();
  });

  it("rejects empty name", () => {
    const invalidCategory = {
      name: "",
      type: "expense",
      icon: "utensils",
      color: "#EF4444",
    };
    const result = categorySchema.safeParse(invalidCategory);
    expect(result.success).toBe(false);
  });
});

describe("budgetSchema", () => {
  it("validates correct budget", () => {
    const validBudget = {
      limitAmount: "1000",
    };
    expect(() => budgetSchema.parse(validBudget)).not.toThrow();
  });

  it("validates budget with category", () => {
    const validBudget = {
      categoryId: "cat-123",
      limitAmount: "500.50",
    };
    expect(() => budgetSchema.parse(validBudget)).not.toThrow();
  });
});

describe("noteSchema", () => {
  it("validates correct note", () => {
    const validNote = {
      body: "Some note content",
    };
    expect(() => noteSchema.parse(validNote)).not.toThrow();
  });

  it("validates note with all fields", () => {
    const validNote = {
      title: "My Note",
      scopeType: "project",
      body: "Note content here",
    };
    expect(() => noteSchema.parse(validNote)).not.toThrow();
  });

  it("rejects empty body", () => {
    const invalidNote = {
      body: "",
    };
    const result = noteSchema.safeParse(invalidNote);
    expect(result.success).toBe(false);
  });
});

describe("projectSchema", () => {
  it("validates correct project", () => {
    const validProject = {
      name: "My Project",
    };
    expect(() => projectSchema.parse(validProject)).not.toThrow();
  });

  it("validates project with all fields", () => {
    const validProject = {
      name: "Full Project",
      description: "A detailed description",
      color: "#3B82F6",
    };
    expect(() => projectSchema.parse(validProject)).not.toThrow();
  });
});

describe("planItemSchema", () => {
  it("validates correct plan item", () => {
    const validItem = {
      title: "Morning routine",
    };
    expect(() => planItemSchema.parse(validItem)).not.toThrow();
  });

  it("validates item with taskId", () => {
    const validItem = {
      title: "Complete task",
      taskId: "task-123",
    };
    expect(() => planItemSchema.parse(validItem)).not.toThrow();
  });
});
