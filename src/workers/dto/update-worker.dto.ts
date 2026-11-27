import { CreateWorkerDto } from './create-worker.dto.js';

export class UpdateWorkerDto extends CreateWorkerDto {
  status: string;
}
