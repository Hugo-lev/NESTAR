import { Field, ObjectType } from '@nestjs/graphql';
import { LikeGroup } from '../../enums/like.enum';
import type { ObjectId } from 'mongoose';

// Joriy foydalanuvchining obyektga layk holatini GraphQL javobida beradi.
@ObjectType()
export class MeLiked {
	// So'rov yuborgan a'zo va tekshirilayotgan obyekt identifikatorlari.
	@Field(() => String)
	memberId: ObjectId;

	@Field(() => String)
	likeRefId: ObjectId;

	// true bo'lsa, ayni foydalanuvchi shu obyektga layk qo'ygan.
	@Field(() => Boolean)
	myFavorite: boolean;
}

// MongoDB dagi layk hujjatining GraphQL javob shakli.
@ObjectType()
export class Like {
	// Bazadagi layk yozuvining ID si, turi va bog'langan obyektlari.
	@Field(() => String)
	_id: ObjectId;

	@Field(() => LikeGroup)
	likeGroup: LikeGroup;

	@Field(() => String)
	likeRefId: ObjectId;

	@Field(() => String)
	memberId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}
	// Hujjat yaratilgan va oxirgi marta o'zgargan vaqtlar.
