import { Injectable, NotFoundException } from '@nestjs/common';
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { CreateWorkerDto } from './dto/create-worker.dto.js';
import { UpdateWorkerDto } from './dto/update-worker.dto.js';

export interface Worker {
  id: number;
  nome: string;
  ip: string;
  porta: number;
  capacidadeThreads: number;
  status: string;
}

@Injectable()
export class WorkersService {
  private readonly filePath = join(process.cwd(), 'data', 'workers.json');
  private writeQueue: Promise<void> = Promise.resolve();

  private async ensureFileExists(): Promise<void> {
    const dir = dirname(this.filePath);
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }
    if (!existsSync(this.filePath)) {
      await writeFile(this.filePath, JSON.stringify([], null, 2), 'utf-8');
    }
  }

  private async readWorkers(): Promise<Worker[]> {
    try {
      await this.ensureFileExists();
      const data = await readFile(this.filePath, 'utf-8');
      return JSON.parse(data) as Worker[];
    } catch {
      return [];
    }
  }

  private async saveWorkers(workers: Worker[]): Promise<void> {
    await this.ensureFileExists();
    this.writeQueue = this.writeQueue.then(async () => {
      await writeFile(this.filePath, JSON.stringify(workers, null, 2), 'utf-8');
    });
    return this.writeQueue;
  }

  async findAll(): Promise<Worker[]> {
    return this.readWorkers();
  }

  async findOne(id: number): Promise<Worker> {
    const workers = await this.readWorkers();
    const worker = workers.find((w) => w.id === id);
    if (!worker) {
      throw new NotFoundException(`Worker com ID ${id} não encontrado.`);
    }
    return worker;
  }

  async create(dto: CreateWorkerDto): Promise<Worker> {
    const workers = await this.readWorkers();
    const nextId = workers.length > 0 ? Math.max(...workers.map((w) => w.id)) + 1 : 1;
    const newWorker: Worker = {
      id: nextId,
      nome: dto.nome,
      ip: dto.ip,
      porta: dto.porta,
      capacidadeThreads: dto.capacidadeThreads,
      status: 'disponivel',
    };
    workers.push(newWorker);
    await this.saveWorkers(workers);
    return newWorker;
  }

  async update(id: number, dto: UpdateWorkerDto): Promise<Worker> {
    const workers = await this.readWorkers();
    const index = workers.findIndex((w) => w.id === id);
    if (index === -1) {
      throw new NotFoundException(`Worker com ID ${id} não encontrado.`);
    }
    const updatedWorker: Worker = {
      id,
      nome: dto.nome,
      ip: dto.ip,
      porta: dto.porta,
      capacidadeThreads: dto.capacidadeThreads,
      status: dto.status,
    };
    workers[index] = updatedWorker;
    await this.saveWorkers(workers);
    return updatedWorker;
  }

  async patch(id: number, dto: Partial<UpdateWorkerDto>): Promise<Worker> {
    const workers = await this.readWorkers();
    const index = workers.findIndex((w) => w.id === id);
    if (index === -1) {
      throw new NotFoundException(`Worker com ID ${id} não encontrado.`);
    }
    const existing = workers[index];
    const patchedWorker: Worker = {
      ...existing,
      ...dto,
      id,
    };
    workers[index] = patchedWorker;
    await this.saveWorkers(workers);
    return patchedWorker;
  }

  async remove(id: number): Promise<void> {
    const workers = await this.readWorkers();
    const index = workers.findIndex((w) => w.id === id);
    if (index === -1) {
      throw new NotFoundException(`Worker com ID ${id} não encontrado.`);
    }
    workers.splice(index, 1);
    await this.saveWorkers(workers);
  }
}
