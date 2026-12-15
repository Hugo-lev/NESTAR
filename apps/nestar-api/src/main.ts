import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { LoggingInterceptor } from './libs/interceptor/Logging.interceptor';
import { graphqlUploadExpress } from 'graphql-upload'; // fayl qabul qiluvchi middleware
import * as express from 'express'; // static papka ochish uchun

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	app.useGlobalPipes(new ValidationPipe());
	app.useGlobalInterceptors(new LoggingInterceptor());

	// CORS: boshqa domendagi frontend (masalan localhost:3000) serverga murojaat qila olsin
	app.enableCors({ origin: true, credentials: true });

	// Fayl yuklashni yoqamiz: bitta fayl max 15 MB, bir so'rovda max 10 ta fayl
	app.use(graphqlUploadExpress({ maxFileSize: 15000000, maxFiles: 10 }));

	// /uploads manzilini ochiq qilamiz, shunda brauzerda rasm ko'rinadi:
	// http://localhost:3007/uploads/member/rasm.jpg
	app.use('/uploads', express.static('./uploads'));

	await app.listen(process.env.PORT_API ?? 3000);
}
bootstrap();
