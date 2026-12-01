// ============================================================
// nestar-batch.service.ts — BATCH ilovasining xizmat (service) sinfi
// ============================================================
// Rejali vazifalar (cron) keyinchalik shu yerga yoziladi. Buning uchun
// @nestjs/schedule paketi va @Cron() dekoratori ishlatiladi.
import { Injectable } from '@nestjs/common';

@Injectable()
export class NestarBatchService {
	getHello(): string {
		return 'nestar-batch!';
	}
}
