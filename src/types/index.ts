export interface Task {
  id: string;
  title: string;
  description: string;
  clientId: string | null;
  projectId: string | null;
  deadline: string | null;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  createdAt: string;
  tags: string[];
  timeSpent?: number; // in minutes
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  hourlyRate: number;
  createdAt: string;
}

export interface Payment {
  id: string;
  amount: number;
  clientId: string;
  projectId: string | null;
  invoiceId: string | null;
  date: string;
  status: 'pending' | 'paid' | 'overdue';
  method: string;
  notes: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  date: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  notes: string;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  clientId: string;
  budget: number;
  deadline: string | null;
  status: 'planning' | 'active' | 'on-hold' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface Settings {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  taxId: string;
  logo: string | null;
  defaultTaxRate: number;
  currency: string;
  paymentTerms: string;
  theme: 'light' | 'dark' | 'system';
}

export interface AppData {
  tasks: Task[];
  clients: Client[];
  payments: Payment[];
  invoices: Invoice[];
  projects: Project[];
  settings: Settings;
}

