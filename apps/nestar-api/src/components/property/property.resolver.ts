import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import type { ObjectId } from 'mongoose';
import { PropertyService } from './property.service.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { AuthMember } from '../auth/decorators/authMember.decorator.js';
import { MemberType } from '../../libs/enums/member.enum.js';
import { Property } from '../../libs/dto/property/property.js';
import { PropertyInput } from '../../libs/dto/property/property.input.js';

@Resolver()
export class PropertyResolver {
	constructor(private readonly propertyService: PropertyService) {}

	@Roles(MemberType.AGENT) // faqat AGENT yarata oladi
	@UseGuards(RolesGuard) // rolni tekshiruvchi qo'riqchi
	@Mutation(() => Property)
	public async createProperty(
		@Args('input') input: PropertyInput,
		@AuthMember('_id') memberId: ObjectId, // tokendan kirgan odamning id si
	): Promise<Property> {
		console.log('Mutation: createProperty');
		input.memberId = memberId; // e'lon egasini serverning o'zi belgilaydi
		return await this.propertyService.createProperty(input);
	}
}
