import { create } from 'zustand';
import type { User, CreditApplication, FraudAlert } from '../types';
import { USERS, APPLICATIONS, FRAUD_ALERTS } from '../data/mockData';

type Page = 'login' | 'dashboard' | 'assessment' | 'fraud' | 'models' | 'audit' | 'users';

interface AppState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // Navigation
  currentPage: Page;
  setPage: (page: Page) => void;

  // Applications
  applications: CreditApplication[];
  addApplication: (app: CreditApplication) => void;
  updateApplicationStatus: (id: string, status: CreditApplication['status']) => void;

  // Fraud
  fraudAlerts: FraudAlert[];
  updateFraudStatus: (id: string, status: FraudAlert['status']) => void;

  // Users
  users: User[];
  updateUserStatus: (id: string, status: User['status']) => void;

  // UI state
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  notification: { message: string; type: 'success' | 'error' | 'warning' | 'info' } | null;
  setNotification: (n: AppState['notification']) => void;
}

export const useStore = create<AppState>((set) => ({
  // Auth
  currentUser: null,
  isAuthenticated: false,
  login: (email, _password) => {
    const user = USERS.find(u => u.email === email && u.status === 'Active');
    if (user) {
      set({ currentUser: user, isAuthenticated: true, currentPage: 'dashboard' });
      return true;
    }
    return false;
  },
  logout: () => set({ currentUser: null, isAuthenticated: false, currentPage: 'login' }),

  // Navigation
  currentPage: 'login',
  setPage: (page) => set({ currentPage: page }),

  // Applications
  applications: APPLICATIONS,
  addApplication: (app) => set(s => ({ applications: [app, ...s.applications] })),
  updateApplicationStatus: (id, status) =>
    set(s => ({
      applications: s.applications.map(a => a.id === id ? { ...a, status } : a),
    })),

  // Fraud
  fraudAlerts: FRAUD_ALERTS,
  updateFraudStatus: (id, status) =>
    set(s => ({
      fraudAlerts: s.fraudAlerts.map(a => a.id === id ? { ...a, status } : a),
    })),

  // Users
  users: USERS,
  updateUserStatus: (id, status) =>
    set(s => ({
      users: s.users.map(u => u.id === id ? { ...u, status } : u),
    })),

  // UI
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  notification: null,
  setNotification: (n) => {
    set({ notification: n });
    if (n) setTimeout(() => set({ notification: null }), 4000);
  },
}));
