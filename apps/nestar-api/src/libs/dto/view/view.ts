import { Field, ObjectType } from '@nestjs/graphql';
import type { ObjectId } from 'mongoose';
import { ViewGroup } from '../../enums/view.enum';

// Bazadagi ko'rish yozuvining shakli
@ObjectType()
export class View {
	@Field(() => String)
	_id: ObjectId;

	// Nima ko'rildi: a'zo, maqola yoki property
	@Field(() => ViewGroup)
	viewGroup: ViewGroup;

	// Ko'rilgan narsaning ID'si
	@Field(() => String)
	viewRefId: ObjectId;

	// Ko'rgan odamning ID'si
	@Field(() => String)
	memberId: ObjectId;

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;
}
