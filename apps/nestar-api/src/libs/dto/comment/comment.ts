import { Field, Int, ObjectType } from '@nestjs/graphql';
import type { ObjectId } from 'mongoose';
import { CommentGroup, CommentStatus } from '../../enums/comment.enum';
import { Member, TotalCounter } from '../member/member';

// Bitta komment javobi
@ObjectType()
export class Comment {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => CommentStatus)
	commentStatus: CommentStatus; // ACTIVE | DELETE

	@Field(() => CommentGroup)
	commentGroup: CommentGroup; // MEMBER | ARTICLE | PROPERTY ??nimaga yozilgan

	@Field(() => String)
	commentContent: string;

	@Field(() => String)
	commentRefId: ObjectId; // komment yozilgan narsaning id si (property/article/member)

	@Field(() => String)
	memberId: ObjectId; // komment muallifi

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** from aggregation **/

	@Field(() => Member, { nullable: true })
	memberData?: Member; // muallif ma'lumoti ($lookup orqali)
}

// Kommentlar ro'yxati javobi
@ObjectType()
export class Comments {
	@Field(() => [Comment])
	list: Comment[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[];
}
