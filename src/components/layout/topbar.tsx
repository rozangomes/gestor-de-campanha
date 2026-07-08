import { LogOut } from "lucide-react";
import { logout } from "@/app/login/actions";
import { ROLE_LABELS, type Role } from "@/lib/auth/permissions";
import { Button } from "@/components/ui/button";

export function Topbar({ nome, role }: { nome: string; role: Role }) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 print:hidden">
      <div className="md:hidden text-sm font-semibold text-slate-900">Gestor de Campanha</div>
      <div className="ml-auto flex items-center gap-3">
        <div className="text-right">
          <p className="text-sm font-medium leading-none text-slate-900">{nome}</p>
          <p className="text-xs text-slate-500">{ROLE_LABELS[role]}</p>
        </div>
        <form action={logout}>
          <Button type="submit" variant="ghost" size="icon" title="Sair">
            <LogOut className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </header>
  );
}
