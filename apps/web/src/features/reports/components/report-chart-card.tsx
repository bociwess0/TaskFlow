import type { ReactNode } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** Height of every report chart, so the cards in a row line up. */
export const REPORT_CHART_HEIGHT_CLASS = "h-64";

interface ReportChartCardProps {
  title: string;
  description?: string;
  /** Shows emptyMessage instead of the chart. */
  isEmpty: boolean;
  emptyMessage: string;
  children: ReactNode;
}

/** A report chart in a card with a title, or a message when there is nothing to show. */
export function ReportChartCard({
  title,
  description,
  isEmpty,
  emptyMessage,
  children,
}: ReportChartCardProps) {
  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="font-semibold">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <EmptyState message={emptyMessage} className={REPORT_CHART_HEIGHT_CLASS} />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}

export function ReportChartCardSkeleton() {
  return (
    <Card className="gap-4">
      <CardHeader>
        <Skeleton className="h-5 w-40" />
      </CardHeader>
      <CardContent>
        <Skeleton className={`${REPORT_CHART_HEIGHT_CLASS} w-full`} />
      </CardContent>
    </Card>
  );
}
