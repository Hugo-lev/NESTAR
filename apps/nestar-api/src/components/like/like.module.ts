import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LikeService } from './like.service.js';
import LikeSchema from '../../schema/Like.model.js';

@Module({
	imports: [
		// Like kolleksiyasi modelini ro'yxatdan o'tkazadi; LikeService shu token orqali modelni oladi.
		MongooseModule.forFeature([
			{
				name: 'Like',
				schema: LikeSchema,
			},
		]),
	],
	// Laykni saqlash va tekshirish qoidalarini bajaruvchi provider.
	providers: [LikeService],

	// Member, Property va BoardArticle modullari LikeModule'ni import qilib LikeService'dan foydalanadi.
	exports: [LikeService],
})
export class LikeModule {}
