import { NestFactory } from '@nestjs/core';
import { NestarBatchModule } from './nestar-batch.module.js';

async function bootstrap() {
	const app = await NestFactory.create(NestarBatchModule);
	// Batch o'z portida ishlaydi (3001), API (3000) bilan to'qnashmaydi
	await app.listen(process.env.PORT_BATCH ?? 3001);
}

await bootstrap();
