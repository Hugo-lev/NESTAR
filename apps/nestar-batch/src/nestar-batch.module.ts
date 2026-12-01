// ============================================================
// nestar-batch.module.ts — BATCH ilovasining ildiz moduli
// ============================================================
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NestarBatchController } from './nestar-batch.controller.js';
import { NestarBatchService } from './nestar-batch.service.js';

@Module({
	// .env faylini o'qiydi (PORT_BATCH kabi qiymatlar uchun).
	imports: [ConfigModule.forRoot()],
	controllers: [NestarBatchController],
	providers: [NestarBatchService],
})
export class NestarBatchModule {}
