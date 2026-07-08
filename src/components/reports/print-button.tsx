"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

// Exportar PDF via impressão do navegador ("Salvar como PDF" no diálogo de impressão) — mais
// simples e confiável para o MVP do que gerar PDF no servidor. A sidebar/topbar/filtros usam a
// classe `print:hidden` (ver layout e relatorios-filters) para não aparecer no PDF gerado.
export function PrintButton() {
  return (
    <Button type="button" variant="outline" size="sm" onClick={() => window.print()} className="print:hidden">
      <Printer className="h-3.5 w-3.5" />
      Exportar PDF
    </Button>
  );
}
