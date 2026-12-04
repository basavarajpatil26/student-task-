import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Priority, Task } from '../types/task';
import { getDueDateState } from '../utils/storage';

interface TaskCardProps {
  task: Task;
  onToggleStatus: (id: string) => void;
  onEdit: (task: Task) => void;
  onDeleteRequest: (task: Task) => void;
}

const PRIORITY_TEXT_STYLE: Record<Priority, string> = {
  High: 'text-rose-700 font-medium',
  Medium: 'text-amber-700 font-medium',
  Low: 'text-blue-700 font-medium',
};

export function TaskCard({
  task,
  onToggleStatus,
  onEdit,
  onDeleteRequest,
}: TaskCardProps) {
  const isCompleted = task.status === 'Completed';
  const dueInfo = getDueDateState(task.dueDate, task.status);

  return (
    <article
      className={`group rounded-xl border bg-white p-4 sm:p-5 transition-colors duration-150 ${
        isCompleted
          ? 'border-slate-200/90 bg-slate-50/60'
          : 'border-slate-200 hover:border-blue-300'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onToggleStatus(task.id)}
            aria-label={
              isCompleted
                ? `Mark "${task.title}" as pending`
                : `Mark "${task.title}" as completed`
            }
            aria-pressed={isCompleted}
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
              isCompleted
                ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                : 'border-slate-300 bg-white text-transparent hover:border-blue-500'
            }`}
          >
            <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          </button>

          <div className="min-w-0 flex-1">
            <h3
              className={`text-base font-semibold leading-snug break-words ${
                isCompleted ? 'text-slate-500 line-through' : 'text-slate-900'
              }`}
            >
              {task.title}
            </h3>

            <p
              className={`mt-1.5 text-sm leading-relaxed break-words ${
                isCompleted ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
              <span
                className={`inline-flex items-center gap-1.5 tabular-nums ${
                  dueInfo.isOverdue
                    ? 'font-medium text-rose-700'
                    : dueInfo.isDueSoon
                      ? 'font-medium text-blue-700'
                      : 'text-slate-600'
                }`}
              >
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Due {dueInfo.label}</span>
              </span>

              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>

              <span
                className={`inline-flex items-center gap-1.5 ${PRIORITY_TEXT_STYLE[task.priority]}`}
              >
                <Flag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{task.priority} Priority</span>
              </span>

              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>

              <span
                className={`inline-flex items-center gap-1.5 font-medium ${
                  isCompleted ? 'text-emerald-700' : 'text-blue-700'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{task.status}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-start shrink-0 pl-9 sm:pl-0">
          <button
            type="button"
            onClick={() => onToggleStatus(task.id)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                : 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            {isCompleted ? 'Mark Pending' : 'Complete'}
          </button>

          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => onDeleteRequest(task)}
            aria-label={`Delete "${task.title}"`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </article>
  );
}
