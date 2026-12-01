// ============================================================
// main.ts — ILOVANING KIRISH NUQTASI (eshik)
// ============================================================
// `npm run start:dev` buyrug'i aynan shu fayldan boshlanadi.
// Bu fayl 3 ish qiladi:
//   1) NestFactory yordamida ilovani yaratadi (AppModule asosida)
//   2) Kuzatuv (Observe) asbobini ulaydi
//   3) Serverni ma'lum portda tinglashga qo'yadi

// NestFactory — NestJS ilovasini "ishlab chiqaruvchi zavod".
import { NestFactory } from '@nestjs/core';

// DIQQAT: ESM rejimida (package.json'da "type": "module") nisbiy import
// oxirida albatta ".js" bo'lishi shart, garchi haqiqiy fayl ".ts" bo'lsa ham.
// TypeScript kompilyatsiya qilgach fayl ".js" bo'lib qoladi, shuning uchun
// Node.js uni aynan shunday nom bilan qidiradi.
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
	// Ilova yaratiladi. `instrument` — Observe kuzatuv asbobi (loglar, tracing).
	// Bu qism sizning dastlabki loyihangizda ham bor edi, o'zgartirmadik.
	const app = await NestFactory.create(AppModule, {
		instrument: ObserveInstrument,
	});

	// process.env.PORT_API — .env faylidagi PORT_API qiymati.
	// `??` operatori: chap tomon bo'sh (undefined/null) bo'lsa, o'ng tomondagi
	// 3000 ishlatiladi. Ya'ni .env'da port yozilmagan bo'lsa ham server ishlaydi.
	//
	// Nega .env shu yerda allaqachon o'qilgan? Chunki NestFactory.create()
	// AppModule'ni yuklayotganda ichidagi ConfigModule.forRoot() .env faylini
	// process.env ichiga joylab qo'yadi. Shundan keyin biz uni bu yerda o'qiymiz.
	await app.listen(process.env.PORT_API ?? 3000);
}

// Top-level await: ESM'da funksiyadan tashqarida ham `await` yozish mumkin.
await bootstrap();
