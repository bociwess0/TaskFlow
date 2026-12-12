import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { ExportCsvButton } from "@/features/reports/components/export-csv-button";
import { ReportFilters, ReportFiltersSkeleton } from "@/features/reports/components/report-filters";
import { ReportView, ReportViewSkeleton } from "@/features/reports/components/report-view";

export const metadata: Metadata = {
  title: "Reports",
};

// The filters and the report read ?period= and ?project=, which are only known at request
// time, so they render behind Suspense with skeletons of the same size.
export default function ReportsPage() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <PageHeader
        title="Reports"
        description="Project progress, workload and time analytics."
        actions={
          <Suspense fallback={<ReportFiltersSkeleton />}>
            <ReportFilters />
            <ExportCsvButton />
          </Suspense>
        }
      />
      <Suspense fallback={<ReportViewSkeleton />}>
        <ReportView />
      </Suspense>
    </div>
  );
}
