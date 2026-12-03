import { registerEnumType } from '@nestjs/graphql';

// Layk qaysi obyekt turiga (foydalanuvchi, mulk yoki maqola) bosilgani
export enum LikeGroup {
	MEMBER = 'MEMBER',
	PROPERTY = 'PROPERTY',
	ARTICLE = 'ARTICLE',
}
// GraphQL sxemasiga enum sifatida ro'yxatdan o'tkazish
registerEnumType(LikeGroup, {
	name: 'LikeGroup',
});
