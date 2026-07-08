import { requireModuleAccess } from "@/lib/auth/permissions";
import { ModulePlaceholder } from "@/components/layout/module-placeholder";

export default async function AlertasPage() {
  await requireModuleAccess("alertas");
  return (
    <ModulePlaceholder
      title="Alertas"
      description="Contas vencidas, acordos com baixa entrega, eventos acima do orçamento e mais."
    />
  );
}
