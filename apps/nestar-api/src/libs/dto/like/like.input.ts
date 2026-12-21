import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty } from 'class-validator';
import type { ObjectId } from 'mongoose';
import { LikeGroup } from '../../enums/like.enum';

// Layk yozuvi uchun foydalanuvchi, nishon obyekt va uning turini uzatadi.
@InputType()
export class LikeInput {
	@IsNotEmpty()
	@Field(() => String)
	memberId: ObjectId; // like bosgan odam

	@IsNotEmpty()
	@Field(() => String)
	likeRefId: ObjectId; // like bosilgan obyekt ID si (member / property / article)

	@IsNotEmpty()
	@Field(() => LikeGroup)
	likeGroup: LikeGroup; // MEMBER | PROPERTY | ARTICLE
}
