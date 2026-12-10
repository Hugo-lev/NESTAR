import { BadRequestException, CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
// Reflector: metodga @Roles(...) orqali biriktirilgan metadata'ni o'qiydigan vosita
import { Reflector } from '@nestjs/core';
import { AuthService } from '../auth.service';
import { Message } from '../../../libs/enums/common.enum';

@Injectable()
export class RolesGuard implements CanActivate {
	constructor(
		private reflector: Reflector,
		private authService: AuthService,
	) {}

	async canActivate(context: ExecutionContext | any): Promise<boolean> {
		// Hozir chaqirilayotgan metodda @Roles('ADMIN', ...) bormi? Bo'lsa, rollar ro'yxatini olamiz
		const roles = this.reflector.get<string[]>('roles', context.getHandler());
		if (!roles) return true; // @Roles qo'yilmagan bo'lsa, cheklov yo'q, o'tkazamiz

		console.info(`--- @guard() Authentication [RolesGuard]: ${roles} ---`);

		if (context.contextType === 'graphql') {
			const request = context.getArgByIndex(2).req;
			const bearerToken = request.headers.authorization;
			if (!bearerToken) throw new BadRequestException(Message.TOKEN_NOT_EXIST);

			const token = bearerToken.split(' ')[1],
				authMember = await this.authService.verifyToken(token),
				// foydalanuvchi turi (memberType) ruxsat berilgan rollar ichida bormi?
				// indexOf topilmasa -1 qaytaradi, shuning uchun > -1 "topildi" degani
				hasRole = () => roles.indexOf(authMember.memberType) > -1,
				hasPermission: boolean = hasRole();

			// Token egasi yo'q YOKI roli mos kelmasa -> 403 Forbidden
			if (!authMember || !hasPermission) throw new ForbiddenException(Message.ONLY_SPECIFIC_ROLES_ALLOWED);

			console.log('memberNick[roles] =>', authMember.memberNick);
			request.body ??= {};
			request.body.authMember = authMember; // AuthGuard'dagidek, foydalanuvchini request'ga qo'yamiz
			return true;
		}

		// description => http, rpc, gprs and etc are ignored
		return false;
	}
}
