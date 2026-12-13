import { Badge } from "@/components/ui/badge";
import { getTaskLabelTone } from "@/lib/task-labels";
import { cn } from "@/lib/utils";

interface TaskLabelsProps {
  labels: string[];
  className?: string;
}

/** A task's labels as colored tags; nothing when there are none. */
export function TaskLabels({ labels, className }: TaskLabelsProps) {
  if (labels.length === 0) {
    return null;
  }

  return (
    <ul aria-label="Labels" className={cn("flex flex-wrap gap-1.5", className)}>
      {labels.map((label) => (
        <li key={label}>
          <Badge variant={getTaskLabelTone(label)} className="rounded-md">
            {label}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
