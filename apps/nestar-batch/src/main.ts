// ============================================================
// nestar-batch/main.ts — BATCH ilovasining kirish nuqtasi
// ============================================================
// Nestar'da ikkita mustaqil ilova bor:
//   nestar-api   — foydalanuvchi so'rovlariga javob beradi (GraphQL)
//   nestar-batch — fonda rejali vazifalarni bajaradi (masalan, har kuni
//                  statistikani yangilash, eski ma'lumotni tozalash)
// Ikkalasi alohida ishga tushadi, shuning uchun portlari ham alohida.
import { NestFactory } from '@nestjs/core';
import { NestarBatchModule } from './nestar-batch.module.js';

async function bootstrap() {
	const app = await NestFactory.create(NestarBatchModule);

	// PORT_BATCH .env'da yozilmagan bo'lsa, 3001 ishlatiladi.
	// (Asl ironrabb loyihasida bu yerda 3000 turgan edi: API ham 3000 bo'lgani
	// uchun ikkalasi birga ishga tushganda "port band" xatosi chiqardi.)
	await app.listen(process.env.PORT_BATCH ?? 3001);
}

await bootstrap();
