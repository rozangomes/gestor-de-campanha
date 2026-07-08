import { eq } from "drizzle-orm";
import { db } from "@/db";
import { acordosPoliticos, equipes, estruturas, eventos, liderancas } from "@/db/schema";

// Opções para o select dependente "Registro vinculado" do formulário de contas a pagar —
// uma lista por tipo de vínculo possível (acordo, equipe, estrutura, evento).
export async function getVinculoOptions() {
  const [acordos, equipesRows, estruturasRows, eventosRows] = await Promise.all([
    db
      .select({ id: acordosPoliticos.id, liderancaNome: liderancas.nome, municipio: acordosPoliticos.municipio })
      .from(acordosPoliticos)
      .innerJoin(liderancas, eq(liderancas.id, acordosPoliticos.liderancaId))
      .orderBy(liderancas.nome),
    db.select({ id: equipes.id, nome: equipes.nome }).from(equipes).orderBy(equipes.nome),
    db.select({ id: estruturas.id, nomeDescricao: estruturas.nomeDescricao }).from(estruturas).orderBy(estruturas.nomeDescricao),
    db.select({ id: eventos.id, nome: eventos.nome }).from(eventos).orderBy(eventos.nome),
  ]);

  return {
    acordo: acordos.map((a) => ({ id: a.id, label: `${a.liderancaNome} — ${a.municipio}` })),
    equipe: equipesRows.map((e) => ({ id: e.id, label: e.nome })),
    estrutura: estruturasRows.map((e) => ({ id: e.id, label: e.nomeDescricao })),
    evento: eventosRows.map((e) => ({ id: e.id, label: e.nome })),
  };
}
