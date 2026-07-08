import { requireModuleAccess } from "@/lib/auth/permissions";
import { ModulePlaceholder } from "@/components/layout/module-placeholder";

export default async function UsuariosPage() {
  await requireModuleAccess("usuarios");
  return (
    <ModulePlaceholder
      title="Usuários"
      description="Gestão de perfis e permissões da equipe da campanha."
    />
  );
}
