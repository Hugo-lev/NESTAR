import { Field, InputType, Int } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, Min } from 'class-validator';
import type { ObjectId } from 'mongoose';

@InputType()
class FollowSearch {
	// Ro'yxatni kuzatilayotgan a'zo bo'yicha filtrlash uchun ID.
	@IsOptional()
	@Field(() => String, { nullable: true })
	followingId?: ObjectId;

	// Obuna bo'lgan a'zoning ID si; followers ro'yxatini so'rashda ishlatiladi.
	@IsOptional()
	@Field(() => String, { nullable: true })
	followerId?: ObjectId;
}

@InputType()
export class FollowInquiry {
	// Sahifalash: nechanchi natijalar sahifasi so'ralgan.
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	// Har bir sahifada nechta follow yozuvi qaytarilishini belgilaydi.
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	// Qaysi a'zoning followers yoki followings ro'yxati olinayotganini bildiradi.
	@IsNotEmpty()
	@Field(() => FollowSearch)
	search: FollowSearch;
}
