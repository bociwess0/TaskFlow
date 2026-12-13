import type { StatusTone } from "@/types/status";

/** Soft background and icon color of each tone, for icon tiles (stat cards, notifications). */
export const STATUS_TONE_ICON_CLASS: Record<StatusTone, string> = {
  info: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-danger/10 text-danger",
  highlight: "bg-highlight/10 text-highlight",
  neutral: "bg-muted text-muted-foreground",
};
