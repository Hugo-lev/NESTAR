import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthService } from '../auth.service';

// Bu guard hech kimni TO'XTATMAYDI, doim true qaytaradi.
// Vazifasi: token bo'lsa foydalanuvchini aniqlash, bo'lmasa authMember = null qilib qo'yish.
// Masalan: uy e'lonini hamma ko'ra oladi, lekin login qilgan odamga "siz like bosgansiz" ham ko'rsatiladi
@Injectable()
export class WithoutGuard implements CanActivate {
	constructor(private authService: AuthService) {}

	async canActivate(context: ExecutionContext | any): Promise<boolean> {
		console.info('--- @guard() Authentication [WithoutGuard] ---');

		if (context.contextType === 'graphql') {
			const request = context.getArgByIndex(2).req,
				bearerToken = request.headers.authorization;
			request.body ??= {};

			if (bearerToken) {
				// token bor: tekshirib ko'ramiz
				try {
					const token = bearerToken.split(' ')[1],
						authMember = await this.authService.verifyToken(token);
					request.body.authMember = authMember; // token to'g'ri, foydalanuvchini saqlaymiz
				} catch {
					request.body.authMember = null; // token buzuq yoki eskirgan, XATO BERMAYMIZ, shunchaki null
				}
			} else request.body.authMember = null; // token umuman yo'q -> mehmon foydalanuvchi

			// ?. va ?? : authMember null bo'lsa, 'none' chiqadi
			console.log('memberNick[without] =>', request.body.authMember?.memberNick ?? 'none');
			return true; // har doim o'tkazamiz
		}

		// description => http, rpc, gprs and etc are ignored
		return true;
	}
}
