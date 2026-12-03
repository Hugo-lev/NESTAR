import { NestFactory } from '@nestjs/core';
import { NestarBatchModule } from './nestar-batch.module.js';

// Fonda ishlaydigan batch (rejali vazifalar) ilovasini ishga tushirish
async function bootstrap() {
	const app = await NestFactory.create(NestarBatchModule);

	// .env dagi PORT_BATCH portida serverni tinglashga qo'yish (standart: 3001)
	await app.listen(process.env.PORT_BATCH ?? 3001);
}

await bootstrap();
