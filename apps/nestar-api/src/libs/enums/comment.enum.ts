import { registerEnumType } from '@nestjs/graphql';

// Izoh (komment) holati
export enum CommentStatus {
	ACTIVE = 'ACTIVE',
	DELETE = 'DELETE',
}
registerEnumType(CommentStatus, {
	name: 'CommentStatus',
});

// Izoh qaysi bo'limga (foydalanuvchi, maqola yoki mulkka) yozilgani
export enum CommentGroup {
	MEMBER = 'MEMBER',
	ARTICLE = 'ARTICLE',
	PROPERTY = 'PROPERTY',
}
registerEnumType(CommentGroup, {
	name: 'CommentGroup',
});
