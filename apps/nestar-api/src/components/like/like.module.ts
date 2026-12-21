import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LikeService } from './like.service.js';
import LikeSchema from '../../schema/Like.model.js';

@Module({
	imports: [
		// Like modelini ro'yxatdan o'tkazib, LikeService uchun Mongoose injeksiyasini yoqadi.
		MongooseModule.forFeature([
			{
				name: 'Like',
				schema: LikeSchema,
			},
		]),
	],
	providers: [LikeService],

	// LikeModule import qilgan feature modullar LikeService'ni ham ishlatishi mumkin.
	exports: [LikeService],
})
export class LikeModule {}
