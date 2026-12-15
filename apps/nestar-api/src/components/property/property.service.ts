import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Property } from '../../libs/dto/property/property.js';
import { PropertyInput } from '../../libs/dto/property/property.input.js';
import { Message } from '../../libs/enums/common.enum.js';
import { MemberService } from '../member/member.service.js';

@Injectable()
export class PropertyService {
	constructor(
		@InjectModel('Property') private readonly propertyModel: Model<Property>,
		private readonly memberService: MemberService,
	) {}

	public async createProperty(input: PropertyInput): Promise<Property> {
		let result: Property;
		try {
			result = await this.propertyModel.create(input);
		} catch {
			throw new BadRequestException(Message.CREATE_FAILED);
		}

		try {
			await this.memberService.memberStatsEditor({
				_id: result.memberId,
				targetKey: 'memberProperties',
				modifier: 1,
			});
		} catch (error) {
			// Keep the property collection consistent if its owner no longer exists.
			await this.propertyModel.deleteOne({ _id: result._id }).exec();
			if (error instanceof NotFoundException) throw error;
			throw new BadRequestException(Message.CREATE_FAILED);
		}

		return result;
	}
}
