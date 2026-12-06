import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

// Ilovani ishga tushiruvchi asosiy funksiya
async function bootstrap() {
	// Observe telemetriyasi bilan NestJS ilovasini yaratish
	const app = await NestFactory.create(AppModule, {
		instrument: ObserveInstrument,
	});

	// .env dagi PORT_API portida serverni ishga tushirish (standart: 3000)
	await app.listen(process.env.PORT_API ?? 3000);
}

// OLDIN: fayl darajasidagi await faqat ESM'da ishlaydi
// await bootstrap();

// KEYIN: funksiyani await'siz chaqiramiz
// void = "qaytgan Promise'ni kutmayman" degani
void bootstrap();
