import { registerEnumType } from '@nestjs/graphql';

// Ko'rishlar (views) qaysi obyekt turiga yozilishi
export enum ViewGroup {
	MEMBER = 'MEMBER',
	ARTICLE = 'ARTICLE',
	PROPERTY = 'PROPERTY',
}
// GraphQL sxemasiga enum sifatida ro'yxatdan o'tkazish
registerEnumType(ViewGroup, {
	name: 'ViewGroup',
});
