import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Polish translations
import plCommon from './locales/pl/common.json';
import plSidebar from './locales/pl/sidebar.json';
import plSettings from './locales/pl/settings.json';
import plDashboard from './locales/pl/dashboard.json';
import plTasks from './locales/pl/tasks.json';
import plProjects from './locales/pl/projects.json';
import plDayPlan from './locales/pl/dayPlan.json';
import plNotes from './locales/pl/notes.json';
import plTransactions from './locales/pl/transactions.json';
import plCategories from './locales/pl/categories.json';
import plBudgets from './locales/pl/budgets.json';
import plReports from './locales/pl/reports.json';
import plImportExport from './locales/pl/importExport.json';

// English translations
import enCommon from './locales/en/common.json';
import enSidebar from './locales/en/sidebar.json';
import enSettings from './locales/en/settings.json';
import enDashboard from './locales/en/dashboard.json';
import enTasks from './locales/en/tasks.json';
import enProjects from './locales/en/projects.json';
import enDayPlan from './locales/en/dayPlan.json';
import enNotes from './locales/en/notes.json';
import enTransactions from './locales/en/transactions.json';
import enCategories from './locales/en/categories.json';
import enBudgets from './locales/en/budgets.json';
import enReports from './locales/en/reports.json';
import enImportExport from './locales/en/importExport.json';

export const defaultNS = 'common';

export const resources = {
  pl: {
    common: plCommon,
    sidebar: plSidebar,
    settings: plSettings,
    dashboard: plDashboard,
    tasks: plTasks,
    projects: plProjects,
    dayPlan: plDayPlan,
    notes: plNotes,
    transactions: plTransactions,
    categories: plCategories,
    budgets: plBudgets,
    reports: plReports,
    importExport: plImportExport,
  },
  en: {
    common: enCommon,
    sidebar: enSidebar,
    settings: enSettings,
    dashboard: enDashboard,
    tasks: enTasks,
    projects: enProjects,
    dayPlan: enDayPlan,
    notes: enNotes,
    transactions: enTransactions,
    categories: enCategories,
    budgets: enBudgets,
    reports: enReports,
    importExport: enImportExport,
  },
} as const;

export type SupportedLanguage = keyof typeof resources;

i18n.use(initReactI18next).init({
  resources,
  lng: 'pl',
  fallbackLng: 'pl',
  defaultNS,
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export default i18n;
