import { z } from 'zod';

// Task validation schema
export const taskSchema = z.object({
  title: z.string()
    .min(1, 'Tytuł jest wymagany')
    .max(200, 'Tytuł może mieć maksymalnie 200 znaków'),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.enum(['low', 'medium', 'high']),
  projectId: z.string().optional(),
  dueDate: z.string().optional(),
  description: z.string().max(2000, 'Opis może mieć maksymalnie 2000 znaków').optional(),
});

export type TaskFormValues = z.infer<typeof taskSchema>;

// Transaction validation schema
export const transactionSchema = z.object({
  date: z.string().min(1, 'Data jest wymagana'),
  type: z.enum(['income', 'expense']),
  amount: z.string()
    .min(1, 'Kwota jest wymagana')
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: 'Kwota musi być liczbą większą od 0',
    }),
  categoryId: z.string().optional(),
  description: z.string().max(500, 'Opis może mieć maksymalnie 500 znaków').optional(),
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;

// Category validation schema
export const categorySchema = z.object({
  name: z.string()
    .min(1, 'Nazwa jest wymagana')
    .max(100, 'Nazwa może mieć maksymalnie 100 znaków'),
  type: z.enum(['income', 'expense']),
  icon: z.string().min(1, 'Ikona jest wymagana'),
  color: z.string().min(1, 'Kolor jest wymagany'),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;

// Budget validation schema
export const budgetSchema = z.object({
  categoryId: z.string().optional(),
  limitAmount: z.string()
    .min(1, 'Limit jest wymagany')
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: 'Limit musi być liczbą większą od 0',
    }),
});

export type BudgetFormValues = z.infer<typeof budgetSchema>;

// Note validation schema
export const noteSchema = z.object({
  title: z.string().max(200, 'Tytuł może mieć maksymalnie 200 znaków').optional(),
  scopeType: z.enum(['day', 'project', 'general']).optional(),
  body: z.string()
    .min(1, 'Treść jest wymagana')
    .max(10000, 'Treść może mieć maksymalnie 10000 znaków'),
});

export type NoteFormValues = z.infer<typeof noteSchema>;

// Project validation schema
export const projectSchema = z.object({
  name: z.string()
    .min(1, 'Nazwa jest wymagana')
    .max(100, 'Nazwa może mieć maksymalnie 100 znaków'),
  description: z.string().max(500, 'Opis może mieć maksymalnie 500 znaków').optional(),
  color: z.string().optional(),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;

// Daily plan item validation schema
export const planItemSchema = z.object({
  title: z.string()
    .min(1, 'Tytuł jest wymagany')
    .max(200, 'Tytuł może mieć maksymalnie 200 znaków'),
  taskId: z.string().optional(),
});

export type PlanItemFormValues = z.infer<typeof planItemSchema>;
