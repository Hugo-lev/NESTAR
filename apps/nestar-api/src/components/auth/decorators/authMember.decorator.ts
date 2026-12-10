import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// createParamDecorator: o'zimizning PARAMETR decorator'imizni yaratamiz.
// Ishlatilishi: metodName(@AuthMember() member)          -> butun foydalanuvchi obyekti
//               metodName(@AuthMember('_id') id)          -> faqat _id
//               metodName(@AuthMember('memberNick') nick) -> faqat nick
// data    -> qavs ichida yozilgan qiymat ('_id', 'memberNick' yoki undefined)
// context -> joriy so'rov haqidagi ma'lumot
export const AuthMember = createParamDecorator((data: string, context: ExecutionContext | any) => {
	let request: any;

	if (context.contextType === 'graphql') {
		// GraphQL bo'lsa, req context'ning 2-argumentida turadi
		request = context.getArgByIndex(2).req;
		if (request.body?.authMember) {
			// Foydalanuvchiga uning token header'ini ham qo'shib qo'yamiz (keyinchalik kerak bo'lishi mumkin)
			request.body.authMember.authorization = request.headers?.authorization;
		}
	} else request = context.switchToHttp().getRequest(); // oddiy REST so'rov bo'lsa

	// Guard oldinroq qo'yib ketgan foydalanuvchini olamiz
	const member = request.body?.authMember;

	// data berilgan bo'lsa, faqat shu maydonni, berilmagan bo'lsa butun member'ni qaytaramiz.
	// member?.[data] -> member null bo'lsa xato bermaydi
	if (member) return data ? member?.[data] : member;
	else return null;
});
