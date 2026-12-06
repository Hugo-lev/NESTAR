import { Injectable } from '@nestjs/common';

// @Injectable: bu class'ni NestJS o'zi yaratib, kerakli joyga beradi
@Injectable()
export class AppService {
	// matn qaytaradigan oddiy method; faqat matni o'zgardi
	getHello(): string {
		return 'nestar-apiga hush kelibsiz!';
	}
}
