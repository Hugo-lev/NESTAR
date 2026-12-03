import { Controller, Get } from '@nestjs/common';
import { NestarBatchService } from './nestar-batch.service.js';

// Batch ilovasining holatini tekshiruvchi HTTP controller
@Controller()
export class NestarBatchController {
	constructor(private readonly nestarBatchService: NestarBatchService) {}

	// GET "/" — batch server tirik ekanini tekshirish
	@Get()
	getHello(): string {
		return this.nestarBatchService.getHello();
	}
}
