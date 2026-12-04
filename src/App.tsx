import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Filter,
  GraduationCap,
  ListTodo,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { StatsStrip } from './components/StatsStrip';
import { TaskCard } from './components/TaskCard';
import { TaskFormModal } from './components/TaskFormModal';
import {
  PriorityFilter,
  SortOption,
  Task,
  TaskFilter,
  TaskFormData,
} from './types/task';
import {
  loadTasksFromStorage,
  PRIORITY_WEIGHT,
  saveTasksToStorage,
} from './utils/storage';

function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [statusFilter, setStatusFilter] = useState<TaskFilter>('All');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('dueDateAsc');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'Completed').length;
    const pending = total - completed;
    return { total, pending, completed };
  }, [tasks]);

  const completionPercentage =
    counts.total > 0 ? Math.round((counts.completed / counts.total) * 100) : 0;

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (statusFilter !== 'All' && task.status !== statusFilter) {
          return false;
        }
        if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
          return false;
        }
        if (normalizedQuery) {
          const matchesTitle = task.title.toLowerCase().includes(normalizedQuery);
          const matchesDescription = task.description
            .toLowerCase()
            .includes(normalizedQuery);
          return matchesTitle || matchesDescription;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOption === 'dueDateAsc') {
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortOption === 'dueDateDesc') {
          return b.dueDate.localeCompare(a.dueDate);
        }
        if (sortOption === 'priorityDesc') {
          const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
          return diff !== 0 ? diff : a.dueDate.localeCompare(b.dueDate);
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }, [tasks, statusFilter, priorityFilter, searchQuery, sortOption]);

  const openCreateModal = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  const handleFormSubmit = (data: TaskFormData) => {
    const now = new Date().toISOString();

    if (editingTask) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === editingTask.id
            ? {
                ...item,
                title: data.title,
                description: data.description,
                dueDate: data.dueDate,
                priority: data.priority,
                updatedAt: now,
              }
            : item
        )
      );
      setToastMessage('Task updated.');
    } else {
      const newTask: Task = {
        id: generateTaskId(),
        title: data.title,
        description: data.description,
        dueDate: data.dueDate,
        priority: data.priority,
        status: 'Pending',
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => [newTask, ...prev]);
      setToastMessage('New task added.');
    }

    handleCloseForm();
  };

  const handleToggleStatus = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    const nextStatus = target.status === 'Completed' ? 'Pending' : 'Completed';
    const now = new Date().toISOString();

    setTasks((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus, updatedAt: now } : item
      )
    );
    setToastMessage(
      nextStatus === 'Completed' ? 'Task marked as completed.' : 'Task marked as pending.'
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingTask) return;
    setTasks((prev) => prev.filter((item) => item.id !== deletingTask.id));
    setDeletingTask(null);
    setToastMessage('Task deleted.');
  };

  const handleResetFilters = () => {
    setStatusFilter('All');
    setPriorityFilter('All');
    setSearchQuery('');
  };

  const hasActiveFilters =
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    searchQuery.trim().length > 0;

  const sidebarItems: Array<{
    key: TaskFilter;
    label: string;
    count: number;
    icon: typeof ListTodo;
  }> = [
    { key: 'All', label: 'All Tasks', count: counts.total, icon: ListTodo },
    { key: 'Pending', label: 'Pending', count: counts.pending, icon: Clock },
    { key: 'Completed', label: 'Completed', count: counts.completed, icon: CheckCircle2 },
  ];

  const priorityOptions: Array<{ value: PriorityFilter; label: string }> = [
    { value: 'All', label: 'All Priorities' },
    { value: 'High', label: 'High Priority' },
    { value: 'Medium', label: 'Medium Priority' },
    { value: 'Low', label: 'Low Priority' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="truncate text-base font-bold tracking-tight text-slate-900">
            Student Task Manager
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div className="space-y-6">
            <div>
              <p className="px-3 text-xs font-semibold text-slate-400">
                Task Views
              </p>
              <nav aria-label="Task status views" className="mt-2 space-y-1">
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
                  const active = statusFilter === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setStatusFilter(item.key)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 whitespace-nowrap">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          active ? 'text-blue-700' : 'text-slate-400'
                        }`}
                      >
                        {item.count}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div>
              <p className="px-3 text-xs font-semibold text-slate-400">
                Filter by Priority
              </p>
              <div className="mt-2 space-y-1">
                {priorityOptions.map((option) => {
                  const active = priorityFilter === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPriorityFilter(option.value)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        active
                          ? 'bg-blue-50 text-blue-700'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <span className="whitespace-nowrap">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-700">
              <span>Study Progress</span>
              <span className="font-mono font-semibold text-blue-700 tabular-nums">
                {completionPercentage}%
              </span>
            </div>
            <div
              className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-blue-100"
              role="progressbar"
              aria-valuenow={completionPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Task completion progress"
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-200"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-600 tabular-nums">
              {counts.completed} of {counts.total} tasks completed
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white lg:hidden">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  <span className="lg:hidden">Student Task Manager</span>
                  <span className="hidden lg:inline">Academic Task Dashboard</span>
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="space-y-6">
            {/* Summary Metrics */}
            <StatsStrip
              total={counts.total}
              pending={counts.pending}
              completed={counts.completed}
              activeFilter={statusFilter}
              onSelectFilter={setStatusFilter}
            />

            {/* Search & Filter Controls */}
            <section
              aria-label="Search and filter tasks"
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                {/* Search Input */}
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks by title or description..."
                    aria-label="Search tasks"
                    className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Status Filter Segmented Control */}
                <div
                  role="tablist"
                  aria-label="Filter tasks by status"
                  className="inline-flex rounded-lg bg-slate-100 p-1 self-start md:self-auto"
                >
                  {(['All', 'Pending', 'Completed'] as TaskFilter[]).map((tab) => {
                    const isActive = statusFilter === tab;
                    const tabCount =
                      tab === 'All'
                        ? counts.total
                        : tab === 'Pending'
                          ? counts.pending
                          : counts.completed;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setStatusFilter(tab)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-white text-blue-700 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <span>{tab}</span>
                        <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {tabCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Secondary Priority & Sort Row */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                    <Filter className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only">Priority:</span>
                    <select
                      value={priorityFilter}
                      onChange={(e) =>
                        setPriorityFilter(e.target.value as PriorityFilter)
                      }
                      aria-label="Filter by priority"
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    >
                      {priorityOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                    <ArrowUpDown
                      className="h-3.5 w-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    <span className="sr-only sm:not-sr-only">Sort:</span>
                    <select
                      value={sortOption}
                      onChange={(e) => setSortOption(e.target.value as SortOption)}
                      aria-label="Sort tasks"
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                    >
                      <option value="dueDateAsc">Due Date (Soonest)</option>
                      <option value="dueDateDesc">Due Date (Latest)</option>
                      <option value="priorityDesc">Priority (High to Low)</option>
                      <option value="newest">Recently Added</option>
                    </select>
                  </label>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
                  <span>
                    Showing {filteredTasks.length} of {counts.total}{' '}
                    {counts.total === 1 ? 'task' : 'tasks'}
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="font-medium text-blue-600 hover:text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Task List */}
            <section aria-label="Task list" className="space-y-3">
              {tasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <ListTodo className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-slate-900">
                    No tasks added yet
                  </h2>
                  <p className="mt-1.5 max-w-sm text-sm text-slate-600">
                    Keep track of homework, exam prep, and project deadlines in one
                    place. Create your first task to get started.
                  </p>
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Your First Task</span>
                  </button>
                </div>
              ) : filteredTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                    <Search className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="mt-3.5 text-base font-semibold text-slate-900">
                    No matching tasks found
                  </h2>
                  <p className="mt-1 max-w-sm text-sm text-slate-600">
                    Try adjusting your search keywords or switching your status and
                    priority filters.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    Clear All Filters
                  </button>
                </div>
              ) : (
                filteredTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onToggleStatus={handleToggleStatus}
                    onEdit={openEditModal}
                    onDeleteRequest={setDeletingTask}
                  />
                ))
              )}
            </section>
          </div>
        </main>
      </div>

      {/* Create / Edit Modal */}
      <TaskFormModal
        isOpen={isFormOpen}
        editingTask={editingTask}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        task={deletingTask}
        onCancel={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Subtle Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 rounded-lg border border-blue-200 bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-blue-400" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
