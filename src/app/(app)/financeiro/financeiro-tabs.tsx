import Link from "next/link";
import { cn } from "@/lib/utils";

export function FinanceiroTabs({ active }: { active: "contas-pagar" | "contas-receber" }) {
  const tabs = [
    { key: "contas-pagar", label: "Contas a Pagar", href: "/financeiro/contas-pagar" },
    { key: "contas-receber", label: "Contas a Receber", href: "/financeiro/contas-receber" },
  ] as const;

  return (
    <div className="flex gap-1 border-b border-slate-200">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          className={cn(
            "-mb-px border-b-2 px-3 py-2 text-sm font-medium",
            active === tab.key
              ? "border-slate-900 text-slate-900"
              : "border-transparent text-slate-500 hover:text-slate-700",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
