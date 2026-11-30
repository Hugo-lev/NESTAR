import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
	const app = await NestFactory.create(AppModule, {
		instrument: ObserveInstrument,
	});
	// Port .env dagi PORT_API dan olinadi, yo'q bo'lsa 3000
	await app.listen(process.env.PORT_API ?? 3000);
}

// await: bootstrap() xato bersa (masalan port band), u jim o'tib ketmaydi, ko'rinadi.
// Faylning yuqori darajasida await ishlashi uchun package.json da "type": "module" kerak.
await bootstrap();
