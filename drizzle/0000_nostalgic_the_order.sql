CREATE TYPE "public"."acordo_status" AS ENUM('em_negociacao', 'fechado', 'ativo', 'pausado', 'concluido', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."alerta_severidade" AS ENUM('info', 'aviso', 'critico');--> statement-breakpoint
CREATE TYPE "public"."alerta_tipo" AS ENUM('conta_vencida', 'conta_vencendo', 'acordo_baixa_entrega', 'lideranca_custo_alto', 'evento_acima_orcamento', 'estrutura_contrato_vencendo', 'equipe_pagamento_pendente');--> statement-breakpoint
CREATE TYPE "public"."anexo_entidade" AS ENUM('acordo', 'equipe', 'estrutura', 'evento', 'conta_pagar', 'conta_receber', 'lideranca');--> statement-breakpoint
CREATE TYPE "public"."apoiador_origem" AS ENUM('evento', 'whatsapp', 'formulario', 'indicacao', 'rua', 'igreja', 'associacao', 'outro');--> statement-breakpoint
CREATE TYPE "public"."apoiador_status" AS ENUM('ativo', 'indeciso', 'convertido', 'inativo');--> statement-breakpoint
CREATE TYPE "public"."categoria_financeira" AS ENUM('comunicacao', 'mobilizacao', 'eventos', 'transporte', 'alimentacao', 'material_grafico', 'redes_sociais', 'juridico', 'pesquisa', 'escritorio', 'estrutura', 'equipe', 'outros');--> statement-breakpoint
CREATE TYPE "public"."conta_pagar_status" AS ENUM('aberto', 'pago', 'vencido', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."conta_receber_origem" AS ENUM('doacao', 'recurso_proprio', 'fundo_eleitoral', 'fundo_partidario', 'reembolso', 'outro');--> statement-breakpoint
CREATE TYPE "public"."conta_receber_status" AS ENUM('previsto', 'recebido', 'atrasado', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."equipe_funcao" AS ENUM('coordenador_geral', 'coordenador_municipal', 'coordenador_bairro', 'cabo_eleitoral', 'motorista', 'designer', 'videomaker', 'fotografo', 'social_media', 'advogado', 'contador', 'seguranca', 'apoio_operacional');--> statement-breakpoint
CREATE TYPE "public"."estrutura_tipo" AS ENUM('comite', 'casa_apoio', 'carro', 'van', 'som', 'palco', 'tenda', 'internet', 'equipamento', 'outro');--> statement-breakpoint
CREATE TYPE "public"."forma_pagamento" AS ENUM('pix', 'dinheiro', 'transferencia', 'cheque', 'cartao', 'boleto', 'outro');--> statement-breakpoint
CREATE TYPE "public"."status_contratacao" AS ENUM('ativo', 'pausado', 'concluido', 'cancelado');--> statement-breakpoint
CREATE TYPE "public"."tipo_valor" AS ENUM('mensal', 'total');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('administrador', 'coordenador_financeiro', 'coordenador_politico', 'operador', 'consulta');--> statement-breakpoint
CREATE TYPE "public"."vinculo_tipo" AS ENUM('acordo', 'equipe', 'estrutura', 'evento');--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"email" text NOT NULL,
	"role" "user_role" DEFAULT 'consulta' NOT NULL,
	"avatar_url" text,
	"ativo" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "liderancas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"foto_url" text,
	"municipio" text NOT NULL,
	"bairro" text,
	"telefone" text,
	"partido" text,
	"cargo" text,
	"grau_influencia" integer DEFAULT 3 NOT NULL,
	"votos_historicos" integer DEFAULT 0 NOT NULL,
	"observacoes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "grau_influencia_range" CHECK ("liderancas"."grau_influencia" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE "acordos_politicos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lideranca_id" uuid NOT NULL,
	"cpf_cnpj" text,
	"telefone" text,
	"municipio" text NOT NULL,
	"bairro" text,
	"partido" text,
	"cargo_funcao" text,
	"responsavel_negociacao" text,
	"valor_negociado" numeric(14, 2) DEFAULT '0' NOT NULL,
	"forma_pagamento" "forma_pagamento",
	"status" "acordo_status" DEFAULT 'em_negociacao' NOT NULL,
	"votos_prometidos" integer DEFAULT 0 NOT NULL,
	"apoiadores_prometidos" integer DEFAULT 0 NOT NULL,
	"coordenadores_vinculados" integer DEFAULT 0 NOT NULL,
	"grupos_whatsapp" integer DEFAULT 0 NOT NULL,
	"eventos_previstos" integer DEFAULT 0 NOT NULL,
	"observacoes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "apoiadores" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"telefone" text,
	"municipio" text NOT NULL,
	"bairro" text,
	"lideranca_id" uuid,
	"acordo_id" uuid,
	"origem" "apoiador_origem" DEFAULT 'outro' NOT NULL,
	"status" "apoiador_status" DEFAULT 'indeciso' NOT NULL,
	"data_cadastro" date DEFAULT current_date NOT NULL,
	"observacoes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "equipes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"cpf" text,
	"telefone" text,
	"funcao" "equipe_funcao" NOT NULL,
	"municipio" text NOT NULL,
	"supervisor_id" uuid,
	"lideranca_id" uuid,
	"valor_contratado" numeric(14, 2) DEFAULT '0' NOT NULL,
	"forma_pagamento" "forma_pagamento",
	"pix" text,
	"status" "status_contratacao" DEFAULT 'ativo' NOT NULL,
	"contrato_url" text,
	"observacoes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "estruturas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tipo" "estrutura_tipo" NOT NULL,
	"nome_descricao" text NOT NULL,
	"municipio" text NOT NULL,
	"bairro" text,
	"responsavel" text,
	"valor" numeric(14, 2) DEFAULT '0' NOT NULL,
	"tipo_valor" "tipo_valor" DEFAULT 'total' NOT NULL,
	"data_inicio" date,
	"data_fim" date,
	"status" "status_contratacao" DEFAULT 'ativo' NOT NULL,
	"observacoes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contas_pagar" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"descricao" text NOT NULL,
	"fornecedor" text,
	"categoria" "categoria_financeira" NOT NULL,
	"centro_custo" text,
	"municipio" text,
	"valor" numeric(14, 2) NOT NULL,
	"vencimento" date NOT NULL,
	"status" "conta_pagar_status" DEFAULT 'aberto' NOT NULL,
	"forma_pagamento" "forma_pagamento",
	"comprovante_url" text,
	"vinculo_tipo" "vinculo_tipo",
	"vinculo_id" uuid,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contas_receber" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"descricao" text NOT NULL,
	"origem" "conta_receber_origem" NOT NULL,
	"valor" numeric(14, 2) NOT NULL,
	"previsao_recebimento" date NOT NULL,
	"status" "conta_receber_status" DEFAULT 'previsto' NOT NULL,
	"comprovante_url" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "evento_liderancas" (
	"evento_id" uuid NOT NULL,
	"lideranca_id" uuid NOT NULL,
	CONSTRAINT "evento_liderancas_evento_id_lideranca_id_pk" PRIMARY KEY("evento_id","lideranca_id")
);
--> statement-breakpoint
CREATE TABLE "eventos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"municipio" text NOT NULL,
	"bairro" text,
	"data" timestamp with time zone NOT NULL,
	"responsavel" text,
	"estrutura_id" uuid,
	"custo_previsto" numeric(14, 2) DEFAULT '0' NOT NULL,
	"custo_realizado" numeric(14, 2) DEFAULT '0' NOT NULL,
	"publico_estimado" integer DEFAULT 0 NOT NULL,
	"publico_presente" integer DEFAULT 0 NOT NULL,
	"apoiadores_cadastrados_evento" integer DEFAULT 0 NOT NULL,
	"observacoes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "anexos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entidade_tipo" "anexo_entidade" NOT NULL,
	"entidade_id" uuid NOT NULL,
	"nome_arquivo" text NOT NULL,
	"url" text NOT NULL,
	"tipo_mime" text,
	"tamanho_bytes" integer,
	"uploaded_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "alertas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tipo" "alerta_tipo" NOT NULL,
	"severidade" "alerta_severidade" DEFAULT 'aviso' NOT NULL,
	"entidade_tipo" text NOT NULL,
	"entidade_id" uuid NOT NULL,
	"mensagem" text NOT NULL,
	"resolvido" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone,
	CONSTRAINT "alertas_tipo_entidade_tipo_entidade_id_unique" UNIQUE("tipo","entidade_tipo","entidade_id")
);
--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_id_users_id_fk" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "liderancas" ADD CONSTRAINT "liderancas_created_by_profiles_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "acordos_politicos" ADD CONSTRAINT "acordos_politicos_lideranca_id_liderancas_id_fk" FOREIGN KEY ("lideranca_id") REFERENCES "public"."liderancas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "acordos_politicos" ADD CONSTRAINT "acordos_politicos_created_by_profiles_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "apoiadores" ADD CONSTRAINT "apoiadores_lideranca_id_liderancas_id_fk" FOREIGN KEY ("lideranca_id") REFERENCES "public"."liderancas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "apoiadores" ADD CONSTRAINT "apoiadores_acordo_id_acordos_politicos_id_fk" FOREIGN KEY ("acordo_id") REFERENCES "public"."acordos_politicos"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "apoiadores" ADD CONSTRAINT "apoiadores_created_by_profiles_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipes" ADD CONSTRAINT "equipes_supervisor_id_equipes_id_fk" FOREIGN KEY ("supervisor_id") REFERENCES "public"."equipes"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipes" ADD CONSTRAINT "equipes_lideranca_id_liderancas_id_fk" FOREIGN KEY ("lideranca_id") REFERENCES "public"."liderancas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "equipes" ADD CONSTRAINT "equipes_created_by_profiles_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estruturas" ADD CONSTRAINT "estruturas_created_by_profiles_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_pagar" ADD CONSTRAINT "contas_pagar_created_by_profiles_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_receber" ADD CONSTRAINT "contas_receber_created_by_profiles_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evento_liderancas" ADD CONSTRAINT "evento_liderancas_evento_id_eventos_id_fk" FOREIGN KEY ("evento_id") REFERENCES "public"."eventos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evento_liderancas" ADD CONSTRAINT "evento_liderancas_lideranca_id_liderancas_id_fk" FOREIGN KEY ("lideranca_id") REFERENCES "public"."liderancas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "eventos" ADD CONSTRAINT "eventos_estrutura_id_estruturas_id_fk" FOREIGN KEY ("estrutura_id") REFERENCES "public"."estruturas"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "eventos" ADD CONSTRAINT "eventos_created_by_profiles_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anexos" ADD CONSTRAINT "anexos_uploaded_by_profiles_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;