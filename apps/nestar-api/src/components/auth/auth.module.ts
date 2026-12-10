import { Module } from '@nestjs/common';
// HttpModule: tashqi API'larga so'rov yuborish uchun (axios). Hozircha ishlatilmaydi, keyinchalik kerak bo'ladi
import { HttpModule } from '@nestjs/axios';
// JwtModule: JWT token yaratish (sign) va tekshirish (verify) uchun NestJS moduli
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';

@Module({
	imports: [
		HttpModule,
		// JwtModule'ni sozlaymiz:
		JwtModule.register({
			secret: `${process.env.SECRET_TOKEN}`, // tokenni imzolaydigan maxfiy kalit (.env dan olinadi)
			signOptions: { expiresIn: '30d' }, // token 30 kundan keyin yaroqsiz bo'ladi
		}),
	],
	providers: [AuthService], // bu modul ichida AuthService yaratiladi
	exports: [AuthService], // AuthService boshqa modullarda ham ishlatilishi uchun TASHQARIGA chiqariladi
})
export class AuthModule {}
