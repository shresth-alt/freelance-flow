import { create } from "zustand";
import type { AppData, Task, Client, Payment, Invoice, Project, Settings } from "../types";
import { loadData, saveData } from "../lib/storage";
import { generateId, generateInvoiceNumber } from "../lib/utils";

interface Store extends AppData {
  // Actions
  addTask: (task: Omit<Task, "id" | "createdAt">) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  
  addClient: (client: Omit<Client, "id" | "createdAt">) => void;
  updateClient: (id: string, client: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  
  addPayment: (payment: Omit<Payment, "id">) => void;
  updatePayment: (id: string, payment: Partial<Payment>) => void;
  deletePayment: (id: string) => void;
  
  addInvoice: (invoice: Omit<Invoice, "id" | "invoiceNumber" | "createdAt">) => void;
  updateInvoice: (id: string, invoice: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  
  addProject: (project: Omit<Project, "id" | "createdAt">) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  
  updateSettings: (settings: Partial<Settings>) => void;
  
  // Computed getters
  getClientById: (id: string) => Client | undefined;
  getProjectById: (id: string) => Project | undefined;
  getTasksByClient: (clientId: string) => Task[];
  getTasksByProject: (projectId: string) => Task[];
  getPaymentsByClient: (clientId: string) => Payment[];
  getInvoicesByClient: (clientId: string) => Invoice[];
}

export const useStore = create<Store>((set, get) => {
  // Load initial data
  const initialData = loadData();
  
  return {
    ...initialData,
    
    // Task actions
    addTask: (task) => {
      const newTask: Task = {
        ...task,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      set((state) => {
        const newState = { ...state, tasks: [...state.tasks, newTask] };
        saveData(newState);
        return newState;
      });
    },
    
    updateTask: (id, updates) => {
      set((state) => {
        const newState = {
          ...state,
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        };
        saveData(newState);
        return newState;
      });
    },
    
    deleteTask: (id) => {
      set((state) => {
        const newState = {
          ...state,
          tasks: state.tasks.filter((t) => t.id !== id),
        };
        saveData(newState);
        return newState;
      });
    },
    
    // Client actions
    addClient: (client) => {
      const newClient: Client = {
        ...client,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      set((state) => {
        const newState = { ...state, clients: [...state.clients, newClient] };
        saveData(newState);
        return newState;
      });
    },
    
    updateClient: (id, updates) => {
      set((state) => {
        const newState = {
          ...state,
          clients: state.clients.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        };
        saveData(newState);
        return newState;
      });
    },
    
    deleteClient: (id) => {
      set((state) => {
        const newState = {
          ...state,
          clients: state.clients.filter((c) => c.id !== id),
        };
        saveData(newState);
        return newState;
      });
    },
    
    // Payment actions
    addPayment: (payment) => {
      const newPayment: Payment = {
        ...payment,
        id: generateId(),
      };
      set((state) => {
        const newState = { ...state, payments: [...state.payments, newPayment] };
        saveData(newState);
        return newState;
      });
    },
    
    updatePayment: (id, updates) => {
      set((state) => {
        const newState = {
          ...state,
          payments: state.payments.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        };
        saveData(newState);
        return newState;
      });
    },
    
    deletePayment: (id) => {
      set((state) => {
        const newState = {
          ...state,
          payments: state.payments.filter((p) => p.id !== id),
        };
        saveData(newState);
        return newState;
      });
    },
    
    // Invoice actions
    addInvoice: (invoice) => {
      const lastInvoice = get().invoices
        .filter((inv) => inv.invoiceNumber.startsWith(`INV-${new Date().getFullYear()}`))
        .sort((a, b) => b.invoiceNumber.localeCompare(a.invoiceNumber))[0];
      
      const lastNumber = lastInvoice
        ? parseInt(lastInvoice.invoiceNumber.split("-")[2] || "0")
        : 0;
      
      const newInvoice: Invoice = {
        ...invoice,
        id: generateId(),
        invoiceNumber: generateInvoiceNumber(lastNumber),
        createdAt: new Date().toISOString(),
      };
      set((state) => {
        const newState = { ...state, invoices: [...state.invoices, newInvoice] };
        saveData(newState);
        return newState;
      });
    },
    
    updateInvoice: (id, updates) => {
      set((state) => {
        const newState = {
          ...state,
          invoices: state.invoices.map((inv) => (inv.id === id ? { ...inv, ...updates } : inv)),
        };
        saveData(newState);
        return newState;
      });
    },
    
    deleteInvoice: (id) => {
      set((state) => {
        const newState = {
          ...state,
          invoices: state.invoices.filter((inv) => inv.id !== id),
        };
        saveData(newState);
        return newState;
      });
    },
    
    // Project actions
    addProject: (project) => {
      const newProject: Project = {
        ...project,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      set((state) => {
        const newState = { ...state, projects: [...state.projects, newProject] };
        saveData(newState);
        return newState;
      });
    },
    
    updateProject: (id, updates) => {
      set((state) => {
        const newState = {
          ...state,
          projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        };
        saveData(newState);
        return newState;
      });
    },
    
    deleteProject: (id) => {
      set((state) => {
        const newState = {
          ...state,
          projects: state.projects.filter((p) => p.id !== id),
        };
        saveData(newState);
        return newState;
      });
    },
    
    // Settings actions
    updateSettings: (updates) => {
      set((state) => {
        const newState = {
          ...state,
          settings: { ...state.settings, ...updates },
        };
        saveData(newState);
        return newState;
      });
    },
    
    // Getters
    getClientById: (id) => get().clients.find((c) => c.id === id),
    getProjectById: (id) => get().projects.find((p) => p.id === id),
    getTasksByClient: (clientId) => get().tasks.filter((t) => t.clientId === clientId),
    getTasksByProject: (projectId) => get().tasks.filter((t) => t.projectId === projectId),
    getPaymentsByClient: (clientId) => get().payments.filter((p) => p.clientId === clientId),
    getInvoicesByClient: (clientId) => get().invoices.filter((inv) => inv.clientId === clientId),
  };
});

