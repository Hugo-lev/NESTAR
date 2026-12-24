import { Field, InputType, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
	ArrayNotEmpty,
	IsArray,
	IsBoolean,
	IsDate,
	IsEnum,
	IsIn,
	IsInt,
	IsMongoId,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	Length,
	Min,
	ValidateNested,
} from 'class-validator';
import type { ObjectId } from 'mongoose';
import { PropertyLocation, PropertyStatus, PropertyType } from '../../enums/property.enum.js';
import { Direction } from '../../enums/common.enum.js';
import { availableOptions, availablePropertySorts } from '../../config.js';

// Yangi uy yaratish blankasi (oldingi komitdan)
@InputType()
export class PropertyInput {
	@IsNotEmpty()
	@IsEnum(PropertyType)
	@Field(() => PropertyType)
	propertyType: PropertyType;

	@IsNotEmpty()
	@IsEnum(PropertyLocation)
	@Field(() => PropertyLocation)
	propertyLocation: PropertyLocation;

	@IsNotEmpty()
	@IsString()
	@Length(3, 100)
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
	@Min(1)
	@Field(() => Int)
	propertyBeds: number;

	@IsNotEmpty()
	@IsInt()
	@Min(1)
	@Field(() => Int)
	propertyRooms: number;

	@IsNotEmpty()
	@IsArray()
	@ArrayNotEmpty()
	@IsString({ each: true })
	@Field(() => [String])
	propertyImages: string[];

	@IsOptional()
	@IsString()
	@Length(5, 500)
	@Field(() => String, { nullable: true })
	propertyDesc?: string;

	@IsOptional()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true })
	propertyBarter?: boolean;

	@IsOptional()
	@IsBoolean()
	@Field(() => Boolean, { nullable: true })
	propertyRent?: boolean;

	@IsOptional()
	@IsDate()
	@Field(() => Date, { nullable: true })
	constructedAt?: Date;

	memberId?: ObjectId;
}

// Narx oralig'i: start dan end gacha
@InputType()
export class PricesRange {
	@IsInt()
	@Min(0)
	@Field(() => Int)
	start: number;

	@IsInt()
	@Min(0)
	@Field(() => Int)
	end: number;
}

// Maydon (kvadrat) oralig'i
@InputType()
export class SquaresRange {
	@IsInt()
	@Min(0)
	@Field(() => Int)
	start: number;

	@IsInt()
	@Min(0)
	@Field(() => Int)
	end: number;
}

// Sana oralig'i
@InputType()
export class PeriodsRange {
	@IsDate()
	@Field(() => Date)
	start: Date;

	@IsDate()
	@Field(() => Date)
	end: Date;
}

// PISearch = Property Inquiry Search: oddiy foydalanuvchi qidiruv filtrlari.
// Hammasi ixtiyoriy. export yo'q, chunki faqat shu fayl ichida ishlatiladi
@InputType()
class PISearch {
	@IsOptional()
	@IsMongoId()
	@Field(() => String, { nullable: true })
	memberId?: ObjectId;

	@IsOptional()
	@IsEnum(PropertyLocation, { each: true })
	@Field(() => [PropertyLocation], { nullable: true })
	locationList?: PropertyLocation[];

	@IsOptional()
	@IsEnum(PropertyType, { each: true })
	@Field(() => [PropertyType], { nullable: true })
	typeList?: PropertyType[];

	@IsOptional()
	@IsInt({ each: true })
	@Min(1, { each: true })
	@Field(() => [Int], { nullable: true })
	roomsList?: number[];

	@IsOptional()
	@IsInt({ each: true })
	@Min(1, { each: true })
	@Field(() => [Int], { nullable: true })
	bedsList?: number[];

	@IsOptional()
	@IsArray()
	@IsIn(availableOptions, { each: true })
	@Field(() => [String], { nullable: true })
	options?: string[];

	@IsOptional()
	@ValidateNested()
	@Type(() => PricesRange)
	@Field(() => PricesRange, { nullable: true })
	pricesRange?: PricesRange;

	@IsOptional()
	@ValidateNested()
	@Type(() => PeriodsRange)
	@Field(() => PeriodsRange, { nullable: true })
	periodsRange?: PeriodsRange;

	@IsOptional()
	@ValidateNested()
	@Type(() => SquaresRange)
	@Field(() => SquaresRange, { nullable: true })
	squaresRange?: SquaresRange;

	@IsOptional()
	@IsString()
	@Field(() => String, { nullable: true })
	text?: string;
}

// Umumiy ro'yxat so'rovi: nechanchi sahifa, nechta, qanday saralash, qanday filtr
@InputType()
export class PropertiesInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availablePropertySorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsNotEmpty()
	@ValidateNested()
	@Type(() => PISearch)
	@Field(() => PISearch)
	search: PISearch;
}

// APISearch = Agent Property Search: agent faqat status bo'yicha filtrlaydi
@InputType()
class APISearch {
	@IsOptional()
	@IsEnum(PropertyStatus)
	@Field(() => PropertyStatus, { nullable: true })
	propertyStatus?: PropertyStatus;
}

// Agentning o'z uylari ro'yxati uchun so'rov
@InputType()
export class AgentPropertiesInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availablePropertySorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsNotEmpty()
	@ValidateNested()
	@Type(() => APISearch)
	@Field(() => APISearch)
	search: APISearch;
}

// [2-komit] Admin filtri: status va joylashuvlar
@InputType()
class ALPISearch {
	@IsOptional()
	@IsEnum(PropertyStatus)
	@Field(() => PropertyStatus, { nullable: true })
	propertyStatus?: PropertyStatus;

	@IsOptional()
	@IsEnum(PropertyLocation, { each: true })
	@Field(() => [PropertyLocation], { nullable: true })
	propertyLocationList?: PropertyLocation[];
}

// [2-komit] Admin uchun barcha uylar so'rovi
@InputType()
export class AllPropertiesInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availablePropertySorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsNotEmpty()
	@ValidateNested()
	@Type(() => ALPISearch)
	@Field(() => ALPISearch)
	search: ALPISearch;
}

@InputType()
export class OrdinaryInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;
}
