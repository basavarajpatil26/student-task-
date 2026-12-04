import { Priority, Task } from '../types/task';

export const STORAGE_KEY = 'student_task_manager_tasks_v1';

function getOffsetDateString(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getInitialStarterTasks(): Task[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'task-starter-1',
      title: 'Submit Calculus III Problem Set 6',
      description:
        'Complete vector calculus integration exercises (sections 16.4–16.6) and upload scanned PDF to the course portal.',
      dueDate: getOffsetDateString(2),
      priority: 'High',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-starter-2',
      title: 'Review Cell Biology Lab Report Draft',
      description:
        'Proofread methodology, verify microscope measurement tables, and format APA citations before lab partner review.',
      dueDate: getOffsetDateString(5),
      priority: 'Medium',
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'task-starter-3',
      title: 'Outline Modern World History Essay',
      description:
        'Organize primary sources and draft thesis statement covering post-war industrial reconstruction.',
      dueDate: getOffsetDateString(-1),
      priority: 'Low',
      status: 'Completed',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function loadTasksFromStorage(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const starter = getInitialStarterTasks();
      saveTasksToStorage(starter);
      return starter;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is Task =>
        item &&
        typeof item.id === 'string' &&
        typeof item.title === 'string' &&
        typeof item.description === 'string' &&
        typeof item.dueDate === 'string' &&
        (item.priority === 'High' || item.priority === 'Medium' || item.priority === 'Low') &&
        (item.status === 'Pending' || item.status === 'Completed')
    );
  } catch {
    return [];
  }
}

export function saveTasksToStorage(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function formatDueDate(dateStr: string): string {
  if (!dateStr) return 'No due date';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDueDateState(dateStr: string, status: Task['status']): {
  label: string;
  isOverdue: boolean;
  isDueSoon: boolean;
} {
  if (status === 'Completed') {
    return { label: formatDueDate(dateStr), isOverdue: false, isDueSoon: false };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) {
    return { label: dateStr, isOverdue: false, isDueSoon: false };
  }
  const target = new Date(year, month - 1, day);
  target.setHours(0, 0, 0, 0);

  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays);
    return {
      label: `${formatDueDate(dateStr)} · ${overdueDays}d overdue`,
      isOverdue: true,
      isDueSoon: false,
    };
  }
  if (diffDays === 0) {
    return {
      label: `${formatDueDate(dateStr)} · Due today`,
      isOverdue: false,
      isDueSoon: true,
    };
  }
  if (diffDays === 1) {
    return {
      label: `${formatDueDate(dateStr)} · Due tomorrow`,
      isOverdue: false,
      isDueSoon: true,
    };
  }
  return {
    label: formatDueDate(dateStr),
    isOverdue: false,
    isDueSoon: false,
  };
}

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};
