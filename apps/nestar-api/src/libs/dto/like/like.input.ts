import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty } from 'class-validator';
import type { ObjectId } from 'mongoose';
import { LikeGroup } from '../../enums/like.enum';

// Layk yozuvi uchun foydalanuvchi, nishon obyekt va uning turini uzatadi.
@InputType()
export class LikeInput {
	// Layk bosgan a'zoning MongoDB identifikatori.
	@IsNotEmpty()
	@Field(() => String)
	memberId: ObjectId; // like bosgan odam

	// Layk qo'yilayotgan member, property yoki maqolaning identifikatori.
	@IsNotEmpty()
	@Field(() => String)
	likeRefId: ObjectId; // like bosilgan obyekt ID si (member / property / article)

	// ID qaysi kolleksiyadan ekanini ajratadi; bir xil ObjectId boshqa turda takrorlanishi mumkin.
	@IsNotEmpty()
	@Field(() => LikeGroup)
	likeGroup: LikeGroup; // MEMBER | PROPERTY | ARTICLE
}
