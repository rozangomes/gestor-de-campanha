import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExportCsvButton } from "./export-csv-button";

export function ReportSection({
  title,
  csvFilename,
  csvRows,
  children,
}: {
  title: string;
  csvFilename: string;
  csvRows: Record<string, unknown>[];
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-sm font-semibold text-slate-900">{title}</CardTitle>
        <ExportCsvButton filename={csvFilename} rows={csvRows} />
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
