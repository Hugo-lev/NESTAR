import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

// Asosiy HTTP (REST) so'rovlarni qabul qiluvchi controller ("/")
@Controller()
export class AppController {
	constructor(private readonly appService: AppService) {}

	// Server ishlayotganini tekshirish uchun GET "/" endpointi
	@Get()
	getHello(): string {
		return this.appService.getHello();
	}
}
