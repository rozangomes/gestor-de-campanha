import { requireProfile, getAllowedModules } from "@/lib/auth/permissions";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();
  const allowedModules = getAllowedModules(profile.role);

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar allowedModules={allowedModules} />
      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar nome={profile.nome} role={profile.role} />
        <main className="flex-1 overflow-y-auto bg-slate-50 p-6">{children}</main>
      </div>
    </div>
  );
}
