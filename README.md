# Student Task Manager

A clean, responsive **Student Task Manager** web application designed to help students organize and manage their academic assignments, deadlines, and study priorities. All tasks are stored locally in the browser using **Local Storage**, so data remains available after refreshing the page without requiring an external database or backend.

## Features

- **Create Tasks**: Add new academic tasks with a title, description, due date, and priority level (`High`, `Medium`, `Low`). Includes inline validation for empty required fields.
- **View & Track Tasks**: Displays each task's title, description, due date (with overdue and due-soon cues), priority, and status (`Pending` or `Completed`).
- **Update & Toggle Status**: Edit existing task details at any time and toggle tasks between `Pending` and `Completed` with one click.
- **Delete with Confirmation**: Safely remove tasks via an explicit confirmation dialog before deletion.
- **Dashboard Summary**: Live counters for **Total Tasks**, **Pending Tasks**, and **Completed Tasks**, plus an overall completion progress bar.
- **Search, Filter & Sort**:
  - Real-time search across task titles and descriptions.
  - Status filters for **All**, **Pending**, and **Completed** tasks.
  - Priority filtering (`All Priorities`, `High`, `Medium`, `Low`) and sorting by due date, priority, or recently added.
- **Persistent Browser Storage**: Automatically saves all changes to `localStorage` (`student_task_manager_tasks_v1`).
- **Responsive Blue & White Interface**: Mobile-friendly layout with accessible controls and keyboard support (`Escape` to close modals).

## Technologies Used

- **React 19** + **TypeScript**
- **Vite** (Development server & production bundler)
- **Tailwind CSS v4** (Responsive blue & white styling)
- **Lucide React** (Icons)
- **Browser Local Storage** (Client-side persistence)

## Project Structure

```text
├── index.html                        # Entry HTML & Google Fonts
├── package.json                      # Dependencies & npm scripts
├── README.md                         # Project documentation
└── src/
    ├── App.tsx                       # Main dashboard, state, filtering & sorting
    ├── index.css                     # Tailwind CSS setup & typography theme
    ├── main.tsx                      # React root mount
    ├── types/
    │   └── task.ts                   # TypeScript interfaces for tasks & filters
    ├── utils/
    │   └── storage.ts                # Local Storage helpers, date formatting & starter data
    └── components/
        ├── DeleteConfirmModal.tsx    # Confirmation dialog for deleting tasks
        ├── StatsStrip.tsx            # Total, Pending & Completed summary cards
        ├── TaskCard.tsx              # Individual task display & quick actions
        └── TaskFormModal.tsx         # Add / Edit task modal with input validation
```

## How to Run Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Type-check & build for production**:
   ```bash
   npm run lint
   npm run build
   ```
