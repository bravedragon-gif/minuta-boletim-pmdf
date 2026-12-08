# Publicações – Minuta (Boletim Ostensivo PMDF)

Aplicação web baseada no formulário **Publicações - Minuta** e nos modelos oficiais de Boletim Ostensivo da PMDF (**MINUTA 005** e **MINUTA 009**) para preenchimento estruturado de atos e geração instantânea de textos prontos para copiar e colar no SEI, Word ou Boletim.

## Funcionalidades

- **Tela de login integrada ao Supabase (padrão Seção Administrativa):**
  - Autenticação por **Matrícula + Senha** (`<matricula>@app.local`, com campo opcional de e-mail para contas legadas) e validação de vínculo ativo na tabela `personnel`.
- **Busca por Nome ou Matrícula em toda a aplicação:**
  - Autocompletar conectado em tempo real à tabela `personnel` do Supabase (ignorando acentos, pontos, barras e traços).
  - Funciona em **Nome do Requerente**, **Matrícula**, **Signatário (Nome)** e **Signatário (Matrícula)** no cabeçalho da Minuta, preenchendo automaticamente os campos associados (Nome, Matrícula, Posto/Graduação, Quadro e Gênero).
  - Filtro rápido por nome, matrícula ou tipo na aba **Atos** da Minuta.
- **Todos os 13 tipos de publicação do formulário:**
  - `Antecipação de Férias`, `Abono de Ponto Anual`, `Abono Natalício`, `Dispensa Recompensa`, `Atestados (LTSP)`, `Reprogramação de Férias`, `Licenças`, `Gozo de Férias`, `Requerimentos`, `Curso`, `Portaria`, `Cancelamento` e `Elogio`.
- **Modelos fiéis aos PDFs oficiais (MINUTA 005 e MINUTA 009):**
  - Estrutura completa da `1ª PARTE` à `6ª PARTE` com `Sem alteração` automática, `I. ASSUNTOS ADMINISTRATIVOS` / `a. Requerimentos/Despachos`, `I. JUSTIÇA` e agrupamento automático por bloco (`ANTECIPAÇÃO DE FÉRIAS`, `ABONO DE PONTO ANUAL`, `ABONO NATALÍCIO`, `REPROGRAMAÇÃO DE FÉRIAS`) e categoria (`1) Oficiais`, `2) Praças`, `3) Servidores Civis`).
- **Pronto para copiar e colar:**
  - Cópia de cada ato individual ou da Minuta completa, **Copiar p/ Word/SEI** (preservando *Times New Roman*), edição direta antes da cópia, exportação `.TXT` e impressão/PDF.

## Configuração e execução local

1. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
2. Execute:

```powershell
cd minuta-boletim-pmdf
npm.cmd install
npm.cmd run dev
```

Build de produção:

```powershell
npm.cmd run build
```
