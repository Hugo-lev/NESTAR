import { Field, Int, ObjectType } from '@nestjs/graphql';
import * as mongoose from 'mongoose';
import { MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum';

// GraphQL'da chiquvchi tur
@ObjectType()
export class Member {
	@Field(() => String)
	// MongoDB beradigan takrorlanmas ID
	_id: mongoose.ObjectId;

	// enum: faqat USER, AGENT yoki ADMIN
	@Field(() => MemberType)
	memberType: MemberType;

	@Field(() => MemberStatus)
	memberStatus: MemberStatus;

	@Field(() => MemberAuthType)
	memberAuthType: MemberAuthType;

	@Field(() => String)
	memberPhone: string;

	@Field(() => String)
	memberNick: string;

	// @Field yo'q: parol GraphQL javobida hech qachon ko'rinmaydi.  ? = ixtiyoriy
	memberPassword?: string;

	@Field(() => String, { nullable: true })
	memberFullName?: string;

	@Field(() => String)
	memberImage: string;

	@Field(() => String, { nullable: true })
	memberAddress?: string;

	@Field(() => String, { nullable: true })
	memberDesc?: string;

	// Int: butun son; quyidagilar hisoblagichlar
	@Field(() => Int)
	memberProperties: number;

	@Field(() => Int)
	memberArticles: number;

	@Field(() => Int)
	memberFollowers: number;

	@Field(() => Int)
	memberFollowings: number;

	@Field(() => Int)
	memberPoints: number;

	@Field(() => Int)
	memberLikes: number;

	@Field(() => Int)
	memberViews: number;

	@Field(() => Int)
	memberComments: number;

	@Field(() => Int)
	memberRank: number;

	@Field(() => Int)
	memberWarnings: number;

	@Field(() => Int)
	memberBlocks: number;

	// o'chirilgan vaqt, o'chirilmagan bo'lsa bo'sh
	@Field(() => Date, { nullable: true })
	deletedAt?: Date;

	// createdAt va updatedAt'ni schema'dagi timestamps: true o'zi yozadi
	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}
