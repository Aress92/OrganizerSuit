import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Formatowanie walut
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
  }).format(amount);
}

// Formatowanie daty (krótka forma)
export function formatDate(date: string | null): string {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('pl-PL', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

// Formatowanie daty (pełna forma z dniem tygodnia)
export function formatDateFull(date: string): string {
  return new Date(date).toLocaleDateString('pl-PL', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

// Formatowanie miesiąca i roku (np. "styczeń 2025")
export function formatMonth(month: number, year: number): string {
  const date = new Date(year, month - 1);
  return date.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
}
