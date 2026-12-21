import { Module } from '@nestjs/common';
import { BoardArticleResolver } from './board-article.resolver';
import { BoardArticleService } from './board-article.service';
import { MongooseModule } from '@nestjs/mongoose';
import BoardArticleSchema from '../../schema/BoardArticle.model.js';
import { AuthModule } from '../auth/auth.module';
import { MemberModule } from '../member/member.module';
import { ViewModule } from '../view/view.module';
import { LikeModule } from '../like/like.module.js';

@Module({
	imports: [
		// "BoardArticle" modelini shu modulga ulaymiz
		MongooseModule.forFeature([
			{
				name: 'BoardArticle',
				schema: BoardArticleSchema,
			},
		]),
		AuthModule, // guardlar uchun
		MemberModule, // MemberService ishlatilgani uchun
		ViewModule, // ViewService ishlatilgani uchun
		LikeModule,
	],
	providers: [BoardArticleResolver, BoardArticleService],
	// Service ni EXPORT qilamiz — CommentModule uni ishlata olishi uchun
	exports: [BoardArticleService],
})
export class BoardArticleModule {}
