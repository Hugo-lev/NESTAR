// ============================================================
// app.controller.ts — oddiy HTTP (REST) so'rovlarni qabul qiluvchi sinf
// ============================================================
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

// @Controller() — bu sinf HTTP so'rovlarini qabul qilishini bildiradi.
// Qavs ichi bo'sh bo'lgani uchun manzil — ildiz: "/".
@Controller()
export class AppController {
	// Konstruktorda `private readonly appService: AppService` yozish orqali
	// NestJS AppService'ning tayyor nusxasini o'zi topib shu yerga beradi.
	// Bunga "Dependency Injection" (DI) deyiladi: `new AppService()` ni biz
	// o'zimiz yozmaymiz, NestJS qilib beradi.
	constructor(private readonly appService: AppService) {}

	// @Get() — brauzerda http://localhost:3000/ ochilganda shu metod ishlaydi.
	@Get()
	getHello(): string {
		// Asosiy ish service'da; controller faqat so'rovni service'ga uzatadi.
		return this.appService.getHello();
	}
}
