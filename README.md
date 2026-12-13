# Aquilae System

Plataforma SaaS para corretores de imóveis (Next.js 15 + Supabase). Este repositório segue o documento de requisitos v1.0.

## Rodar localmente

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # checagem de tipos
```

O arquivo `.env.local` já aponta para o projeto Supabase de **desenvolvimento**. Para produção, crie outro projeto e use variáveis próprias na Vercel.
Nunca coloque a `service_role` em variáveis `NEXT_PUBLIC_*`.

## Configurar o Supabase Auth (uma vez)

No painel do Supabase, em **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` (em produção, o domínio real)
- **Redirect URLs:** `http://localhost:3000/**`

Em **Authentication → Providers → Email**, mantenha **Confirm email** ligado (o cadastro exige confirmação).
O e-mail padrão do Supabase tem limite baixo de envios; antes do lançamento configure um SMTP próprio.

## Publicar (GitHub + Vercel)

1. `git init && git add . && git commit -m "Marco 1"` e envie para um repositório no GitHub.
2. Na Vercel, importe o repositório e cadastre as 3 variáveis de `.env.example`.
3. Adicione o domínio de produção nas Redirect URLs do Supabase.

## Estado atual (Marco 1)

- [x] Banco: 41 tabelas, RLS, Storage, funções (aplicado no Supabase)
- [x] Site institucional: hero, funcionalidades, como funciona, planos (dados reais), dúvidas
- [x] Cadastro, login, recuperação e troca de senha, confirmação de e-mail
- [x] Proteção das rotas `/app` e `/admin`
- [x] Painel: layout e dashboard com indicadores reais (`dashboard_summary`)
- [ ] Imóveis (cadastro, upload, publicação)  ← próximo
- [ ] CRM, contatos, negociações, agenda
- [ ] Sites públicos + renderização por subdomínio
- [ ] Editor visual
- [ ] Assinaturas e pagamentos (gateway + webhook)
- [ ] Painel administrativo `/admin`
- [ ] Textos de Termos e Privacidade (revisar com advogado)

## Observações

- `/admin` já exige login, mas a autorização por papel (`admin_users`) será implementada junto com o painel administrativo.
- As migrações SQL estão no Supabase. Para versioná-las aqui: `supabase link` e `supabase db pull`.
