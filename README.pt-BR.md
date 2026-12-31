---
title: sudoku-next
repo: https://github.com/cassiossousa/sudoku-next
demo: https://sudoku-next-neon.vercel.app/
featured: true
category: frontend
technologies:
  - Next.js
  - TypeScript
  - React
  - Tailwind
  - Jest
summary:
  - 'Aplicação web de Sudoku: Next.js, TypeScript, Tailwind'
  - 'Solver de propagação de restrições (single-guess, técnicas humanas) e backtracking, com rastreamento de passos'
  - 'Anotações (pencil marks), seleção de dificuldade e geração de puzzles por seed'
highlights:
  - Solver de propagação de restrições com técnicas humanas e backtracking
  - Rastreamento e visualização de passos do solver
  - Suíte Jest cobrindo solver, gerador, estado e UI
  - Gerador por seed com variações baseadas em transformações
---

[English](README.md) | [Português (pt-BR)](README.pt-BR.md)

# Sudoku Next

Aplicação web de Sudoku com Next.js e TypeScript: solvers de propagação de restrições e backtracking, geração de puzzles por seed.

## Visão Geral

Este projeto implementa um jogo de Sudoku completo com dois algoritmos poderosos de resolução:

- **Solver Single-Guess**: Resolve puzzles com eficiência preenchendo células que têm apenas um valor possível
- **Solver Backtracking**: Um algoritmo brute-force abrangente capaz de resolver qualquer puzzle de Sudoku válido, incluindo os que têm múltiplas soluções

A aplicação demonstra padrões avançados de TypeScript, pensamento algorítmico e práticas modernas de desenvolvimento React.

## Funcionalidades

- **Tabuleiro de Sudoku Interativo**: grade 9x9 com segmentação correta de caixas 3x3
- **Dois Algoritmos de Resolução**:
  - Resolução rápida single-guess para puzzles fáceis
  - Algoritmo completo de backtracking para puzzles complexos
- **Arquitetura Type-Safe**: implementação completa em TypeScript com interfaces e classes
- **Testes Abrangentes**: suíte Jest cobrindo a funcionalidade principal
- **Design Responsivo**: UI limpa com estilos Tailwind CSS
- **Rastreamento de Passos do Solver**: log detalhado do processo de resolução

## Stack Tecnológica

### Framework Core

- **Next.js 16.2.1** - Framework React com App Router
- **React 19.2.3** - Biblioteca de UI
- **TypeScript 5** - JavaScript type-safe

### Estilização e UI

- **Tailwind CSS 4** - Framework CSS utility-first
- **Geist Fonts** - Tipografia moderna da Vercel

### Desenvolvimento e Testes

- **Jest 30.2.0** - Framework de testes
- **React Testing Library** - Utilitários de teste de componentes
- **ESLint 9** - Lint e formatação de código
- **PostCSS** - Processamento de CSS

## Arquitetura

### Componentes Core

#### Engine de Sudoku (`app/sudoku/`)

- `SudokuGridCell`: implementação de célula individual com gerenciamento de valores
- `SudokuGrid`: classe principal da grade com validação e capacidades de resolução
- Interfaces para type safety: `IGridCell`, `IGrid`

#### Algoritmos de Resolução (`app/solver/`)

- `single-guess.tsx`: solver otimizado para células com valor único possível
- `backtracking.tsx`: algoritmo recursivo completo de backtracking
- `step.tsx`: rastreamento de passos para visualização do solver
- Suítes de teste abrangentes para ambos os algoritmos

#### Componentes de UI (`app/components/`)

- `sudoku-game.tsx`: componente principal do jogo com renderização da grade
- `sudoku-game-cell.tsx`: componente de célula interativo
- `sudoku-game-cell-initial.tsx`: componente somente leitura para valores iniciais

### Detalhes dos Algoritmos

#### Solver Single-Guess

- Preenche iterativamente células com apenas um valor possível
- Otimiza outros algoritmos de resolução reduzindo a complexidade
- Retorna passos de resolução para rastreamento

#### Solver Backtracking

- Abordagem brute-force recursiva com otimizações
- Lida com puzzles de múltiplas soluções
- Complexidade: O(exp(N)) onde N é o número de células vazias
- Inclui documentação detalhada sobre a abordagem algorítmica

## Primeiros Passos

### Pré-requisitos

- Node.js (versão 18 ou superior recomendada)
- Gerenciador de pacotes npm ou yarn

### Instalação

```bash
# Clone o repositório
git clone https://github.com/cassiossousa/sudoku-next.git
cd sudoku-next

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador para ver a aplicação.

## Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev          # Inicia o servidor de desenvolvimento
npm run build        # Build para produção
npm run start        # Inicia o servidor de produção

# Testes
npm run test         # Executa os testes uma vez
npm run test:watch   # Executa os testes em modo watch

# Qualidade de Código
npm run lint         # Executa o ESLint
npm run lint-fix     # Corrige problemas do ESLint automaticamente
```

## Estrutura do Projeto

```
sudoku-next/
├── app/
│   ├── components/          # Componentes React de UI
│   │   ├── sudoku-game.tsx
│   │   ├── sudoku-game-cell.tsx
│   │   └── sudoku-game-cell-initial.tsx
│   ├── solver/              # Algoritmos de resolução
│   │   ├── backtracking.tsx
│   │   ├── single-guess.tsx
│   │   ├── step.tsx
│   │   └── [arquivos de teste]
│   ├── sudoku/              # Lógica principal do Sudoku
│   │   ├── sudoku.tsx
│   │   └── sudoku.spec.ts
│   ├── globals.css          # Estilos globais
│   ├── layout.tsx           # Layout raiz
│   └── page.tsx             # Página inicial
├── public/                  # Assets estáticos
├── [arquivos de config]     # Configs de TypeScript, Jest, ESLint
└── package.json
```

## Testes

O projeto inclui cobertura de testes abrangente:

```bash
# Execute todos os testes
npm test

# Execute os testes em modo watch durante o desenvolvimento
npm run test:watch
```

As suítes de teste cobrem:

- Funcionalidade da grade de Sudoku
- Algoritmo solver single-guess
- Algoritmo solver backtracking
- Casos de borda e tratamento de erros

## Performance dos Algoritmos

- **Puzzles fáceis** (resolvíveis por single-guess): < 1 segundo
- **Puzzles médios**: poucos segundos com backtracking
- **Puzzles difíceis** (17 pistas, solução única): poucos minutos
- **Puzzles muito complexos**: podem levar horas ou mais (múltiplas soluções)

## Contribuindo

1. Faça fork do repositório
2. Crie uma branch de feature (`git checkout -b feature/amazing-feature`)
3. Commit suas alterações (`git commit -m 'Add amazing feature'`)
4. Faça push para a branch (`git push origin feature/amazing-feature`)
5. Abra um Pull Request

## Licença

Este projeto é open source e está disponível sob a [Licença MIT](LICENSE).

## Repositório

https://github.com/cassiossousa/sudoku-next
