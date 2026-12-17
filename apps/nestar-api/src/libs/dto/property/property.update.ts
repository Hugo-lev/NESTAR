import { Field, InputType, Int } from '@nestjs/graphql';
import {
	ArrayNotEmpty,
	IsArray,
	IsBoolean,
	IsDate,
	IsEnum,
	IsInt,
	IsMongoId,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	Length,
	Min,
} from 'class-validator';
import type { ObjectId } from 'mongoose';
import { PropertyLocation, PropertyStatus, PropertyType } from '../../enums/property.enum.js';

@InputType()
export class PropertyUpdate {
	@IsNotEmpty()
	@IsMongoId()
	@Field(() => String)
	_id: ObjectId;

	@IsOptional()
	@IsEnum(PropertyType)
	@Field(() => PropertyType, { nullable: true })
	propertyType?: PropertyType;

	@IsOptional()
	@IsEnum(PropertyLocation)
	@Field(() => PropertyLocation, { nullable: true })
	propertyLocation?: PropertyLocation;

	@IsOptional()
	@IsString()
	@Length(3, 100)
	@Field(() => String, { nullable: true })
	propertyAddress?: string;

	@IsOptional()
	@IsString()
	@Length(3, 100)
	@Field(() => String, { nullable: true })
	propertyTitle?: string;

	@IsOptional()
	@IsNumber({ allowNaN: false, allowInfinity: false })
	@Min(0)
	@Field(() => Number, { nullable: true })
	propertyPrice?: number;

	@IsOptional()
	@IsNumber({ allowNaN: false, allowInfinity: false })
	@Min(0.01)
	@Field(() => Number, { nullable: true })
	propertySquare?: number;

	@IsOptional()
	@IsInt()
	@Min(1)
	@Field(() => Int, { nullable: true })
	propertyBeds?: number;

	@IsOptional()
	@IsInt()
	@Min(1)
	@Field(() => Int, { nullable: true })
	propertyRooms?: number;

	@IsOptional()
	@IsArray()
	@ArrayNotEmpty()
	@IsString({ each: true })
	@Field(() => [String], { nullable: true })
	propertyImages?: string[];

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

	// The service sets these timestamps when the status changes.
	soldAt?: Date;
	deletedAt?: Date;

	@IsOptional()
	@IsDate()
	@Field(() => Date, { nullable: true })
	constructedAt?: Date;

	@IsOptional()
	@IsEnum(PropertyStatus)
	@Field(() => PropertyStatus, { nullable: true })
	propertyStatus?: PropertyStatus;
}
