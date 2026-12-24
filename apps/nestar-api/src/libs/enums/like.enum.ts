import { registerEnumType } from '@nestjs/graphql';

// Har bir layk yozuvi qaysi turdagi obyektga tegishli ekanini belgilaydi.
export enum LikeGroup {
	// A'zo profiliga qo'yilgan layk.
	MEMBER = 'MEMBER',
	// Uy e'loniga qo'yilgan layk.
	PROPERTY = 'PROPERTY',
	// Forum maqolasiga qo'yilgan layk.
	ARTICLE = 'ARTICLE',
}
// Enum qiymatlarini GraphQL input va output maydonlarida ishlatish uchun ro'yxatdan o'tkazadi.
registerEnumType(LikeGroup, {
	name: 'LikeGroup',
});
