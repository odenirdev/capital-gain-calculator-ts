# Calculadora de Ganho de Capital

Solução para o desafio de cálculo de imposto sobre ganho de capital em operações de compra e venda de ações.

## 📋 Decisões Técnicas e Arquiteturais

### Escolha da Linguagem

Optei por **TypeScript** pelos seguintes motivos:
- **Proficiência técnica**: Tenho maior domínio da linguagem, o que me permite demonstrar melhor minhas habilidades
- **Programação Orientada a Objetos**: TypeScript oferece suporte robusto para OOP, permitindo criar uma solução bem estruturada e mantível
- **Tipagem estática**: A tipagem forte ajuda a prevenir erros em tempo de desenvolvimento e torna o código mais seguro e autodocumentado
- **Ecossistema maduro**: Ferramentas como Jest e ts-node facilitam o desenvolvimento e testes

### Arquitetura

A solução foi desenvolvida seguindo princípios de **Domain-Driven Design (DDD)** com a seguinte estrutura:

```
src/
├── index.ts                    # Ponto de entrada da aplicação
├── cli/
│   └── App.ts                  # Camada de interface CLI
└── domain/
    ├── CapitalGainsCalculator.ts  # Lógica de cálculo de impostos
    ├── Operation.ts               # Modelo de operação
    ├── Portfolio.ts               # Gerenciamento de portfólio
    └── types.ts                   # Tipos e interfaces do domínio
```

**Camadas da aplicação:**

1. **Domain (Domínio)**: Contém a lógica de negócio pura, sem dependências externas
   - `CapitalGainsCalculator`: Implementa as regras de cálculo de imposto (20% sobre lucro acima de R$20.000)
   - `Portfolio`: Gerencia o estado do portfólio (quantidade de ações e preço médio ponderado)
   - `Operation`: Representa uma operação de compra ou venda
   - `types.ts`: Define os tipos e interfaces do domínio

2. **CLI (Interface)**: Camada de apresentação que interage com o usuário
   - `App`: Orquestra o fluxo da aplicação, lendo entrada e formatando saída

3. **Index**: Ponto de entrada que conecta stdin/stdout com a aplicação

## 📚 Frameworks e Bibliotecas

A solução utiliza **apenas bibliotecas de desenvolvimento**, sem dependências de produção:

### Dependências de Desenvolvimento

- **TypeScript** (`^5.9.3`): Compilador e sistema de tipos
  - *Justificativa*: Fornece tipagem estática e recursos de OOP modernos

- **ts-node** (`^10.9.2`): Executor de TypeScript sem compilação prévia
  - *Justificativa*: Permite executar código TypeScript diretamente, facilitando o desenvolvimento

- **Jest** (`^30.2.0`): Framework de testes
  - *Justificativa*: Framework completo e popular para testes unitários e de integração em TypeScript
  
- **ts-jest** (`^29.4.6`): Preset do Jest para TypeScript
  - *Justificativa*: Integração perfeita entre Jest e TypeScript

- **@types/node** e **@types/jest**: Definições de tipos
  - *Justificativa*: Fornece tipagem para APIs do Node.js e Jest

### Sem Dependências de Produção

A aplicação **não possui dependências de produção**, utilizando apenas a biblioteca padrão do Node.js (`fs` para leitura de stdin).

## 🚀 Como Compilar e Executar

### Pré-requisitos

- Node.js (versão 14 ou superior)
- npm ou yarn

### Instalação

```bash
# Instalar dependências
npm install
```

### Executar a Aplicação

A aplicação pode ser executada de duas formas:

#### 1. Lendo do stdin (entrada padrão)

A aplicação lê operações do stdin e escreve os resultados no stdout.

**Método 1: Usando npm start**
```bash
echo '[{"operation":"buy", "unit-cost":10.00, "quantity": 100}]' | npm start
```

**Método 2: Usando ts-node diretamente**
```bash
echo '[{"operation":"buy", "unit-cost":10.00, "quantity": 100}]' | ts-node src/index.ts
```

#### 2. Lendo do arquivo src/stdin

Se nenhuma entrada for fornecida via stdin, a aplicação automaticamente lerá os dados do arquivo `src/stdin`.

**Exemplo:**
```bash
# Adicione suas operações no arquivo src/stdin
# Em seguida, execute:
npm start
```

Isso é útil para desenvolvimento e testes, permitindo executar o programa sem precisar usar pipes ou redirecionamento.

**Formato de entrada esperado:**
```json
[{"operation":"buy", "unit-cost":10.00, "quantity": 100}]
[{"operation":"buy", "unit-cost":20.00, "quantity": 10000}, {"operation":"sell", "unit-cost":20.00, "quantity": 5000}]
```

Cada linha representa uma lista de operações que serão processadas em sequência.

**Formato de saída:**
```json
[{"tax":0.00}]
[{"tax":0.00},{"tax":0.00}]
```

## 🧪 Como Executar os Testes

A solução possui cobertura de testes unitários e de integração.

### Executar todos os testes

```bash
npm test
```

### Executar testes em modo watch

```bash
npm run test:watch
```

### Executar testes com cobertura

```bash
npm run test:coverage
```

### Estrutura de Testes

```
tests/
├── App.integration.test.ts           # Testes de integração end-to-end
├── CapitalGainsCalculator.test.ts    # Testes unitários do calculador
├── Operation.test.ts                 # Testes unitários de operação
└── Portfolio.test.ts                 # Testes unitários do portfólio
```

**Cobertura mínima configurada:** 80% em todas as métricas (branches, functions, lines, statements)

## 🎯 Conclusão

A solução implementada demonstra uma abordagem profissional para resolução de problemas através de:

- **Simplicidade**: Código direto ao ponto, sem abstrações desnecessárias
- **Estrutura modular**: Organização inspirada em DDD, adaptada à necessidade do projeto
- **Tipagem forte**: Uso de TypeScript para garantir segurança e manutenibilidade
- **Cobertura de testes**: Testes unitários e de integração com alta cobertura

O projeto resolve o problema proposto de forma eficiente e escalável, estando pronto para manutenção e evolução futura.