import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { ObjectId } from 'mongoose';
import { MeLiked } from '../like/like.js';
import { MeFollowed } from '../follow/follow.js';
import { MemberAuthType, MemberStatus, MemberType } from '../../enums/member.enum';

@ObjectType()
export class Member {
	@Field(() => String)
	_id: ObjectId;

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

	memberPassword?: string;

	@Field(() => String, { nullable: true })
	memberFullName?: string;

	@Field(() => String)
	memberImage: string;

	@Field(() => String, { nullable: true })
	memberAddress?: string;

	@Field(() => String, { nullable: true })
	memberDesc?: string;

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

	@Field(() => Date, { nullable: true })
	deletedAt?: Date;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	@Field(() => String, { nullable: true })
	accessToken?: string;
	/** from aggregation **/

	// Profilni so'ragan foydalanuvchi shu a'zoni layk qilgan bo'lsa, bitta element keladi.
	@Field(() => [MeLiked], { nullable: true })
	meLiked?: MeLiked[];

	// Profilni so'ragan foydalanuvchi shu a'zoni kuzatayotgan bo'lsa, bitta element keladi.
	@Field(() => [MeFollowed], { nullable: true })
	meFollowed?: MeFollowed[];
}

// Ro'yxatdagi umumiy sonni saqlaydi (sahifalash uchun kerak)
@ObjectType()
export class TotalCounter {
	@Field(() => Int, { nullable: true })
	total: number;
}

// Ro'yxat javobi: shu sahifadagi a'zolar + umumiy soni
@ObjectType()
export class Members {
	@Field(() => [Member])
	list: Member[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
