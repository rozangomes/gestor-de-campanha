"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

function toCsvValue(value: unknown): string {
  const str = value === null || value === undefined ? "" : String(value);
  return /[",\n;]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

// Gera o CSV inteiramente no navegador (sem round-trip ao servidor) a partir dos dados já
// buscados pelo Server Component — funciona porque os dados chegam aqui como prop serializável
// (array de objetos simples), nunca como função.
export function ExportCsvButton({ filename, rows }: { filename: string; rows: Record<string, unknown>[] }) {
  function handleExport() {
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const lines = [
      headers.join(";"),
      ...rows.map((row) => headers.map((h) => toCsvValue(row[h])).join(";")),
    ];
    const csv = "﻿" + lines.join("\n"); // BOM para o Excel reconhecer acentuação em UTF-8
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleExport}
      disabled={rows.length === 0}
      className="print:hidden"
    >
      <Download className="h-3.5 w-3.5" />
      CSV
    </Button>
  );
}
