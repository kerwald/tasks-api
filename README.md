# NestJS API - Tarefas e Workers (Persistência em JSON)

Projeto desenvolvido para a disciplina de **IPPD** (Laboratório de Sistemas Ubíquos e Paralelos - LUPS / CDTec / UFPel).

## 🚀 Sobre o Projeto

Este projeto consiste em uma API REST desenvolvida em **NestJS** com persistência de dados em arquivos **JSON**, sem dependência de banco de dados externo neste momento. Os dados persistem em disco e permanecem disponíveis mesmo após reiniciar a aplicação.

O projeto implementa:
1. **Módulo Tasks**: gerenciamento de tarefas distribuídas (cálculo de intervalos, status e resultados).
2. **Módulo Workers (Segundo módulo)**: gerenciamento das máquinas operárias/nós de processamento (IP, porta, threads, status).
3. **Persistência Assíncrona com Fila de Escrita**: evita condições de corrida em gravações simultâneas nos arquivos JSON (`writeQueue`).
4. **Coleção para Insomnia**: arquivo `insomnia-collection.json` pronto para importação.
5. **Script de Testes Automatizados**: `node test-api.mjs` que testa todas as rotas e valida a persistência após reiniciar o servidor.

---

## 📁 Estrutura do Projeto

```text
tasks-api/
├── data/
│   ├── tasks.json             # Persistência das tarefas
│   └── workers.json           # Persistência dos workers
├── src/
│   ├── tasks/
│   │   ├── dto/
│   │   │   ├── create-task.dto.ts
│   │   │   └── update-task.dto.ts
│   │   ├── tasks.controller.ts
│   │   ├── tasks.service.ts
│   │   └── tasks.module.ts
│   ├── workers/
│   │   ├── dto/
│   │   │   ├── create-worker.dto.ts
│   │   │   └── update-worker.dto.ts
│   │   ├── workers.controller.ts
│   │   ├── workers.service.ts
│   │   └── workers.module.ts
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   └── main.ts
├── insomnia-collection.json    # Coleção pronta para importar no Insomnia
├── test-api.mjs                # Teste automatizado de rotas e reinício
└── package.json
```

---

## 📡 Rotas da API

### 1. Módulo `Tasks` (`/tasks`)

| Método | Endpoint | Descrição | Exemplo de Body |
| :--- | :--- | :--- | :--- |
| **GET** | `/tasks` | Lista todas as tarefas | - |
| **GET** | `/tasks/:id` | Busca tarefa por ID | - |
| **POST** | `/tasks` | Cria nova tarefa | `{"descricao": "Calcular primos", "inicio": 1, "fim": 1000}` |
| **PUT** | `/tasks/:id` | Atualização completa da tarefa | `{"descricao": "Calcular primos", "inicio": 1, "fim": 1000, "status": "concluido", "resultado": [2,3,5,7]}` |
| **PATCH** | `/tasks/:id` | Atualização parcial | `{"status": "em_execucao"}` |
| **DELETE** | `/tasks/:id` | Remove uma tarefa | - |

---

### 2. Módulo `Workers` (`/workers`)

| Método | Endpoint | Descrição | Exemplo de Body |
| :--- | :--- | :--- | :--- |
| **GET** | `/workers` | Lista todos os workers | - |
| **GET** | `/workers/:id` | Busca worker por ID | - |
| **POST** | `/workers` | Cadastra novo worker | `{"nome": "Worker-Alpha", "ip": "192.168.1.101", "porta": 8081, "capacidadeThreads": 16}` |
| **PUT** | `/workers/:id` | Atualização completa do worker | `{"nome": "Worker-Alpha-Super", "ip": "192.168.1.101", "porta": 8081, "capacidadeThreads": 32, "status": "ocupado"}` |
| **PATCH** | `/workers/:id` | Atualização parcial (ex: status) | `{"status": "manutencao"}` |
| **DELETE** | `/workers/:id` | Remove um worker | - |

---

## 🛠️ Como Executar

### Pré-requisitos
- Node.js (versão 18 ou superior)
- npm

### Instalação de dependências
```bash
npm install
```

### Compilar o projeto
```bash
npm run build
```

### Iniciar o servidor em modo desenvolvimento
```bash
npm run start:dev
```
A API estará acessível em `http://localhost:3000`.

---

## 🧪 Testando as Rotas

### Opção 1: Teste Automatizado de Todas as Rotas e Persistência
Executa criação, consulta, atualização total (PUT), atualização parcial (PATCH), remoção (DELETE), encerra o servidor, reinicia e valida se os dados persistiram:
```bash
node test-api.mjs
```

### Opção 2: Insomnia
1. Abra o Insomnia.
2. Clique em **Import** e selecione o arquivo `insomnia-collection.json`.
3. Todas as rotas de `Tasks` e `Workers` estarão organizadas e prontas para envio.

---

## 📤 Publicando no GitHub

Para entregar o link no GitHub:
```bash
git init
git add .
git commit -m "feat: implementacao completa das rotas tasks e workers com persistencia JSON"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git
git push -u origin main
```
