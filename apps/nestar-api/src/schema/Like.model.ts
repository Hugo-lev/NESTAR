import { Schema } from 'mongoose';
import { LikeGroup } from '../libs/enums/like.enum.js';

// Layklar (yoqtirishlar) uchun MongoDB sxemasi
const LikeSchema = new Schema(
	{
		// Layk bosilgan obyekt turi
		likeGroup: {
			type: String,
			enum: LikeGroup,
			required: true,
		},

		// Layk bosilgan obyekt ID si
		likeRefId: {
			type: Schema.Types.ObjectId,
			required: true,
		},

		// Layk bosgan foydalanuvchi (Member ga bog'lanadi)
		memberId: {
			type: Schema.Types.ObjectId,
			required: true,
			ref: 'Member',
		},
	},
	{ timestamps: true, collection: 'likes' },
);

// Bir foydalanuvchi bir obyektga faqat 1 marta layk bosa olishi uchun unikal indeks
LikeSchema.index({ memberId: 1, likeGroup: 1, likeRefId: 1 }, { unique: true });

export default LikeSchema;
