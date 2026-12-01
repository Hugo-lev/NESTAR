// ============================================================
// app.service.ts — biznes mantiq (haqiqiy ish) shu yerda yoziladi
// ============================================================
import { Injectable } from '@nestjs/common';

// @Injectable() — bu sinfni boshqa sinflarga "inject" (ulash) mumkinligini
// bildiradi. Shu belgi bo'lmasa, NestJS uni constructor'ga bera olmaydi.
@Injectable()
export class AppService {
	getHello(): string {
		return 'nestar-api!';
	}
}
