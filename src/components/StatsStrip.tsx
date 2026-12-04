import { CheckCircle2, Clock, ListTodo } from 'lucide-react';
import { TaskFilter } from '../types/task';

interface StatsStripProps {
  total: number;
  pending: number;
  completed: number;
  activeFilter: TaskFilter;
  onSelectFilter: (filter: TaskFilter) => void;
}

export function StatsStrip({
  total,
  pending,
  completed,
  activeFilter,
  onSelectFilter,
}: StatsStripProps) {
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const cards: Array<{
    key: TaskFilter;
    label: string;
    value: number;
    subtitle: string;
    icon: typeof ListTodo;
    iconBoxClass: string;
  }> = [
    {
      key: 'All',
      label: 'Total Tasks',
      value: total,
      subtitle: total === 1 ? '1 assignment tracked' : `${total} assignments tracked`,
      icon: ListTodo,
      iconBoxClass: 'bg-blue-50 text-blue-600 border-blue-100',
    },
    {
      key: 'Pending',
      label: 'Pending Tasks',
      value: pending,
      subtitle: pending === 0 ? 'All caught up' : `${pending} awaiting completion`,
      icon: Clock,
      iconBoxClass: 'bg-sky-50 text-sky-700 border-sky-100',
    },
    {
      key: 'Completed',
      label: 'Completed Tasks',
      value: completed,
      subtitle: `${completionRate}% completion rate`,
      icon: CheckCircle2,
      iconBoxClass: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
  ];

  return (
    <section aria-label="Task summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.key;
        return (
          <button
            key={card.key}
            type="button"
            onClick={() => onSelectFilter(card.key)}
            className={`group flex items-start justify-between rounded-xl border bg-white p-5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
              isActive
                ? 'border-blue-600 ring-1 ring-blue-600/15'
                : 'border-slate-200 hover:border-blue-300'
            }`}
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-600">{card.label}</p>
              <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {card.value}
              </p>
              <p className="mt-1.5 text-xs text-slate-500">{card.subtitle}</p>
            </div>
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${card.iconBoxClass}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
          </button>
        );
      })}
    </section>
  );
}
