import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Calendar, Flag, X } from 'lucide-react';
import { Priority, Task, TaskFormData, TaskFormErrors } from '../types/task';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => void;
}

const PRIORITIES: Array<{
  value: Priority;
  label: string;
  description: string;
  activeClass: string;
}> = [
  {
    value: 'Low',
    label: 'Low',
    description: 'Flexible timeline',
    activeClass: 'border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600/20',
  },
  {
    value: 'Medium',
    label: 'Medium',
    description: 'Standard coursework',
    activeClass: 'border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600/20',
  },
  {
    value: 'High',
    label: 'High',
    description: 'Urgent deadline',
    activeClass: 'border-blue-600 bg-blue-50 text-blue-800 ring-1 ring-blue-600/20',
  },
];

export function TaskFormModal({
  isOpen,
  editingTask,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [errors, setErrors] = useState<TaskFormErrors>({});

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
    } else {
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('Medium');
    }
    setErrors({});

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);

    return () => window.clearTimeout(timer);
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validate = (): TaskFormErrors => {
    const nextErrors: TaskFormErrors = {};
    if (!title.trim()) {
      nextErrors.title = 'Please enter a task title.';
    }
    if (!description.trim()) {
      nextErrors.description = 'Please enter a task description.';
    }
    if (!dueDate.trim()) {
      nextErrors.dueDate = 'Please select a due date.';
    }
    return nextErrors;
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (validationErrors.title) {
        titleInputRef.current?.focus();
      }
      return;
    }

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate.trim(),
      priority,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="task-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {editingTask ? 'Edit Task' : 'Add New Task'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {editingTask
                ? 'Update the details for this academic task.'
                : 'Fill in the details below to add a new task to your schedule.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} noValidate className="space-y-5 p-6">
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-medium text-slate-800"
            >
              Task Title <span className="text-rose-600">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title && e.target.value.trim()) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              placeholder="e.g., Complete Linear Algebra Worksheet 4"
              maxLength={120}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/20'
              }`}
            />
            {errors.title && (
              <p
                id="task-title-error"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.title}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="block text-sm font-medium text-slate-800"
            >
              Description <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="task-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description && e.target.value.trim()) {
                  setErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              placeholder="Add assignment notes, chapter numbers, or submission details..."
              maxLength={500}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={
                errors.description ? 'task-description-error' : undefined
              }
              className={`mt-1.5 block w-full resize-y rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.description
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/20'
              }`}
            />
            {errors.description && (
              <p
                id="task-description-error"
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.description}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-due-date"
                className="block text-sm font-medium text-slate-800"
              >
                Due Date <span className="text-rose-600">*</span>
              </label>
              <div className="relative mt-1.5">
                <Calendar
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="task-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    if (errors.dueDate && e.target.value.trim()) {
                      setErrors((prev) => ({ ...prev, dueDate: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(errors.dueDate)}
                  aria-describedby={
                    errors.dueDate ? 'task-due-date-error' : undefined
                  }
                  className={`block w-full rounded-lg border bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                    errors.dueDate
                      ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/20'
                  }`}
                />
              </div>
              {errors.dueDate && (
                <p
                  id="task-due-date-error"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{errors.dueDate}</span>
                </p>
              )}
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-800">
                Priority Level
              </span>
              <div
                role="radiogroup"
                aria-label="Priority Level"
                className="mt-1.5 grid grid-cols-3 gap-2"
              >
                {PRIORITIES.map((item) => {
                  const selected = priority === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setPriority(item.value)}
                      className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                        selected
                          ? item.activeClass
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Flag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
