"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Plus } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { useProjectTasks } from "@/features/tasks/hooks/use-project-tasks";
import { useCreateTimeEntry } from "@/features/timesheets/hooks/use-create-time-entry";
import { useTimesheetWeek } from "@/features/timesheets/hooks/use-timesheet-week";
import { useUpdateTimeEntry } from "@/features/timesheets/hooks/use-update-time-entry";
import {
  ENTRY_HOURS_MAX,
  ENTRY_MINUTE_OPTIONS,
  getEditEntryDefaults,
  getNewEntryDefaults,
  getTimeEntrySchema,
  type TimeEntryFormValues,
  toTimeEntryInput,
} from "@/features/timesheets/schemas";
import { useCurrentUser } from "@/hooks/use-current-user";
import { getWeekStart, toIsoDate } from "@/lib/dates";
import { checkProjectAccess } from "@/lib/time-entry-rules";
import { TIME_ENTRY_TYPE_LABEL, TIME_ENTRY_TYPES } from "@/lib/time-entry-type";
import type { TimeEntry } from "@/types/timesheet";

const CONTROL_CLASS = "h-10 bg-card";
const SELECT_TRIGGER_CLASS = "w-full bg-card px-3 data-[size=default]:h-10";
const BUTTON_CLASS = "h-10 px-4";
const ALERT_CLASS = "border-danger/30 bg-danger/10 px-3 py-2.5";

/** Select value for "No task"; Select items can't have an empty value. */
const NO_TASK = "none";

/** Add Entry button with the dialog for a new entry. */
export function AddTimeEntryButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        size="lg"
        className={`${BUTTON_CLASS} w-full sm:w-auto`}
        onClick={() => setOpen(true)}
      >
        <Plus data-icon="inline-start" />
        Add Entry
      </Button>
      <TimeEntryDialog open={open} entry={null} onClose={() => setOpen(false)} />
    </>
  );
}

interface TimeEntryDialogProps {
  open: boolean;
  /** Entry being edited; null for a new entry. */
  entry: TimeEntry | null;
  onClose: () => void;
}

/** Dialog for adding or editing a time entry. The form mounts on open, so it starts fresh. */
export function TimeEntryDialog({ open, entry, onClose }: TimeEntryDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            {entry ? "Edit time entry" : "Add time entry"}
          </DialogTitle>
          <DialogDescription>
            Log the time you spent on a project. You can log at most 24h per day.
          </DialogDescription>
        </DialogHeader>
        {open && <TimeEntryForm key={entry?.id ?? "new"} entry={entry} onSaved={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

interface TimeEntryFormProps {
  entry: TimeEntry | null;
  onSaved: () => void;
}

function TimeEntryForm({ entry, onSaved }: TimeEntryFormProps) {
  const id = useId();
  const { weekStart, isCurrentWeek, setWeekStart } = useTimesheetWeek();
  const { data: currentUser } = useCurrentUser();
  const { data: allProjects, isPending: projectsPending } = useProjects();
  const createEntry = useCreateTimeEntry();
  const updateEntry = useUpdateTimeEntry();
  const mutation = entry ? updateEntry : createEntry;

  const today = toIsoDate(new Date());
  // Projects the user can log time on: a member and not archived (the same rule as the service).
  const projects =
    allProjects?.filter(
      (project) => currentUser && checkProjectAccess(currentUser.id, project) === null,
    ) ?? [];
  const findProject = (projectId: string) => projects.find((project) => project.id === projectId);

  const { register, control, handleSubmit, setValue, subscribe, formState } =
    useForm<TimeEntryFormValues>({
      resolver: zodResolver(getTimeEntrySchema({ today, findProject })),
      defaultValues: entry
        ? getEditEntryDefaults(entry)
        : // Today in the current week, otherwise the Monday of the selected week.
          getNewEntryDefaults(isCurrentWeek ? today : weekStart),
    });
  const { errors } = formState;

  // A save error is about the values that were sent, so it goes away once any value changes.
  // Only a failed save is reset: resetting a pending one would drop its onSuccess (closing).
  const { isError: saveFailed, reset: resetSave } = mutation;
  useEffect(() => {
    if (!saveFailed) return;
    return subscribe({ formState: { values: true }, callback: () => resetSave() });
  }, [subscribe, saveFailed, resetSave]);

  const projectId = useWatch({ control, name: "projectId" });
  const selectedProject = findProject(projectId);
  // The date input offers only days within the project period and not after today.
  const maxDate =
    selectedProject && selectedProject.endDate < today ? selectedProject.endDate : today;

  const onProjectChange = (nextProjectId: string) => {
    setValue("projectId", nextProjectId, { shouldValidate: formState.isSubmitted });
    // Tasks belong to one project.
    setValue("taskId", "");
  };

  // On an error the dialog stays open with the entered values and shows the error.
  const onSubmit = (values: TimeEntryFormValues) => {
    const input = toTimeEntryInput(values);
    const onSuccess = (saved: TimeEntry) => {
      onSaved();
      // Show the week of the entry, so the user sees it in the table.
      const savedWeekStart = getWeekStart(saved.date);
      if (savedWeekStart !== weekStart) setWeekStart(savedWeekStart);
    };
    if (entry) {
      updateEntry.mutate({ id: entry.id, input }, { onSuccess });
    } else {
      createEntry.mutate(input, { onSuccess });
    }
  };

  const fieldId = (name: keyof TimeEntryFormValues) => `${id}-${name}`;
  const errorId = (name: keyof TimeEntryFormValues) => `${id}-${name}-error`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-6">
      <FieldGroup className="gap-5">
        <Controller
          control={control}
          name="projectId"
          render={({ field }) => (
            <Field data-invalid={Boolean(errors.projectId)}>
              <FieldLabel htmlFor={fieldId("projectId")}>Project</FieldLabel>
              <Select
                value={field.value}
                onValueChange={onProjectChange}
                disabled={projectsPending}
              >
                <SelectTrigger
                  id={fieldId("projectId")}
                  className={SELECT_TRIGGER_CLASS}
                  aria-invalid={Boolean(errors.projectId)}
                  aria-describedby={errors.projectId ? errorId("projectId") : undefined}
                >
                  <SelectValue placeholder={projectsPending ? "Loading..." : "Choose a project"} />
                </SelectTrigger>
                <SelectContent position="popper">
                  {projects.length === 0 ? (
                    <p className="px-2 py-1.5 text-sm text-muted-foreground">
                      You aren&apos;t a member of any active project.
                    </p>
                  ) : (
                    projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FieldError id={errorId("projectId")} errors={[errors.projectId]} />
            </Field>
          )}
        />

        <Controller
          control={control}
          name="taskId"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor={fieldId("taskId")}>
                Task <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              {projectId ? (
                <TaskSelect
                  id={fieldId("taskId")}
                  projectId={projectId}
                  value={field.value}
                  onChange={field.onChange}
                />
              ) : (
                <Select disabled>
                  <SelectTrigger id={fieldId("taskId")} className={SELECT_TRIGGER_CLASS}>
                    <SelectValue placeholder="Choose a project first" />
                  </SelectTrigger>
                </Select>
              )}
            </Field>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.date)}>
            <FieldLabel htmlFor={fieldId("date")}>Date</FieldLabel>
            <Input
              id={fieldId("date")}
              type="date"
              min={selectedProject?.startDate}
              max={maxDate}
              className={CONTROL_CLASS}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? errorId("date") : undefined}
              {...register("date")}
            />
            <FieldError id={errorId("date")} errors={[errors.date]} />
          </Field>

          <Field data-invalid={Boolean(errors.hours)}>
            {/* One label for both inputs; each input also has its own accessible name. */}
            <FieldLabel htmlFor={fieldId("hours")}>Duration</FieldLabel>
            <div className="flex items-center gap-2">
              <Input
                id={fieldId("hours")}
                type="number"
                inputMode="numeric"
                min={0}
                max={ENTRY_HOURS_MAX}
                step={1}
                placeholder="0"
                aria-label="Hours"
                className={CONTROL_CLASS}
                aria-invalid={Boolean(errors.hours)}
                aria-describedby={errors.hours ? errorId("hours") : undefined}
                {...register("hours")}
              />
              <span className="text-sm text-muted-foreground" aria-hidden>
                h
              </span>
              <Controller
                control={control}
                name="minutes"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger aria-label="Minutes" className={SELECT_TRIGGER_CLASS}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {ENTRY_MINUTE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <span className="text-sm text-muted-foreground" aria-hidden>
                m
              </span>
            </div>
            <FieldError id={errorId("hours")} errors={[errors.hours]} />
          </Field>
        </div>

        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <FieldSet>
              <FieldLegend variant="label">Type</FieldLegend>
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
                className="flex flex-wrap gap-6"
              >
                {TIME_ENTRY_TYPES.map((type) => (
                  <div key={type} className="flex items-center gap-2">
                    <RadioGroupItem id={`${fieldId("type")}-${type}`} value={type} />
                    <Label htmlFor={`${fieldId("type")}-${type}`} className="font-normal">
                      {TIME_ENTRY_TYPE_LABEL[type]}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </FieldSet>
          )}
        />

        <Field data-invalid={Boolean(errors.description)}>
          <FieldLabel htmlFor={fieldId("description")}>Description</FieldLabel>
          <Textarea
            id={fieldId("description")}
            placeholder="What did you work on?"
            rows={3}
            className="bg-card"
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? errorId("description") : undefined}
            {...register("description")}
          />
          <FieldError id={errorId("description")} errors={[errors.description]} />
        </Field>
      </FieldGroup>

      {mutation.isError && (
        <Alert variant="destructive" className={ALERT_CLASS}>
          <CircleAlert aria-hidden />
          <AlertTitle>The entry can&apos;t be saved</AlertTitle>
          <AlertDescription>{mutation.error.message}</AlertDescription>
        </Alert>
      )}

      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline" size="lg" className={BUTTON_CLASS}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" size="lg" className={BUTTON_CLASS} disabled={mutation.isPending}>
          {mutation.isPending ? "Saving..." : entry ? "Save changes" : "Add entry"}
        </Button>
      </DialogFooter>
    </form>
  );
}

interface TaskSelectProps {
  id: string;
  projectId: string;
  /** Task id, or "" for no task. */
  value: string;
  onChange: (taskId: string) => void;
}

/** Tasks of the chosen project, with "No task" first. Mounted only when a project is chosen. */
function TaskSelect({ id, projectId, value, onChange }: TaskSelectProps) {
  const { data: tasks, isPending } = useProjectTasks(projectId);

  return (
    <Select
      value={value || NO_TASK}
      onValueChange={(next) => onChange(next === NO_TASK ? "" : next)}
      disabled={isPending}
    >
      <SelectTrigger id={id} className={SELECT_TRIGGER_CLASS}>
        <SelectValue placeholder="Loading..." />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectItem value={NO_TASK}>No task</SelectItem>
        {tasks?.map((task) => (
          <SelectItem key={task.id} value={task.id}>
            {task.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
