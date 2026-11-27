import { spawn, execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const PORT = 3000;
const BASE_URL = `http://127.0.0.1:${PORT}`;

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function killProc(proc) {
  try {
    if (process.platform === 'win32' && proc.pid) {
      execSync(`taskkill /pid ${proc.pid} /T /F`, { stdio: 'ignore' });
    } else {
      proc.kill('SIGTERM');
    }
  } catch {}
}

async function waitForServer(retries = 30) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`${BASE_URL}/`);
      if (res.ok || res.status === 404 || res.status === 200) return;
    } catch (e) {
      // console.log('retry', i, e.message);
      await sleep(300);
    }
  }
  throw new Error('Servidor não iniciou a tempo.');
}

function startServer() {
  const proc = spawn('node', ['dist/main.js'], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'inherit',
  });
  return proc;
}

async function run() {
  writeFileSync('data/tasks.json', '[]\n');
  writeFileSync('data/workers.json', '[]\n');

  console.log('--- ETAPA 1: Iniciando o servidor NestJS pela primeira vez ---');
  let server = startServer();
  await waitForServer();
  console.log('Servidor rodando em ' + BASE_URL);

  console.log('\n--- Testando Módulo TASKS ---');
  // 1. POST /tasks
  const postRes1 = await fetch(`${BASE_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ descricao: 'Calcular primos', inicio: 1, fim: 1000 }),
  });
  const task1 = await postRes1.json();
  console.log('POST /tasks (1):', postRes1.status, task1);

  // POST /tasks 2
  const postRes2 = await fetch(`${BASE_URL}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ descricao: 'Processar matriz', inicio: 1001, fim: 2000 }),
  });
  const task2 = await postRes2.json();
  console.log('POST /tasks (2):', postRes2.status, task2);

  // 2. GET /tasks
  const getTasksRes = await fetch(`${BASE_URL}/tasks`);
  const allTasks = await getTasksRes.json();
  console.log('GET /tasks:', getTasksRes.status, 'Total tarefas:', allTasks.length);

  // 3. GET /tasks/:id
  const getTask1Res = await fetch(`${BASE_URL}/tasks/1`);
  const fetchedTask1 = await getTask1Res.json();
  console.log('GET /tasks/1:', getTask1Res.status, fetchedTask1);

  // 4. PUT /tasks/:id
  const putRes = await fetch(`${BASE_URL}/tasks/1`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      descricao: 'Calcular primos (concluído)',
      inicio: 1,
      fim: 1000,
      status: 'concluido',
      resultado: [2, 3, 5, 7, 11],
    }),
  });
  const updatedTask1 = await putRes.json();
  console.log('PUT /tasks/1:', putRes.status, updatedTask1);

  // 5. PATCH /tasks/:id
  const patchRes = await fetch(`${BASE_URL}/tasks/2`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'em_execucao' }),
  });
  const patchedTask2 = await patchRes.json();
  console.log('PATCH /tasks/2:', patchRes.status, patchedTask2);

  // 6. DELETE /tasks/:id
  const delRes = await fetch(`${BASE_URL}/tasks/2`, { method: 'DELETE' });
  console.log('DELETE /tasks/2:', delRes.status);

  // GET /tasks após DELETE
  const tasksAfterDel = await (await fetch(`${BASE_URL}/tasks`)).json();
  console.log('GET /tasks pós-delete:', tasksAfterDel.length === 1 ? 'OK (apenas 1 tarefa)' : 'FALHA');

  console.log('\n--- Testando Módulo WORKERS (Segundo módulo) ---');
  // 1. POST /workers
  const postWorkerRes1 = await fetch(`${BASE_URL}/workers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome: 'Worker-Alpha',
      ip: '192.168.1.101',
      porta: 8081,
      capacidadeThreads: 16,
    }),
  });
  const worker1 = await postWorkerRes1.json();
  console.log('POST /workers (1):', postWorkerRes1.status, worker1);

  const postWorkerRes2 = await fetch(`${BASE_URL}/workers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome: 'Worker-Beta',
      ip: '192.168.1.102',
      porta: 8082,
      capacidadeThreads: 8,
    }),
  });
  const worker2 = await postWorkerRes2.json();
  console.log('POST /workers (2):', postWorkerRes2.status, worker2);

  // 2. GET /workers
  const getWorkersRes = await fetch(`${BASE_URL}/workers`);
  const allWorkers = await getWorkersRes.json();
  console.log('GET /workers:', getWorkersRes.status, 'Total workers:', allWorkers.length);

  // 3. GET /workers/:id
  const getWorker1Res = await fetch(`${BASE_URL}/workers/1`);
  console.log('GET /workers/1:', getWorker1Res.status, await getWorker1Res.json());

  // 4. PUT /workers/:id
  const putWorkerRes = await fetch(`${BASE_URL}/workers/1`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome: 'Worker-Alpha-Super',
      ip: '192.168.1.101',
      porta: 8081,
      capacidadeThreads: 32,
      status: 'ocupado',
    }),
  });
  console.log('PUT /workers/1:', putWorkerRes.status, await putWorkerRes.json());

  // 5. PATCH /workers/:id
  const patchWorkerRes = await fetch(`${BASE_URL}/workers/2`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'manutencao' }),
  });
  console.log('PATCH /workers/2:', patchWorkerRes.status, await patchWorkerRes.json());

  // 6. DELETE /workers/:id
  const delWorkerRes = await fetch(`${BASE_URL}/workers/2`, { method: 'DELETE' });
  console.log('DELETE /workers/2:', delWorkerRes.status);

  // Concluir etapa 1 e derrubar servidor
  killProc(server);
  await sleep(1500);

  console.log('\n--- Verificação dos arquivos JSON no disco ---');
  console.log('data/tasks.json:', readFileSync('data/tasks.json', 'utf-8'));
  console.log('data/workers.json:', readFileSync('data/workers.json', 'utf-8'));

  console.log('\n--- ETAPA 2: Reiniciando o servidor NestJS para confirmar persistência ---');
  server = startServer();
  await waitForServer();
  console.log('Servidor reiniciado com sucesso!');

  const tasksAfterRestart = await (await fetch(`${BASE_URL}/tasks`)).json();
  console.log('GET /tasks após reinício:', JSON.stringify(tasksAfterRestart, null, 2));

  const workersAfterRestart = await (await fetch(`${BASE_URL}/workers`)).json();
  console.log('GET /workers após reinício:', JSON.stringify(workersAfterRestart, null, 2));

  if (tasksAfterRestart.length === 1 && tasksAfterRestart[0].status === 'concluido' &&
      workersAfterRestart.length === 1 && workersAfterRestart[0].nome === 'Worker-Alpha-Super') {
    console.log('\n>>> SUCESSO ABSOLUTO: Todos os dados foram persistidos e recarregados após reiniciar o servidor! <<<');
  } else {
    console.error('Falha na persistência.');
    process.exitCode = 1;
  }

  killProc(server);
  await sleep(1000);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
