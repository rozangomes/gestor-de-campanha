import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Handshake,
  Users,
  UserPlus,
  Briefcase,
  Building2,
  Wallet,
  CalendarDays,
  BarChart3,
  BellRing,
  ShieldCheck,
} from "lucide-react";
import type { Module } from "@/lib/auth/permissions";

export type NavItem = {
  module: Module;
  label: string;
  href: string;
  icon: LucideIcon;
};

export const NAV_ITEMS: NavItem[] = [
  { module: "dashboard", label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { module: "acordos", label: "Acordos Políticos", href: "/acordos", icon: Handshake },
  { module: "liderancas", label: "Lideranças", href: "/liderancas", icon: Users },
  { module: "apoiadores", label: "Apoiadores", href: "/apoiadores", icon: UserPlus },
  { module: "equipes", label: "Equipes", href: "/equipes", icon: Briefcase },
  { module: "estruturas", label: "Estruturas", href: "/estruturas", icon: Building2 },
  { module: "financeiro", label: "Financeiro", href: "/financeiro", icon: Wallet },
  { module: "eventos", label: "Eventos", href: "/eventos", icon: CalendarDays },
  { module: "relatorios", label: "Relatórios", href: "/relatorios", icon: BarChart3 },
  { module: "alertas", label: "Alertas", href: "/alertas", icon: BellRing },
  { module: "usuarios", label: "Usuários", href: "/usuarios", icon: ShieldCheck },
];
