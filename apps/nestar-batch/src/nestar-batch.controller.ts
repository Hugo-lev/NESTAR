// ============================================================
// nestar-batch.controller.ts — BATCH ilovasining HTTP controller'i
// ============================================================
import { Controller, Get } from '@nestjs/common';
import { NestarBatchService } from './nestar-batch.service.js';

@Controller()
export class NestarBatchController {
	// NestJS NestarBatchService'ni o'zi topib beradi (Dependency Injection).
	constructor(private readonly nestarBatchService: NestarBatchService) {}

	// GET http://localhost:3001/ — ilova tirik ekanini tekshirish uchun.
	@Get()
	getHello(): string {
		return this.nestarBatchService.getHello();
	}
}
