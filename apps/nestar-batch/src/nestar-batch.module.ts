import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { NestarBatchController } from './nestar-batch.controller.js';
import { NestarBatchService } from './nestar-batch.service.js';

// Batch ilovasining ildiz moduli
@Module({
	// .env faylidagi sozlamalarni yuklash
	imports: [ConfigModule.forRoot()],
	controllers: [NestarBatchController],
	providers: [NestarBatchService],
})
export class NestarBatchModule {}
