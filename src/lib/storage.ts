import type { AppData, Settings } from "../types";

const STORAGE_KEY = "freelance_dashboard_data";

const defaultSettings: Settings = {
  businessName: "My Business",
  businessEmail: "business@example.com",
  businessPhone: "+1 (555) 000-0000",
  businessAddress: "123 Business St, City, State 12345",
  taxId: "",
  logo: null,
  defaultTaxRate: 0,
  currency: "USD",
  paymentTerms: "Net 30",
  theme: "system",
};

export function loadData(): AppData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      // Ensure all required fields exist
      return {
        tasks: data.tasks || [],
        clients: data.clients || [],
        payments: data.payments || [],
        invoices: data.invoices || [],
        projects: data.projects || [],
        settings: { ...defaultSettings, ...data.settings },
      };
    }
  } catch (error) {
    console.error("Error loading data:", error);
  }
  return {
    tasks: [],
    clients: [],
    payments: [],
    invoices: [],
    projects: [],
    settings: defaultSettings,
  };
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving data:", error);
  }
}

export function exportData(): string {
  const data = loadData();
  return JSON.stringify(data, null, 2);
}

export function importData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString);
    saveData(data);
    return true;
  } catch (error) {
    console.error("Error importing data:", error);
    return false;
  }
}

export function clearData(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function initializeSampleData(): AppData {
  const now = new Date();
  const sampleData: AppData = {
    clients: [
      {
        id: "client-1",
        name: "Acme Corporation",
        email: "contact@acme.com",
        phone: "+1 (555) 123-4567",
        company: "Acme Corporation",
        address: "123 Business Ave, New York, NY 10001",
        hourlyRate: 75,
        createdAt: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "client-2",
        name: "TechStart Inc",
        email: "hello@techstart.com",
        phone: "+1 (555) 234-5678",
        company: "TechStart Inc",
        address: "456 Innovation St, San Francisco, CA 94102",
        hourlyRate: 100,
        createdAt: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "client-3",
        name: "Design Studio",
        email: "info@designstudio.com",
        phone: "+1 (555) 345-6789",
        company: "Design Studio",
        address: "789 Creative Blvd, Los Angeles, CA 90001",
        hourlyRate: 85,
        createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    projects: [
      {
        id: "project-1",
        name: "Website Redesign",
        description: "Complete redesign of company website with modern UI/UX",
        clientId: "client-1",
        budget: 5000,
        deadline: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: "active",
        createdAt: new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "project-2",
        name: "Mobile App Development",
        description: "iOS and Android app development",
        clientId: "client-2",
        budget: 15000,
        deadline: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000).toISOString(),
        status: "active",
        createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "project-3",
        name: "Brand Identity",
        description: "Logo design and brand guidelines",
        clientId: "client-3",
        budget: 3000,
        deadline: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        status: "planning",
        createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    tasks: [
      {
        id: "task-1",
        title: "Design homepage mockup",
        description: "Create initial design mockup for homepage",
        clientId: "client-1",
        projectId: "project-1",
        deadline: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "high",
        status: "in-progress",
        createdAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ["design", "ui"],
      },
      {
        id: "task-2",
        title: "Implement user authentication",
        description: "Set up login and registration system",
        clientId: "client-2",
        projectId: "project-2",
        deadline: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "high",
        status: "todo",
        createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ["development", "backend"],
      },
      {
        id: "task-3",
        title: "Create logo concepts",
        description: "Develop 3 initial logo concepts for client review",
        clientId: "client-3",
        projectId: "project-3",
        deadline: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "medium",
        status: "in-progress",
        createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ["design", "branding"],
      },
      {
        id: "task-4",
        title: "Code review and testing",
        description: "Review code and perform comprehensive testing",
        clientId: "client-1",
        projectId: "project-1",
        deadline: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "medium",
        status: "review",
        createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ["development", "qa"],
      },
      {
        id: "task-5",
        title: "Project documentation",
        description: "Write comprehensive project documentation",
        clientId: "client-2",
        projectId: "project-2",
        deadline: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "low",
        status: "completed",
        createdAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        tags: ["documentation"],
      },
    ],
    invoices: [
      {
        id: "invoice-1",
        invoiceNumber: "INV-202412-0001",
        clientId: "client-1",
        items: [
          {
            id: "item-1",
            description: "Website Design - Homepage",
            quantity: 10,
            rate: 75,
            amount: 750,
          },
          {
            id: "item-2",
            description: "Website Design - About Page",
            quantity: 5,
            rate: 75,
            amount: 375,
          },
        ],
        subtotal: 1125,
        tax: 112.5,
        discount: 0,
        total: 1237.5,
        date: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        status: "sent",
        notes: "Payment due within 30 days",
        createdAt: new Date(now.getTime() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "invoice-2",
        invoiceNumber: "INV-202412-0002",
        clientId: "client-2",
        items: [
          {
            id: "item-3",
            description: "Mobile App Development - Phase 1",
            quantity: 40,
            rate: 100,
            amount: 4000,
          },
        ],
        subtotal: 4000,
        tax: 400,
        discount: 200,
        total: 4200,
        date: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        dueDate: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString(),
        status: "paid",
        notes: "Thank you for your business!",
        createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    payments: [
      {
        id: "payment-1",
        amount: 4200,
        clientId: "client-2",
        projectId: "project-2",
        invoiceId: "invoice-2",
        date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        status: "paid",
        method: "Bank Transfer",
        notes: "Payment received for Phase 1",
      },
      {
        id: "payment-2",
        amount: 1500,
        clientId: "client-1",
        projectId: "project-1",
        invoiceId: null,
        date: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        status: "paid",
        method: "PayPal",
        notes: "Advance payment",
      },
      {
        id: "payment-3",
        amount: 1237.5,
        clientId: "client-1",
        projectId: "project-1",
        invoiceId: "invoice-1",
        date: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        status: "pending",
        method: "Bank Transfer",
        notes: "Awaiting payment",
      },
    ],
    settings: {
      ...defaultSettings,
      businessName: "FreelanceHub",
      businessEmail: "hello@freelancehub.com",
      businessPhone: "+1 (555) 123-4567",
      businessAddress: "123 Freelance St, Remote, USA 12345",
      defaultTaxRate: 10,
      currency: "USD",
      paymentTerms: "Net 30",
    },
  };
  
  return sampleData;
}

