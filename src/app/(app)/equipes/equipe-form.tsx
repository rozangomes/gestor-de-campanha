"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { equipeFuncaoEnum, formaPagamentoEnum, statusContratacaoEnum } from "@/db/schema";
import {
  FORMA_PAGAMENTO_LABELS,
  FUNCAO_LABELS,
  STATUS_CONTRATACAO_LABELS,
  equipeSchema,
  type EquipeFormInput,
  type EquipeFormOutput,
} from "./schema";
import { createEquipe, updateEquipe } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

const DEFAULT_VALUES: EquipeFormInput = {
  nome: "",
  cpf: "",
  telefone: "",
  funcao: "apoio_operacional",
  municipio: "",
  supervisorId: "",
  liderancaId: "",
  valorContratado: 0,
  formaPagamento: "",
  pix: "",
  status: "ativo",
  contratoUrl: "",
  observacoes: "",
};

export function EquipeForm({
  equipeId,
  defaultValues,
  supervisorOptions,
  liderancasOptions,
}: {
  equipeId?: string;
  defaultValues?: Partial<EquipeFormInput>;
  supervisorOptions: { id: string; nome: string }[];
  liderancasOptions: { id: string; nome: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EquipeFormInput, unknown, EquipeFormOutput>({
    resolver: zodResolver(equipeSchema),
    defaultValues: { ...DEFAULT_VALUES, ...defaultValues },
  });

  function onSubmit(values: EquipeFormOutput) {
    setServerError(null);
    startTransition(async () => {
      try {
        if (equipeId) {
          await updateEquipe(equipeId, values);
        } else {
          await createEquipe(values);
        }
      } catch (error) {
        unstable_rethrow(error);
        setServerError(error instanceof Error ? error.message : "Erro inesperado ao salvar.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="nome">Nome *</Label>
          <Input id="nome" {...register("nome")} />
          {errors.nome && <p className="text-xs text-red-600">{errors.nome.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cpf">CPF</Label>
          <Input id="cpf" {...register("cpf")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="telefone">Telefone</Label>
          <Input id="telefone" {...register("telefone")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="funcao">Função *</Label>
          <Select id="funcao" {...register("funcao")}>
            {equipeFuncaoEnum.enumValues.map((funcao) => (
              <option key={funcao} value={funcao}>
                {FUNCAO_LABELS[funcao]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="municipio">Município *</Label>
          <Input id="municipio" {...register("municipio")} />
          {errors.municipio && <p className="text-xs text-red-600">{errors.municipio.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="supervisorId">Supervisor</Label>
          <Select id="supervisorId" {...register("supervisorId")}>
            <option value="">—</option>
            {supervisorOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="liderancaId">Liderança vinculada</Label>
          <Select id="liderancaId" {...register("liderancaId")}>
            <option value="">—</option>
            {liderancasOptions.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="valorContratado">Valor contratado (R$) *</Label>
          <Input id="valorContratado" type="number" step="0.01" min={0} {...register("valorContratado")} />
          {errors.valorContratado && (
            <p className="text-xs text-red-600">{errors.valorContratado.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="formaPagamento">Forma de pagamento</Label>
          <Select id="formaPagamento" {...register("formaPagamento")}>
            <option value="">—</option>
            {formaPagamentoEnum.enumValues.map((forma) => (
              <option key={forma} value={forma}>
                {FORMA_PAGAMENTO_LABELS[forma]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="pix">PIX</Label>
          <Input id="pix" {...register("pix")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="status">Status *</Label>
          <Select id="status" {...register("status")}>
            {statusContratacaoEnum.enumValues.map((status) => (
              <option key={status} value={status}>
                {STATUS_CONTRATACAO_LABELS[status]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contratoUrl">URL do contrato anexado</Label>
          <Input id="contratoUrl" placeholder="https://..." {...register("contratoUrl")} />
          {errors.contratoUrl && <p className="text-xs text-red-600">{errors.contratoUrl.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="observacoes">Observações</Label>
          <Textarea id="observacoes" {...register("observacoes")} />
        </div>
      </div>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
