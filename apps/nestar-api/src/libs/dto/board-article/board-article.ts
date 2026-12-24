import { Field, Int, ObjectType } from '@nestjs/graphql';
import { BoardArticleCategory, BoardArticleStatus } from '../../enums/board-article.enum';
import type { ObjectId } from 'mongoose';
import { Member, TotalCounter } from '../member/member.js';
import { MeLiked } from '../like/like.js';

// Bitta maqolaning javobdagi ko'rinishi
@ObjectType()
export class BoardArticle {
	@Field(() => String)
	_id: ObjectId;

	@Field(() => BoardArticleCategory)
	articleCategory: BoardArticleCategory; // FREE | RECOMMEND | NEWS | HUMOR

	@Field(() => BoardArticleStatus)
	articleStatus: BoardArticleStatus; // ACTIVE | DELETE

	@Field(() => String)
	articleTitle: string;

	@Field(() => String)
	articleContent: string;

	@Field(() => String, { nullable: true }) // rasm majburiy emas
	articleImage?: string;

	@Field(() => Int)
	articleViews: number; // ko'rishlar soni

	@Field(() => Int)
	articleLikes: number; // layklar soni

	@Field(() => Int)
	articleComments: number; // kommentlar soni

	@Field(() => String)
	memberId: ObjectId; // maqola egasining id si

	@Field(() => Date)
	createdAt: Date;

	@Field(() => Date)
	updatedAt: Date;

	/** from aggregation **/

	// $lookup orqali qo'shib beriladigan maqola egasi ma'lumoti
	@Field(() => Member, { nullable: true })
	memberData?: Member;
	// Loginli so'rovchining maqolaga layk qo'ygan-qo'ymaganini bildiradi.
	@Field(() => [MeLiked], { nullable: true })
	meLiked?: MeLiked[];
}

// Ro'yxat javobi: maqolalar + jami son
@ObjectType()
export class BoardArticles {
	@Field(() => [BoardArticle])
	list: BoardArticle[];

	@Field(() => [TotalCounter], { nullable: true })
	metaCounter: TotalCounter[]; // [{ total: 25 }] ko'rinishida keladi
}
