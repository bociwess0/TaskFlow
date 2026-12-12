"use client";

import { SearchInput } from "@/components/shared/search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyTaskFilters } from "@/features/tasks/hooks/use-my-task-filters";
import { useMyTasks } from "@/features/tasks/hooks/use-my-tasks";
import { TASK_DUE_FILTER_LABEL, TASK_DUE_FILTERS } from "@/lib/task-filters";
import { TASK_PRIORITIES, TASK_PRIORITY_LABEL } from "@/lib/task-priority";
import { TASK_STATUS_LABEL, TASK_STATUSES } from "@/lib/task-status";
import type { Priority, TaskDueFilter, TaskStatus } from "@/types/task";

/** Select value for "no filter"; Select items can't have an empty value. */
const ALL = "all";

interface FilterOption<T extends string> {
  value: T;
  label: string;
}

interface FilterSelectProps<T extends string> {
  label: string;
  allLabel: string;
  value: T | undefined;
  options: FilterOption<T>[];
  onChange: (value: T | undefined) => void;
}

function FilterSelect<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
}: FilterSelectProps<T>) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) =>
        onChange(next === ALL ? undefined : options.find((option) => option.value === next)?.value)
      }
    >
      <SelectTrigger
        aria-label={label}
        className="w-full bg-card px-3 data-[size=default]:h-10 lg:w-40"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const STATUS_OPTIONS: FilterOption<TaskStatus>[] = TASK_STATUSES.map((status) => ({
  value: status,
  label: TASK_STATUS_LABEL[status],
}));

const PRIORITY_OPTIONS: FilterOption<Priority>[] = TASK_PRIORITIES.map((priority) => ({
  value: priority,
  label: TASK_PRIORITY_LABEL[priority],
}));

const DUE_OPTIONS: FilterOption<TaskDueFilter>[] = TASK_DUE_FILTERS.map((due) => ({
  value: due,
  label: TASK_DUE_FILTER_LABEL[due],
}));

/** Search by title and filters by status, priority, project and due date (all in the URL). */
export function MyTasksToolbar() {
  const { filters, setFilters } = useMyTaskFilters();
  // Same query as the table, so the project options come from the cache.
  const { data } = useMyTasks(filters);
  const projectOptions = (data?.projects ?? []).map((project) => ({
    value: project.id,
    label: project.name,
  }));

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <SearchInput
        value={filters.q ?? ""}
        onSearch={(q) => setFilters({ q })}
        placeholder="Search tasks..."
      />

      <div className="grid grid-cols-2 gap-3 lg:flex">
        <FilterSelect
          label="Filter by status"
          allLabel="All statuses"
          value={filters.status}
          options={STATUS_OPTIONS}
          onChange={(status) => setFilters({ status })}
        />
        <FilterSelect
          label="Filter by priority"
          allLabel="All priorities"
          value={filters.priority}
          options={PRIORITY_OPTIONS}
          onChange={(priority) => setFilters({ priority })}
        />
        <FilterSelect
          label="Filter by project"
          allLabel="All projects"
          value={filters.projectId}
          options={projectOptions}
          onChange={(projectId) => setFilters({ projectId })}
        />
        <FilterSelect
          label="Filter by due date"
          allLabel="All due dates"
          value={filters.due}
          options={DUE_OPTIONS}
          onChange={(due) => setFilters({ due })}
        />
      </div>
    </div>
  );
}

/** Placeholder while the URL-driven toolbar loads on the client. */
export function MyTasksToolbarSkeleton() {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <Skeleton className="h-10 w-full sm:max-w-xs" />
      <div className="grid grid-cols-2 gap-3 lg:flex">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-10 lg:w-40" />
        ))}
      </div>
    </div>
  );
}
