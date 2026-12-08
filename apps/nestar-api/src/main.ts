// NestFactory - ilovani yaratuvchi "zavod"
import { NestFactory } from '@nestjs/core';
// loyihaning bosh moduli
import { AppModule } from './app.module';
// DTO dagi qoidalar (@IsNotEmpty, @Length) bo'yicha tekshiruvchi
import { ValidationPipe } from '@nestjs/common';
// 2-bandda yozgan interceptorimiz
import { LoggingInterceptor } from './libs/interceptor/Logging.interceptor';

// async - ichida await ishlatiladi
async function bootstrap() {
	// ilovani yaratamiz va tayyor bo'lishini kutamiz
	const app = await NestFactory.create(AppModule);
	// BUGUN: validation hamma joyda (har funksiyaga @UsePipes shart emas)
	app.useGlobalPipes(new ValidationPipe());
	// BUGUN: logging hamma so'rovda
	app.useGlobalInterceptors(new LoggingInterceptor());
	// .env dagi PORT_API, u bo'lmasa 3000
	await app.listen(process.env.PORT_API ?? 3000);
}
// funksiyani ishga tushiramiz
bootstrap();
