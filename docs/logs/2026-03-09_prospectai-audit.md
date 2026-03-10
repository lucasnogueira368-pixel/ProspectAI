# ProspectAI — Relatório de Auditoria Técnica Consolidado

**Data:** 2026-03-09
**Projeto:** ProspectAI
**Path:** C:\Users\Lucas\Projetos AIOS\code5\ProspectAI

## Sumário Executivo

| Fase | Score (1-10) | Principal achado |
|------|-------------|-----------------|
| **Arquitetura** | 4/10 | Credenciais expostas no `.env` commitado, zero testes, ESLint ignorado no build |
| **Dados** | 3/10 | Sem banco de dados — toda persistência depende de LLM em tempo real, sem cache |
| **Frontend/UX** | 6/10 | UI funcional e limpa, mas sem acessibilidade, sem responsividade mobile avançada, sem design system tokens |

---

## Fase 1: Arquitetura

### Stack

| Item | Valor | Observação |
|------|-------|-----------|
| **Framework** | Next.js 15.4.9 (App Router) | Versão recente |
| **Linguagem** | TypeScript 5.9.3 (strict) | Bom |
| **Runtime** | React 19.2.1 | Versão cutting-edge |
| **Styling** | Tailwind CSS 4.1.11 + tw-animate-css | v4 (nova) |
| **UI Library** | shadcn/ui (manual: Button, Input, Textarea) | Parcial — só 3 componentes |
| **LLM Provider** | Google Gemini 2.5 Flash (`@google/genai`) | Via API Route |
| **Animations** | motion (Framer Motion) 12.x | Declarado mas não usado no código |
| **Markdown** | react-markdown 10.x + @tailwindcss/typography | Usado em LeadDetail |
| **Build** | `output: 'standalone'` | Otimizado para container/Vercel |
| **Deploy** | Vercel (project configurado em `.vercel/`) | Ativo |

### Estrutura

```
app/
├── api/search/route.ts    # Busca de leads via Gemini + Google Maps
├── api/report/route.ts    # Relatório de vendas via Gemini
├── page.tsx               # SPA com 3 estados (search/results/detail)
├── layout.tsx             # Root layout com Inter font
├── globals.css            # Tailwind import
components/
├── SearchForm.tsx         # Formulário de busca
├── ResultsList.tsx        # Lista de leads (card + table view)
├── LeadDetail.tsx         # Detalhe do lead + relatório AI
├── ui/                    # shadcn primitives (button, input, textarea)
hooks/
├── use-mobile.ts          # Hook mobile (NÃO USADO)
lib/
├── constants.ts           # Lista de estados brasileiros
├── utils.ts               # cn() utility
types/
├── index.ts               # Lead, SearchParams types
```

### Débitos Arquiteturais

| # | Débito | Severidade | Detalhe |
|---|--------|-----------|---------|
| A1 | Credenciais expostas no `.env` | **P0** | `.env` com Supabase keys, Vercel token e Gemini API key commitados no repo |
| A2 | ESLint ignorado no build | **P1** | `eslint: { ignoreDuringBuilds: true }` em `next.config.ts` |
| A3 | Zero testes | **P1** | Nenhum framework de teste configurado |
| A4 | Dois ESLint configs conflitantes | **P1** | `.eslintrc.json` e `eslint.config.mjs` coexistem |
| A5 | Dependência `motion` não usada | **P2** | 100KB+ no bundle sem utilidade |
| A6 | `firebase-tools` em devDependencies | **P2** | Nenhum uso de Firebase no projeto |
| A7 | Hook `useIsMobile` não utilizado | **P2** | Código morto |
| A8 | `any` types disseminados | **P2** | Falta tipagem forte nas API routes |
| A9 | Package name inconsistente | **P3** | `ai-studio-applet` vs `ProspectAI` |
| A10 | Sem rate limiting nas API routes | **P1** | Rotas expostas sem throttle |
| A11 | Sem error boundary | **P2** | Erro em qualquer componente derruba a app |
| A12 | `suppressHydrationWarning` no body | **P3** | Mask para problemas de hydration |

---

## Fase 2: Dados

### Diagnóstico: PROJETO SEM BANCO DE DADOS

Nenhuma camada de persistência. Apesar de ter credenciais Supabase no `.env`, não existe código que se conecta ao Supabase.

### Fluxo de Dados Atual

```
[User Input] → [API Route] → [Gemini 2.5 Flash] → [JSON parse] → [React State] → [UI]
```

### Débitos de Dados

| # | Débito | Severidade | Detalhe |
|---|--------|-----------|---------|
| D1 | Zero persistência | **P0** | Nenhum dado sobrevive refresh |
| D2 | Sem cache de LLM | **P1** | Cada visualização = nova chamada API |
| D3 | Sem autenticação | **P1** | API routes acessíveis publicamente |
| D4 | Supabase configurado mas não usado | **P2** | Keys presentes sem SDK |
| D5 | Sem validação de dados do LLM | **P1** | JSON.parse direto sem schema validation |
| D6 | Sem tracking de custos | **P2** | Impossível saber gasto por request |

---

## Fase 3: Frontend & UX

### Acessibilidade (WCAG)

| Critério | Status | Detalhe |
|----------|--------|---------|
| Contraste | PARCIAL | `text-slate-400` falha AA (3.3:1 < 4.5:1) |
| Keyboard | PARCIAL | Sem `aria-label` em controles interativos |
| Screen reader | FRACO | Sem `aria-live` para loading/error |
| Focus management | FRACO | Foco não move entre steps |

### Débitos Frontend

| # | Débito | Severidade | Detalhe |
|---|--------|-----------|---------|
| F1 | Contraste insuficiente em labels | **P1** | `text-slate-400` falha WCAG AA |
| F2 | Sem aria-labels | **P1** | Controles interativos sem labels acessíveis |
| F3 | Touch targets pequenos | **P1** | Ícones 16x16px na tabela mobile |
| F4 | Sem focus management | **P2** | Navegação entre steps não move foco |
| F5 | Sem design tokens | **P2** | Cores/spacing ad-hoc |
| F6 | Select nativo sem componente | **P3** | Inconsistente com design system |
| F7 | Loading sem aria-live | **P2** | Screen readers não anunciam estados |
| F8 | Sem empty state | **P2** | 0 resultados = tela vazia |

---

## Consolidado: Débitos Priorizados

### P0 — Corrigir Imediatamente (2)
- **A1:** Credenciais expostas no `.env`
- **D1:** Zero persistência

### P1 — Corrigir Neste Sprint (10)
- A2, A3, A4, A10, D2, D3, D5, F1, F2, F3

### P2 — Próximo Sprint (11)
- A5, A6, A7, A8, A11, D4, D6, F4, F5, F7, F8

### P3 — Backlog (3)
- A9, A12, F6

---

## Roadmap Sugerido

### Sprint 1: Segurança & Fundação
- Rotacionar TODAS as credenciais expostas. Remover `.env` do git history
- Rate limiting + auth básica
- Remover `.eslintrc.json`, manter `eslint.config.mjs`
- Remover `ignoreDuringBuilds: true`
- Zod para validar respostas do Gemini

### Sprint 2: Persistência & Cache
- Integrar Supabase para persistir leads, buscas e relatórios
- Tracking de custos por request
- Setup Vitest + testes básicos
- Limpar dependências mortas

### Sprint 3: UX & Qualidade
- Fix acessibilidade (contraste, aria-labels, touch targets)
- Focus management + aria-live
- Centralizar design tokens
- Empty state
- Substituir `any` por tipos concretos
- React Error Boundary

---

## Métricas do Projeto

| Métrica | Valor |
|---------|-------|
| Total de arquivos (código) | 15 |
| Total de componentes | 7 |
| Total de API routes | 2 |
| Total de débitos | 26 |
| P0 (críticos) | 2 |
| P1 (sprint atual) | 10 |
| P2 (próximo sprint) | 11 |
| P3 (backlog) | 3 |
| Testes | 0 |
| Cobertura | 0% |
