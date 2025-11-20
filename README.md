# Freelance Dashboard

A modern, fully responsive freelancing management dashboard built with React, TypeScript, and Tailwind CSS. Manage your tasks, clients, projects, payments, and invoices all in one place.

![Freelance Dashboard](https://img.shields.io/badge/React-18+-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-blue)

## Features

### 🎯 Core Modules

- **Dashboard** - Overview with key metrics, revenue charts, and recent activity
- **Task Management** - Create, edit, delete tasks with priorities, deadlines, and status tracking
- **Client Management** - Comprehensive client database with contact information
- **Project Management** - Track projects linked to clients with budgets and deadlines
- **Payment Tracking** - Record and track payments with status (pending/paid/overdue)
- **Invoice Generator** - Professional invoice creation with PDF export
- **Settings** - Configure business information, invoice settings, and data management

### ✨ Key Features

- **Full CRUD Operations** - Create, read, update, and delete for all entities
- **PDF Invoice Generation** - Export professional invoices as PDF
- **Data Persistence** - All data stored in localStorage (ready for backend migration)
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Modern UI** - Built with shadcn/ui components and Tailwind CSS
- **Type Safety** - Full TypeScript support
- **Sample Data** - Load sample data for quick demonstration
- **Data Export/Import** - Backup and restore your data

## Tech Stack

- **Frontend Framework**: React 18+ with TypeScript
- **Styling**: Tailwind CSS 4.1
- **UI Components**: shadcn/ui (Radix UI primitives)
- **State Management**: Zustand
- **Routing**: React Router v6
- **Charts**: Recharts
- **PDF Generation**: jsPDF + html2canvas
- **Date Handling**: date-fns
- **Icons**: Lucide React
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+ (required for Vite 7)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd freelance_dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui components
│   ├── shared/          # Shared components (Layout, Sidebar)
│   ├── dashboard/       # Dashboard-specific components
│   ├── tasks/           # Task management components
│   ├── clients/         # Client management components
│   ├── payments/        # Payment tracking components
│   ├── invoices/        # Invoice components
│   └── projects/        # Project management components
├── hooks/               # Custom React hooks
├── lib/
│   ├── utils.ts        # Utility functions
│   └── storage.ts       # LocalStorage management
├── types/               # TypeScript type definitions
├── store/               # Zustand store
└── pages/               # Page components
    ├── Dashboard.tsx
    ├── Tasks.tsx
    ├── Clients.tsx
    ├── Projects.tsx
    ├── Payments.tsx
    ├── Invoices.tsx
    └── Settings.tsx
```

## Usage Guide

### Getting Started with Sample Data

1. Navigate to **Settings** → **Data Management**
2. Click **Load Sample Data**
3. Confirm to load sample clients, projects, tasks, invoices, and payments

### Creating Your First Invoice

1. Go to **Invoices** page
2. Click **New Invoice**
3. Select a client
4. Add line items (description, quantity, rate)
5. Set tax rate and discount if needed
6. Click **Create**
7. Use **Preview** to see the invoice
8. Click **Download PDF** to export

### Managing Tasks

1. Go to **Tasks** page
2. Click **New Task**
3. Fill in task details:
   - Title and description
   - Assign to client/project (optional)
   - Set priority (low/medium/high)
   - Set status (todo/in-progress/review/completed)
   - Set deadline
4. Use filters to find specific tasks

### Tracking Payments

1. Go to **Payments** page
2. Click **Record Payment**
3. Enter payment details:
   - Amount
   - Client
   - Date
   - Status (pending/paid/overdue)
   - Payment method
4. Link to invoice or project (optional)

### Configuring Settings

1. Go to **Settings** page
2. **Business Info**: Enter your business details (used in invoices)
3. **Invoice Settings**: Set default tax rate, currency, payment terms
4. **Appearance**: Choose theme (light/dark/system)
5. **Data Management**: Export, import, or clear data

## Data Structure

### Tasks
- `id`, `title`, `description`, `clientId`, `projectId`, `deadline`, `priority`, `status`, `createdAt`, `tags`, `timeSpent`

### Clients
- `id`, `name`, `email`, `phone`, `company`, `address`, `hourlyRate`, `createdAt`

### Projects
- `id`, `name`, `description`, `clientId`, `budget`, `deadline`, `status`, `createdAt`

### Payments
- `id`, `amount`, `clientId`, `projectId`, `invoiceId`, `date`, `status`, `method`, `notes`

### Invoices
- `id`, `invoiceNumber`, `clientId`, `items[]`, `subtotal`, `tax`, `discount`, `total`, `date`, `dueDate`, `status`, `notes`, `createdAt`

## Data Persistence

All data is stored in browser localStorage under the key `freelance_dashboard_data`. This makes it:
- ✅ Persistent across sessions
- ✅ Easy to export/import
- ✅ Ready for backend migration (structured JSON format)

### Exporting Data

1. Go to **Settings** → **Data Management**
2. Click **Export Data**
3. A JSON file will be downloaded

### Importing Data

1. Go to **Settings** → **Data Management**
2. Click **Import Data**
3. Select your backup JSON file
4. Page will refresh with imported data

## Backend Migration Path

The data structure is designed to be easily migrated to a backend API:

1. **API Endpoints**: Create RESTful endpoints matching the store actions
2. **Authentication**: Add auth layer (JWT, OAuth, etc.)
3. **Database**: Use the same data structure in your database
4. **State Management**: Replace localStorage calls with API calls
5. **Real-time Updates**: Add WebSocket support for live updates

Example API structure:
```
GET    /api/tasks
POST   /api/tasks
PUT    /api/tasks/:id
DELETE /api/tasks/:id
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

### Code Style

- TypeScript strict mode enabled
- ESLint for code quality
- Prettier recommended for formatting

### Adding New Features

1. Define types in `src/types/index.ts`
2. Add store actions in `src/store/useStore.ts`
3. Create components in appropriate directories
4. Add routes in `src/App.tsx`

## Troubleshooting

### Build Errors

If you encounter build errors related to Tailwind CSS:
- Ensure Node.js version is 20.19+ or 22.12+
- Try deleting `node_modules` and reinstalling: `rm -rf node_modules && npm install`

### Data Not Persisting

- Check browser localStorage is enabled
- Clear browser cache and try again
- Check browser console for errors

### PDF Generation Issues

- Ensure html2canvas and jsPDF are properly installed
- Check browser console for CORS or rendering errors
- Try a different browser

## Future Enhancements

- [ ] Kanban board view for tasks
- [ ] Calendar view for deadlines
- [ ] Time tracking with timer
- [ ] Recurring invoices
- [ ] Email integration
- [ ] Expense tracking
- [ ] Multi-currency support
- [ ] Team collaboration features
- [ ] Client portal
- [ ] Advanced analytics and reports

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

Built with ❤️ using React, TypeScript, and Tailwind CSS
