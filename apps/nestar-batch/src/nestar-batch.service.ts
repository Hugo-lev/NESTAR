import { Injectable } from '@nestjs/common';

// Rejali fon vazifalari (cron joblar) yoziladigan xizmat sinfi
@Injectable()
export class NestarBatchService {
	getHello(): string {
		return 'nestar-batch!';
	}
}
