import { Field, InputType, Int } from '@nestjs/graphql';
import { IsIn, IsNotEmpty, IsOptional, Length, Min } from 'class-validator';
import type { ObjectId } from 'mongoose';
import { BoardArticleCategory, BoardArticleStatus } from '../../enums/board-article.enum';
import { Direction } from '../../enums/common.enum';
import { availableBoardArticleSorts } from '../../config';

// 1) Maqola yaratish uchun kiruvchi ma'lumot
@InputType()
export class BoardArticleInput {
	@IsNotEmpty()
	@Field(() => BoardArticleCategory)
	articleCategory: BoardArticleCategory;

	@IsNotEmpty()
	@Length(3, 50) // sarlavha 3 dan 50 belgigacha
	@Field(() => String)
	articleTitle: string;

	@IsNotEmpty()
	@Length(3, 250) // matn 3 dan 250 belgigacha
	@Field(() => String)
	articleContent: string;

	@IsOptional()
	@Field(() => String, { nullable: true })
	articleImage?: string;

	// @Field yo'q — bu maydonni frontend yubormaydi,
	// serverning o'zi token orqali to'ldiradi
	memberId?: ObjectId;
}

// 2) Oddiy foydalanuvchi uchun qidiruv filtri (BAI = BoardArticleInquiry)
@InputType()
class BAISearch {
	@IsOptional()
	@Field(() => BoardArticleCategory, { nullable: true })
	articleCategory?: BoardArticleCategory;

	@IsOptional()
	@Field(() => String, { nullable: true })
	text?: string; // sarlavhadan qidirish

	@IsOptional()
	@Field(() => String, { nullable: true })
	memberId?: ObjectId; // faqat shu odamning maqolalari
}

// Ro'yxat so'rovi: sahifalash + saralash + filtr
@InputType()
export class BoardArticlesInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number; // nechanchi sahifa

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number; // bir sahifada nechta

	@IsOptional()
	@IsIn(availableBoardArticleSorts) // faqat ruxsat etilgan maydonlar
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction; // ASC yoki DESC

	@IsNotEmpty()
	@Field(() => BAISearch)
	search: BAISearch;
}

// 3) Admin uchun qidiruv filtri (ABAI = AllBoardArticlesInquiry)
@InputType()
class ABAISearch {
	@IsOptional()
	@Field(() => BoardArticleStatus, { nullable: true })
	articleStatus?: BoardArticleStatus; // admin ACTIVE ham, DELETE ham ko'ra oladi

	@IsOptional()
	@Field(() => BoardArticleCategory, { nullable: true })
	articleCategory?: BoardArticleCategory;
}

@InputType()
export class AllBoardArticlesInquiry {
	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	page: number;

	@IsNotEmpty()
	@Min(1)
	@Field(() => Int)
	limit: number;

	@IsOptional()
	@IsIn(availableBoardArticleSorts)
	@Field(() => String, { nullable: true })
	sort?: string;

	@IsOptional()
	@Field(() => Direction, { nullable: true })
	direction?: Direction;

	@IsNotEmpty()
	@Field(() => ABAISearch)
	search: ABAISearch;
}
