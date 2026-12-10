import { BadRequestException, CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { Message } from '../../../libs/enums/common.enum';

@Injectable()
// CanActivate interfeysi: guard bo'lish uchun canActivate() metodi bo'lishi SHART
export class AuthGuard implements CanActivate {
	constructor(private authService: AuthService) {}

	// true qaytarsa, so'rov resolver'ga o'tadi. Exception tashlasa, client xato oladi
	async canActivate(context: ExecutionContext | any): Promise<boolean> {
		console.info('--- @guard() Authentication [AuthGuard] ---');

		// Bizning API GraphQL, shuning uchun faqat shu turni tekshiramiz
		if (context.contextType === 'graphql') {
			// GraphQL resolver argumentlari: (root, args, context, info).
			// 2-indeksdagisi context, uning ichida Express'ning req obyekti bor
			const request = context.getArgByIndex(2).req;

			// Client token'ni header'da yuboradi: Authorization: "Bearer eyJhbGci..."
			const bearerToken = request.headers.authorization;
			if (!bearerToken) throw new BadRequestException(Message.TOKEN_NOT_EXIST); // token umuman yo'q

			// "Bearer eyJ..." -> split(' ') -> ["Bearer", "eyJ..."] -> [1] = faqat tokenning o'zi
			const token = bearerToken.split(' ')[1],
				authMember = await this.authService.verifyToken(token); // token soxta bo'lsa, shu yerda xato chiqadi
			if (!authMember) throw new UnauthorizedException(Message.NOT_AUTHENTICATED);

			console.log('memberNick[auth] =>', authMember.memberNick);
			// MUHIM: topilgan foydalanuvchini request'ga "yopishtirib" qo'yamiz,
			// keyin @AuthMember decorator uni shu yerdan olib beradi
			request.body ??= {};
			request.body.authMember = authMember;

			return true; // o'tkazib yuboramiz
		}

		// description => http, rpc, gprs and etc are ignored
		// (REST, RPC kabi boshqa turlar hozircha ko'rib chiqilmaydi)
		return false;
	}
}
