export type Priority = 'High' | 'Medium' | 'Low';

export type TaskStatus = 'Pending' | 'Completed';

export type TaskFilter = 'All' | 'Pending' | 'Completed';

export type PriorityFilter = 'All' | Priority;

export type SortOption = 'dueDateAsc' | 'dueDateDesc' | 'priorityDesc' | 'newest';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormData {
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
}

export interface TaskFormErrors {
  title?: string;
  description?: string;
  dueDate?: string;
}
