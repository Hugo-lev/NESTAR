import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';

@Module({
	imports: [
		HttpModule,
		// O'ZGARDI: register -> registerAsync + useFactory
		// SABAB: `register({...})` fayl import qilingan zahoti ishlaydi. O'sha paytda .env hali
		// yuklanmagan bo'lishi mumkin va SECRET_TOKEN = undefined bo'lib qoladi.
		// `useFactory` esa funksiya. U keyinroq, modul yaratilayotganda chaqiriladi,
		// bu vaqtga kelib process.env.SECRET_TOKEN allaqachon tayyor bo'ladi.
		JwtModule.registerAsync({
			useFactory: () => ({
				secret: process.env.SECRET_TOKEN,
				signOptions: { expiresIn: '30d' },
			}),
		}),
	],
	providers: [AuthService],
	exports: [AuthService],
})
export class AuthModule {}
