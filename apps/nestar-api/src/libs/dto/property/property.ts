import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { ObjectId } from 'mongoose';
import { Member, TotalCounter } from '../member/member.js';
import { PropertyLocation, PropertyStatus, PropertyType } from '../../enums/property.enum.js';
import { MeLiked } from '../like/like.js';

@ObjectType()
export class Property {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => PropertyType)
	propertyType: PropertyType;

	@Field(() => PropertyStatus)
	propertyStatus: PropertyStatus;

	@Field(() => PropertyLocation)
	propertyLocation: PropertyLocation;

	@Field(() => String)
	propertyAddress: string;

	@Field(() => String)
	propertyTitle: string;

	@Field(() => Number)
	propertyPrice: number;

	@Field(() => Number)
	propertySquare: number;

	@Field(() => Int)
	propertyBeds: number;

	@Field(() => Int)
	propertyRooms: number;

	@Field(() => Int)
	propertyViews: number;

	@Field(() => Int)
	propertyLikes: number;

	@Field(() => Int)
	propertyComments: number;

	@Field(() => Int)
	propertyRank: number;

	@Field(() => [String])
	propertyImages: string[];

	@Field(() => String, { nullable: true })
	propertyDesc?: string;

	@Field(() => Boolean)
	propertyBarter: boolean;

	@Field(() => Boolean)
	propertyRent: boolean;

	@Field(() => String)
	memberId: ObjectId;

	@Field(() => Date, { nullable: true })
	soldAt?: Date;

	@Field(() => Date, { nullable: true })
	deletedAt?: Date;

	@Field(() => Date, { nullable: true })
	constructedAt?: Date;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** from aggregation */
	// Uy egasi haqida ma'lumot. Bazada saqlanmaydi, so'rov paytida qo'shiladi.
	// nullable: true = bo'sh bo'lishi mumkin
	@Field(() => Member, { nullable: true })
	memberData?: Member;
	// Loginli so'rovchining shu uyga layk holati; mehmon so'rovida maydon berilmasligi mumkin.
	@Field(() => [MeLiked], { nullable: true })
	meLiked?: MeLiked[];
}

// Ro'yxat qaytaradigan javob: list = shu sahifadagi uylar,
// metaCounter = shartga mos jami uylar soni (frontendda sahifalash uchun)
@ObjectType()
export class Properties {
	@Field(() => [Property])
	list: Property[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
