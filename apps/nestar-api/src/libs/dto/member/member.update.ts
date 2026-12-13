import { Field, InputType } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Length } from 'class-validator';
import type { ObjectId } from 'mongoose';
import { MemberStatus, MemberType } from '../../enums/member.enum';

// Yangilash so'rovi qabul qiladigan maydonlar
@InputType()
export class MemberUpdate {
	// Qaysi a'zo yangilanayotgani (majburiy)
	@IsNotEmpty()
	@Field(() => String)
	_id: ObjectId;

	// `?` va `nullable: true` = bu maydonni yubormasa ham bo'ladi
	@IsOptional()
	@Field(() => MemberType, { nullable: true })
	memberType?: MemberType;

	@IsOptional()
	@Field(() => MemberStatus, { nullable: true })
	memberStatus?: MemberStatus;

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberPhone?: string;

	@IsOptional()
	@Length(3, 12)
	@Field(() => String, { nullable: true })
	memberNick?: string;

	@IsOptional()
	@Length(5, 12)
	@Field(() => String, { nullable: true })
	memberPassword?: string;

	@IsOptional()
	@Length(3, 100)
	@Field(() => String, { nullable: true })
	memberFullName?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberImage?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberAddress?: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberDesc?: string;

	// `@Field` yo'q: client bu maydonni yubora olmaydi
	deletedAt?: Date;
}
