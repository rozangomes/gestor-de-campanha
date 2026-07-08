"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { acordoStatusEnum, formaPagamentoEnum } from "@/db/schema";
import {
  ACORDO_STATUS_LABELS,
  FORMA_PAGAMENTO_LABELS,
  acordoSchema,
  type AcordoFormInput,
  type AcordoFormOutput,
} from "./schema";
import { createAcordo, updateAcordo } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

const DEFAULT_VALUES: AcordoFormInput = {
  liderancaId: "",
  cpfCnpj: "",
  telefone: "",
  municipio: "",
  bairro: "",
  partido: "",
  cargoFuncao: "",
  responsavelNegociacao: "",
  valorNegociado: 0,
  formaPagamento: "",
  status: "em_negociacao",
  votosPrometidos: 0,
  apoiadoresPrometidos: 0,
  coordenadoresVinculados: 0,
  gruposWhatsapp: 0,
  eventosPrevistos: 0,
  observacoes: "",
};

export function AcordoForm({
  acordoId,
  defaultValues,
  liderancasOptions,
}: {
  acordoId?: string;
  defaultValues?: Partial<AcordoFormInput>;
  liderancasOptions: { id: string; nome: string; municipio: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AcordoFormInput, unknown, AcordoFormOutput>({
    resolver: zodResolver(acordoSchema),
    defaultValues: { ...DEFAULT_VALUES, ...defaultValues },
  });

  function onSubmit(values: AcordoFormOutput) {
    setServerError(null);
    startTransition(async () => {
      try {
        if (acordoId) {
          await updateAcordo(acordoId, values);
        } else {
          await createAcordo(values);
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
          <Label htmlFor="liderancaId">Liderança *</Label>
          <Select id="liderancaId" {...register("liderancaId")}>
            <option value="">Selecione...</option>
            {liderancasOptions.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome} — {l.municipio}
              </option>
            ))}
          </Select>
          {errors.liderancaId && <p className="text-xs text-red-600">{errors.liderancaId.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cpfCnpj">CPF ou CNPJ</Label>
          <Input id="cpfCnpj" {...register("cpfCnpj")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="telefone">Telefone</Label>
          <Input id="telefone" {...register("telefone")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="municipio">Município *</Label>
          <Input id="municipio" {...register("municipio")} />
          {errors.municipio && <p className="text-xs text-red-600">{errors.municipio.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="bairro">Bairro</Label>
          <Input id="bairro" {...register("bairro")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="partido">Partido</Label>
          <Input id="partido" {...register("partido")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cargoFuncao">Cargo ou função política</Label>
          <Input id="cargoFuncao" {...register("cargoFuncao")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="responsavelNegociacao">Responsável pela negociação</Label>
          <Input id="responsavelNegociacao" {...register("responsavelNegociacao")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="status">Status *</Label>
          <Select id="status" {...register("status")}>
            {acordoStatusEnum.enumValues.map((status) => (
              <option key={status} value={status}>
                {ACORDO_STATUS_LABELS[status]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="valorNegociado">Valor negociado (R$) *</Label>
          <Input id="valorNegociado" type="number" step="0.01" min={0} {...register("valorNegociado")} />
          {errors.valorNegociado && (
            <p className="text-xs text-red-600">{errors.valorNegociado.message}</p>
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
          <Label htmlFor="votosPrometidos">Votos prometidos</Label>
          <Input id="votosPrometidos" type="number" min={0} {...register("votosPrometidos")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="apoiadoresPrometidos">Apoiadores prometidos</Label>
          <Input id="apoiadoresPrometidos" type="number" min={0} {...register("apoiadoresPrometidos")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="coordenadoresVinculados">Coordenadores vinculados</Label>
          <Input
            id="coordenadoresVinculados"
            type="number"
            min={0}
            {...register("coordenadoresVinculados")}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="gruposWhatsapp">Grupos de WhatsApp</Label>
          <Input id="gruposWhatsapp" type="number" min={0} {...register("gruposWhatsapp")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="eventosPrevistos">Eventos previstos</Label>
          <Input id="eventosPrevistos" type="number" min={0} {...register("eventosPrevistos")} />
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
