import { Module } from '@nestjs/common';
import { WorkersService } from './workers.service.js';
import { WorkersController } from './workers.controller.js';

@Module({
  controllers: [WorkersController],
  providers: [WorkersService],
})
export class WorkersModule {}
