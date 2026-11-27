# 🔥 Churrascômetro — Calculadora de Churrasco

Aplicação web mobile-first para planejar churrascos de forma rápida e visual: calcula a quantidade exata de cada tipo de carne, recomenda a quantidade de carvão conforme a duração do churrasco, estima o custo total e por convidado e gera uma **lista de compras em formato de cupom térmico impresso** pronta para usar no mercado ou compartilhar no WhatsApp.

---

## ✨ Principais Funcionalidades

- **Fluxo guiado em 4 etapas + Nota de Compras:**
  1. **Convidados, Apetite e Carnes:** ajuste rápido de pessoas (`-5`, `-1`, `+1`, `+5` ou digitação), escolha do nível de apetite e seleção das carnes.
  2. **Preços por kg:** validação em tempo real que libera o avanço assim que todos os preços das carnes escolhidas são preenchidos.
  3. **Distribuição inteligente de porcentagens (`100%`):**
     - Prioriza **Carne Bovina em `50%`** por padrão quando escolhida junto com outras carnes.
     - Trabalha **apenas com números inteiros**, redistribuindo automaticamente o restante entre as carnes destravadas sem gerar dízimas.
     - Permite **fixar (`FIXAR`)** a porcentagem de qualquer carne enquanto ajusta as demais.
  4. **Cálculo de Carvão:** estima a quantidade ideal de carvão (em `kg` e em sacos de `5 kg`) combinando o total de carne e a **duração do churrasco** (`0,5 h` a `12 h`), com campo opcional para informar o valor do carvão.
  5. **Resultado em formato de Nota Térmica:**
     - **Checklist interativo** para riscar os itens conforme são comprados.
     - **Copiar lista** formatada em texto para a área de transferência.
     - **Compartilhar imagem (`PNG`)** da nota via Web Share API (com fallback para download automático).
     - **Imprimir / Salvar em PDF** com folha limpa (`@media print`), sem fundo escuro nem botões.
- **Persistência automática (`localStorage`):** salva etapa atual, convidados, carnes, preços, porcentagens, horas de churrasco, valor do carvão e itens já marcados na lista.
- **Pronto para celular (PWA / Web App):** manifesto configurado para instalação na tela inicial (`display: standalone`), estética escura (carvão + laranja brasa) e alvos de toque otimizados.

---

## 🧭 Diagrama de Fluxo da Aplicação

```mermaid
flowchart TD
    A["Início do App"] --> B{"Dados salvos no localStorage?"}
    B -- "Sim" --> C["Restaura etapa, carnes, preços e itens marcados"]
    B -- "Não" --> D["Inicia na Etapa 1 com padrões"]

    C --> E["Etapa 1: Início (Inicio.tsx)"]
    D --> E

    E -->|"Define nº de pessoas, nível de apetite e tipos de carne"| F["Calcula distribuição inicial inteira (porcentagens.ts)"]
    F -->|"Carne Bovina inicia em 50% (se selecionada com outras)"| G["Etapa 2: Preços por kg (Precos.tsx)"]

    G -->|"Preenche R$/kg de todas as carnes escolhidas"| H["Etapa 3: Proporção das Carnes (SliderPorcentagens.tsx)"]
    H -->|"Ajusta sliders/inputs ou trava carnes (FIXAR)"| I["Redistribui restante em inteiros (distribuicao.ts)"]
    I --> J["Etapa 4: Carvão e Duração (Carvao.tsx)"]

    J -->|"Escolhe horas (0,5h a 12h) + valor opcional do carvão"| K["Calcula kg de carvão e sacos de 5 kg (carvao.ts)"]
    K --> L["Etapa 5: Nota de Compras Impressa (Resultado.tsx)"]

    L --> M["Checklist de itens comprados"]
    L --> N["Copiar lista em texto"]
    L --> O["Compartilhar imagem PNG (html2canvas)"]
    L --> P["Imprimir / Salvar em PDF"]
    L --> Q["Novo cálculo (reseta checklist e volta à Etapa 1)"]
```

---

## 🧮 Regras de Cálculo

### 1. Quantidade Total de Carne
O consumo individual é definido pelo nível de apetite selecionado:

| Nível de Apetite | Consumo por Pessoa |
| :--- | :---: |
| **Leve** | `300 g` |
| **Médio** | `400 g` |
| **Pesado** | `500 g` |

$$\text{Total de Carne (kg)} = \frac{\text{Pessoas} \times \text{Gramas por Pessoa}}{1000}$$

### 2. Distribuição e Redistribuição das Carnes
- **Pesos base:** Carne Bovina (`50`), Frango (`20`), Linguiça (`20`) e Carne Suína (`10`).
- **Abertura da tela:** quando **Carne Bovina** é selecionada junto com outras carnes, ela inicia em **`50%`** e os outros `50%` são repartidos em múltiplos de `5%` entre as demais carnes.
- **Soma exata em `100%` (Método do Maior Resto):** em `src/utils/distribuicao.ts`, toda redistribuição usa pisos inteiros (`Math.floor`) e distribui as unidades restantes para as carnes com maiores restos fracionários, garantindo porcentagens `100%` inteiras sem sobras nem dízimas.

### 3. Estimativa de Carvão
Em `src/utils/carvao.ts`, a quantidade recomendada de carvão considera tanto o volume de carne quanto o **piso físico necessário para formar e manter o braseiro aceso** pelo tempo escolhido:

$$\text{Por Carne (kg)} = \text{Total de Carne (kg)} \times (0{,}4 + 0{,}15 \times \text{Horas})$$

$$\text{Piso do Braseiro (kg)} = 1{,}5 + 0{,}4 \times \text{Horas}$$

$$\text{Carvão (kg)} = \max\big(\text{Por Carne},\ \text{Piso do Braseiro}\big)$$

- **Churrasco padrão (`4 horas`):** a demanda por carne segue a proporção de mercado de **`1,0 kg` de carvão por `kg` de carne** (`+15%` por hora adicional).
- **Churrascos pequenos (poucas pessoas):** o **Piso do Braseiro** garante pelo menos `1,5 kg` para formar a cama inicial de brasa mais `0,4 kg/h` para manter o fogo vivo (ex.: `3,1 kg` em `4 horas`).
- O peso em `kg` é arredondado para `0,1 kg` (refletindo cada ajuste de `0,5 h` no slider) e convertido em quantidade de **sacos de `5 kg`** arredondada para cima.
- **Custo do carvão (opcional):** se informado na Etapa 4, entra na nota final somado ao custo total e ao rateio por pessoa; se deixado em branco, o resumo financeiro considera apenas as carnes.

---

## 🗂️ Estrutura do Projeto

```text
calculadora_de_churrasco/
├── public/
│   ├── icone churrascometro.svg   # Ícone da aplicação
│   └── manifest.webmanifest       # Manifesto PWA para instalação no celular
├── src/
│   ├── components/
│   │   ├── Inicio.tsx             # Etapa 1: convidados, apetite e seleção de carnes
│   │   ├── Precos.tsx             # Etapa 2: preço médio por kg de cada carne
│   │   ├── SliderPorcentagens.tsx # Etapa 3: sliders inteiros com trava (FIXAR)
│   │   ├── Carvao.tsx             # Etapa 4: duração do churrasco e valor opcional do carvão
│   │   ├── Resultado.tsx          # Etapa 5: nota térmica interativa e exportação
│   │   └── Resultado.css          # Estilos específicos do cupom térmico e impressão
│   ├── utils/
│   │   ├── armazenamento.ts       # Leitura e gravação segura no localStorage
│   │   ├── carvao.ts              # Fórmula de cálculo de carvão e sacos de 5 kg
│   │   ├── distribuicao.ts        # Algoritmo do maior resto para porcentagens inteiras
│   │   └── porcentagens.ts        # Distribuição inicial (prioridade para carne bovina)
│   ├── App.tsx                    # Controle de etapas, estado global e cabeçalho
│   ├── main.tsx                   # Ponto de entrada React
│   ├── index.css                  # Reset e configurações globais
│   └── tema.css                   # Design system (carvão, laranja brasa e papel térmico)
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🛠️ Tecnologias Utilizadas

- **[React 19](https://react.dev/)** + **[TypeScript](https://www.typescriptlang.org/)**
- **[Vite 7](https://vite.dev/)** (bundler e servidor de desenvolvimento)
- **[html2canvas](https://html2canvas.hertzen.com/)** (geração da imagem da nota para compartilhamento)
- **CSS puro com variáveis de tema** (estética térmica, animações e `@media print`)

---

## 🚀 Como Executar Localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão LTS recomendada)

### Passo a passo

```bash
# 1. Entre na pasta da aplicação
cd calculadora_de_churrasco

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

Abra o endereço exibido no terminal (geralmente `http://localhost:5173`).

### Outros scripts úteis

```bash
# Compilar para produção
npm run build

# Verificar lint (ESLint)
npm run lint

# Visualizar build de produção localmente
npm run preview
```

---

## 👤 Autor

Feito por **Felipe Cruz** ([@Felipehoc](https://github.com/Felipehoc)).
