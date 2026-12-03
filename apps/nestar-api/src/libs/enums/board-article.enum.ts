import { registerEnumType } from '@nestjs/graphql';

// Maqola (post) toifalari
export enum BoardArticleCategory {
	FREE = 'FREE',
	RECOMMEND = 'RECOMMEND',
	NEWS = 'NEWS',
	HUMOR = 'HUMOR',
}
// GraphQL sxemasiga enum sifatida ro'yxatdan o'tkazish
registerEnumType(BoardArticleCategory, {
	name: 'BoardArticleCategory',
});

// Maqola holati (faol yoki o'chirilgan)
export enum BoardArticleStatus {
	ACTIVE = 'ACTIVE',
	DELETE = 'DELETE',
}
registerEnumType(BoardArticleStatus, {
	name: 'BoardArticleStatus',
});
