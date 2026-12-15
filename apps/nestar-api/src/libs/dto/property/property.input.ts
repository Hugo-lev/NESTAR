import { Field, InputType, Int } from '@nestjs/graphql';
import {
	ArrayNotEmpty,
	IsArray,
	IsBoolean,
	IsDate,
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	Length,
	Min,
} from 'class-validator';
import type { ObjectId } from 'mongoose';
import { PropertyLocation, PropertyType } from '../../enums/property.enum';

@InputType() // GraphQL'da "input" turi ekanini bildiradi
export class PropertyInput {
	@IsNotEmpty() // bo'sh bo'lmasligi shart
	@IsEnum(PropertyType)
	@Field(() => PropertyType)
	propertyType: PropertyType;

	@IsNotEmpty()
	@IsEnum(PropertyLocation)
	@Field(() => PropertyLocation)
	propertyLocation: PropertyLocation;

	@IsNotEmpty()
	@IsString()
	@Length(3, 100) // uzunligi 3 dan 100 gacha
	@Field(() => String)
	propertyAddress: string;

	@IsNotEmpty()
	@IsString()
	@Length(3, 100)
	@Field(() => String)
	propertyTitle: string;

	@IsNotEmpty()
	@IsNumber({ allowNaN: false, allowInfinity: false })
	@Min(0)
	@Field(() => Number)
	propertyPrice: number;

	@IsNotEmpty()
	@IsNumber({ allowNaN: false, allowInfinity: false })
	@Min(0.01)
	@Field(() => Number)
	propertySquare: number;

	@IsNotEmpty()
	@IsInt()
	@Min(1) // kamida 1 ta yotoqxona
	@Field(() => Int)
	propertyBeds: number;

	@IsNotEmpty()
	@IsInt()
	@Min(1) // kamida 1 ta xona
	@Field(() => Int)
	propertyRooms: number;

	@IsNotEmpty()
	@IsArray()
	@ArrayNotEmpty()
	@IsString({ each: true })
	@Field(() => [String]) // rasm yo'llari massivi (imagesUploader qaytargan natija)
	propertyImages: string[];

	@IsOptional() // majburiy emas
	@IsString()
	@Length(5, 500)
	@Field(() => String, { nullable: true })
	propertyDesc?: string;

	@IsOptional()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true })
	propertyBarter?: boolean; // ayirboshlash mumkinmi

	@IsOptional()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true })
	propertyRent?: boolean; // ijaraga beriladimi

	@IsOptional()
	@IsDate()
	@Field(() => Date, { nullable: true })
	constructedAt?: Date; // qurilgan sana

	// @Field YO'Q! Bu maydonni client yubormaydi.
	// Resolver tokendan olib o'zi qo'yadi (xavfsizlik: birovning nomidan e'lon yaratib bo'lmasin).
	memberId?: ObjectId;
}
