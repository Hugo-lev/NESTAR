// @Injectable: bu class'ni NestJS o'zi yaratib, kerakli joyga "inject" qila oladi (Dependency Injection)
import { Injectable } from '@nestjs/common';
// JwtService: JwtModule beradigan servis, uning yordamida token yasaladi va tekshiriladi
import { JwtService } from '@nestjs/jwt';
// bcrypt: parolni qaytarib bo'lmaydigan qilib shifrlaydi (hash qiladi)
import * as bcrypt from 'bcryptjs';
import { Member } from '../../libs/dto/member/member';
// T: { [key: string]: any } ko'rinishidagi umumiy object turi
import { T } from '../../libs/types/common';

@Injectable()
export class AuthService {
	// NestJS JwtService'ni avtomatik ravishda shu yerga beradi
	constructor(private jwtService: JwtService) {}

	// ===== 1) PAROLNI HASH QILISH (signup paytida) =====
	public async hashPassword(memberPassword: string): Promise<string> {
		// salt: tasodifiy qo'shimcha. Ikki kishining paroli bir xil bo'lsa ham, hash'lari har xil chiqadi
		const salt = await bcrypt.genSalt();
		// parol + salt -> hash. Masalan "1234" -> "$2a$10$Xk9..." (bazaga shu yoziladi)
		return await bcrypt.hash(memberPassword, salt);
	}

	// ===== 2) PAROLNI SOLISHTIRISH (login paytida) =====
	// password       -> foydalanuvchi hozir yozgan oddiy parol
	// hashedPassword -> bazada saqlangan hash
	// Hash'ni ortga ochib bo'lmaydi, shuning uchun bcrypt kiritilgan parolni ham hash qilib, ikkalasini solishtiradi
	public async comparePasswords(password: string, hashedPassword: string): Promise<boolean> {
		return await bcrypt.compare(password, hashedPassword); // true yoki false
	}

	// ===== 3) TOKEN YARATISH =====
	public async createToken(member: Member): Promise<string> {
		const payload: T = {}; // token ichiga solinadigan ma'lumotlar

		// Mongoose'dan kelgan hujjatda haqiqiy maydonlar `_doc` ichida bo'ladi.
		// Agar `_doc` bo'lsa uning maydonlarini, bo'lmasa member'ning o'z maydonlarini olamiz
		const source: T = (member as T)['_doc'] ?? member;
		for (const ele of Object.keys(source)) {
			payload[ele] = source[ele]; // har bir maydonni payload'ga ko'chiramiz
		}

		// XAVFSIZLIK: parol hech qachon token ichiga tushmasligi kerak!
		delete payload.memberPassword;

		// payload'ni SECRET_TOKEN bilan imzolab, "xxxxx.yyyyy.zzzzz" ko'rinishidagi token qaytaramiz
		return await this.jwtService.signAsync(payload);
	}

	// ===== 4) TOKENNI TEKSHIRISH =====
	// Token soxta yoki muddati o'tgan bo'lsa, verifyAsync xato (exception) tashlaydi.
	// To'g'ri bo'lsa, ichidagi payload'ni (ya'ni member ma'lumotlarini) qaytaradi
	public async verifyToken(token: string): Promise<Member> {
		const member = await this.jwtService.verifyAsync(token);
		return member;
	}
}
